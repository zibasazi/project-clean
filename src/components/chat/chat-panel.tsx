
'use client';

import * as React from 'react';
import type { PopulatedConversation, Message, Upload } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage, setTypingStatus, createCallOffer, answerCall, addIceCandidate, hangUp, editMessage } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp, doc, getDocs, limit, startAfter, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { CallModal } from '@/components/call-modal';
import { offlineMessageQueue } from '@/lib/db';
import { useIsOnline } from '@/hooks/useIsOnline';
import { UploadItem } from './upload-item';


const MESSAGES_PER_PAGE = 20;

const servers = {
    iceServers: [
        {
            urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'],
        },
    ],
    iceCandidatePoolSize: 10,
};

interface ChatPanelProps {
  conversation: PopulatedConversation;
  currentUser: UserProfile;
  onBack?: () => void;
}

export function ChatPanel({ conversation, currentUser, onBack }: ChatPanelProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = React.useState<Message | null>(null);
  const { toast } = useToast();
  const isOnline = useIsOnline();
  
  const [hasMoreMessages, setHasMoreMessages] = React.useState(true);
  const [lastMessageDoc, setLastMessageDoc] = React.useState<any>(null);
  const [isCompanionTyping, setIsCompanionTyping] = React.useState(false);
  const [activeMessageId, setActiveMessageId] = React.useState<string | null>(null);
  const companionId = conversation.participantIds.find(p => p !== currentUser.uid);

  const [uploads, setUploads] = React.useState<Upload[]>([]);

  // --- Call State ---
  const peerConnectionRef = React.useRef<RTCPeerConnection | null>(null);
  const localStreamRef = React.useRef<MediaStream | null>(null);
  const remoteStreamRef = React.useRef<MediaStream | null>(null);
  const [callData, setCallData] = React.useState<any | null>(null);
  const [isMuted, setIsMuted] = React.useState(false);
  
  // Listener for real-time messages
  React.useEffect(() => {
    if (!conversation.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const messagesQuery = query(
      collection(db, `conversations/${conversation.id}/messages`), 
      orderBy('timestamp', 'desc'),
      limit(MESSAGES_PER_PAGE)
    );
    
    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
        const fetchedMessages = querySnapshot.docs.map(docSnap => {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                timestamp: (data.timestamp as Timestamp)?.toDate() || new Date(),
                editedAt: (data.editedAt as Timestamp)?.toDate(),
            } as Message;
        }).reverse(); // Reverse to have oldest first

        setMessages(fetchedMessages);
        setLastMessageDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);
        setHasMoreMessages(querySnapshot.docs.length === MESSAGES_PER_PAGE);
        setLoading(false);
    }, (error) => {
        console.error("Conversation snapshot error:", error);
        toast({ title: "خطا", description: "ارتباط با سرور چت قطع شد.", variant: "destructive" });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [conversation.id, toast]);

  // Listener for typing status
   React.useEffect(() => {
    if (!conversation.id) return;
    const unsub = onSnapshot(doc(db, "conversations", conversation.id), (doc) => {
        const typingStatus = doc.data()?.typing || {};
        if (companionId) {
            setIsCompanionTyping(typingStatus[companionId] || false);
        }
    });
    return () => unsub();
  }, [conversation.id, companionId]);

   // Listener for incoming calls
    React.useEffect(() => {
        if (!currentUser) return;
        const q = query(
            collection(db, 'calls'),
            where('calleeId', '==', currentUser.uid),
            where('conversationId', '==', conversation.id),
            where('status', '==', 'ringing')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const incomingCallDoc = snapshot.docs[0];
                setCallData({ id: incomingCallDoc.id, ...incomingCallDoc.data() } as any);
            }
        });

        return () => unsubscribe();
    }, [currentUser.uid, conversation.id]);

    // Listener for active call state changes
    React.useEffect(() => {
        if (!callData?.id || !currentUser) return;

        const unsubscribe = onSnapshot(doc(db, 'calls', callData.id), async (callDoc) => {
            const updatedCallData = { id: callDoc.id, ...callDoc.data() } as any;
            setCallData(updatedCallData);

            if (!peerConnectionRef.current) return;
            
            if (updatedCallData.answer && !peerConnectionRef.current.currentRemoteDescription) {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(updatedCallData.answer));
            }
            
            if (updatedCallData.status === 'ended') {
                handleHangUp();
            }
        });
        
        const candidatesCollection = collection(db, `calls/${callData.id}/${callData.callerId === currentUser.uid ? 'callee' : 'caller'}Candidates`);
        const unsubCandidates = onSnapshot(candidatesCollection, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const candidate = new RTCIceCandidate(change.doc.data());
                    peerConnectionRef.current?.addIceCandidate(candidate);
                }
            });
        });

        return () => {
            unsubscribe();
            unsubCandidates();
        };
    }, [callData?.id, currentUser?.uid]);


  const handleSendMessage = React.useCallback(async (text: string, currentReplyTo: Message | null, media?: { type: 'image' | 'video' | 'audio', url: string }) => {
    if ((!text || !text.trim()) && !media) return;
    if (!currentUser) return;
    
    setReplyTo(null);
    setActiveMessageId(null);
    
    const tempId = `temp_${Date.now()}`;
    const optimisticMessage: Message = {
        id: tempId,
        senderId: currentUser.uid,
        text: text,
        timestamp: new Date(),
        type: media?.type || 'text',
        mediaUrl: media?.url,
        replyTo: currentReplyTo ? {
            messageId: currentReplyTo.id,
            text: currentReplyTo.text || '',
            senderName: currentReplyTo.senderId === currentUser.uid ? 'شما' : conversation.companion.displayName || 'کاربر'
        } : null,
        status: isOnline ? 'sending' : 'pending',
        readBy: [currentUser.uid],
    };

    if (!media) { 
      setMessages(prev => [...prev, optimisticMessage]);
    }

    if (!isOnline) {
        toast({
            title: "شما آفلاین هستید",
            description: "پیام شما به محض اتصال به اینترنت ارسال خواهد شد.",
        });
        await offlineMessageQueue.add({ ...optimisticMessage, conversationId: conversation.id });
        return;
    }

    try {
        await sendMessage({
          conversationId: conversation.id,
          senderId: currentUser.uid,
          text: text,
          type: media?.type || 'text',
          mediaUrl: media?.url,
          replyTo: optimisticMessage.replyTo,
        });
    } catch (err: any) {
        toast({
            title: 'خطا در ارسال پیام',
            description: err.message,
            variant: 'destructive',
        });
        if (!media) {
            setMessages(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m));
        }
    }
  }, [currentUser, conversation.id, conversation.companion, isOnline, toast]);


  const handleEditMessage = React.useCallback(async (message: Message, newText: string) => {
        if (!message || message.text === newText) {
            setEditingMessage(null);
            return;
        }

        try {
            await editMessage({
                conversationId: conversation.id,
                messageId: message.id,
                newText,
            });
            // The optimistic update is handled by the onSnapshot listener
        } catch (error: any) {
            toast({
                title: 'خطا در ویرایش پیام',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setEditingMessage(null);
            setActiveMessageId(null);
        }
    }, [conversation.id, toast]);

    const handleUploadComplete = React.useCallback((uploadId: string, downloadURL: string, file: File) => {
        setUploads(prev => prev.map(u => u.id === uploadId ? { ...u, status: 'completed' as const, downloadURL } : u));
        
        const fileType = file.type.split('/')[0] as 'image' | 'video' | 'audio';
        const textForMedia =
            fileType === 'image' ? `🖼️ تصویر: ${file.name}` :
            fileType === 'video' ? `📹 ویدیو: ${file.name}` :
            fileType === 'audio' ? `🎤 پیام صوتی: ${file.name}` : `فایل: ${file.name}`;
        
        handleSendMessage(textForMedia, null, { type: fileType, url: downloadURL });
    }, [handleSendMessage]);

    const handleSelectFiles = React.useCallback((files: File[]) => {
        const newUploads = files.map(file => ({
            id: `upload-${file.name}-${Date.now()}-${Math.random()}`,
            file,
            progress: 0,
            status: 'pending' as const,
            downloadURL: null,
            error: undefined,
        }));
        setUploads(prev => [...prev, ...newUploads]);
    }, []);

    // Cleanup effect for completed/errored uploads
    React.useEffect(() => {
        if (uploads.some(u => u.status === 'completed' || u.status === 'error')) {
            const timer = setTimeout(() => {
                setUploads(prev => prev.filter(u => u.status === 'pending' || u.status === 'uploading'));
            }, 3000); // Remove after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [uploads]);

    const loadMoreMessages = async () => {
        if (!hasMoreMessages || !lastMessageDoc) return;

        const moreMessagesQuery = query(
            collection(db, `conversations/${conversation.id}/messages`),
            orderBy('timestamp', 'desc'),
            startAfter(lastMessageDoc),
            limit(MESSAGES_PER_PAGE)
        );

        const querySnapshot = await getDocs(moreMessagesQuery);
        const newMessages = querySnapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data(),
            timestamp: (docSnap.data().timestamp as Timestamp)?.toDate() || new Date(),
        } as Message)).reverse();

        setMessages(prev => [...newMessages, ...prev]);
        setLastMessageDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);
        setHasMoreMessages(querySnapshot.docs.length === MESSAGES_PER_PAGE);
    };
  
    const handleTyping = (isTyping: boolean) => {
        if (conversation.id && currentUser?.uid) {
            setTypingStatus(conversation.id, currentUser.uid, isTyping);
        }
    };
    
    const handleStartReply = (message: Message) => {
        setReplyTo(message);
        setActiveMessageId(null);
    }
    
    const handleStartEdit = (message: Message) => {
        setEditingMessage(message);
        setActiveMessageId(null);
    }


    // --- Call Handlers ---
    const initializePeerConnection = async () => {
        const pc = new RTCPeerConnection(servers);
        peerConnectionRef.current = pc;
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;
        stream.getTracks().forEach(track => pc.addTrack(track, stream));

        const remote = new MediaStream();
        remoteStreamRef.current = remote;
        pc.ontrack = (event) => {
            event.streams[0].getTracks().forEach(track => remote.addTrack(track));
        };

        return pc;
    }

    const handleStartCall = async () => {
        if (!companionId || !currentUser) return;

        const pc = await initializePeerConnection();
    
        pc.onicecandidate = async (event) => {
            if (event.candidate) {
                const callDoc = callData || (await getDocs(query(collection(db, 'calls'), where('callerId', '==', currentUser.uid), where('calleeId', '==', companionId), where('status', '==', 'calling'), limit(1)))).docs[0];
                if (callDoc) {
                    await addIceCandidate(callDoc.id, event.candidate.toJSON(), 'caller');
                }
            }
        };
    
        const offerDescription = await pc.createOffer();
        await pc.setLocalDescription(offerDescription);

        const callId = await createCallOffer(currentUser.uid, companionId, conversation.id, {
            type: offerDescription.type,
            sdp: offerDescription.sdp,
        });

        setCallData({ id: callId, callerId: currentUser.uid, calleeId: companionId, status: 'calling', conversationId: conversation.id });
    };
  
    const handleAnswerCall = async () => {
        if (!callData?.offer) return;

        const pc = await initializePeerConnection();

        pc.onicecandidate = async (event) => {
            if (event.candidate) {
                await addIceCandidate(callData.id, event.candidate.toJSON(), 'callee');
            }
        };

        await pc.setRemoteDescription(new RTCSessionDescription(callData.offer));
        const answerDescription = await pc.createAnswer();
        await pc.setLocalDescription(answerDescription);

        await answerCall(callData.id, {
            type: answerDescription.type,
            sdp: answerDescription.sdp,
        });
    };

    const handleHangUp = () => {
        if (callData?.id) {
            hangUp(callData.id);
        }
        localStreamRef.current?.getTracks().forEach(track => track.stop());
        peerConnectionRef.current?.close();
        peerConnectionRef.current = null;
        localStreamRef.current = null;
        remoteStreamRef.current = null;
        setCallData(null);
        setIsMuted(false);
    };

    const handleToggleMute = () => {
        if (localStreamRef.current) {
            localStreamRef.current.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMuted(prev => !prev);
        }
    };


    if(loading) {
        return (
        <div className="flex flex-col h-full items-center justify-center bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground mt-2">در حال بارگذاری گفتگو...</p>
        </div>
        );
    }

    return (
        <>
            <div className="flex flex-col h-full bg-card">
                <ChatHeader 
                    conversation={conversation} 
                    isCompanionTyping={isCompanionTyping}
                    onBack={onBack}
                    onStartCall={handleStartCall}
                    isCallInProgress={!!callData && callData.status !== 'ended'}
                />
                <ChatMessagesList
                    messages={messages}
                    conversation={conversation}
                    currentUser={currentUser}
                    loading={loading && messages.length === 0}
                    hasMore={hasMoreMessages}
                    onLoadMore={loadMoreMessages}
                    onStartEdit={handleStartEdit}
                    onStartReply={handleStartReply}
                    activeMessageId={activeMessageId}
                    setActiveMessageId={setActiveMessageId}
                />
                <ChatInput
                    onSendMessage={(text, replyTo) => handleSendMessage(text, replyTo, undefined)}
                    onEditMessage={handleEditMessage}
                    onSelectFiles={handleSelectFiles}
                    onTyping={handleTyping}
                    replyTo={replyTo}
                    onClearReply={() => setReplyTo(null)}
                    editingMessage={editingMessage}
                    onClearEditing={() => {
                        setEditingMessage(null);
                        setActiveMessageId(null);
                    }}
                    uploads={uploads}
                    conversationId={conversation.id}
                    onUploadComplete={handleUploadComplete}
                />
            </div>
            <CallModal
                callData={callData}
                companion={conversation.companion}
                onAnswer={handleAnswerCall}
                onHangUp={handleHangUp}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
                remoteStream={remoteStreamRef.current}
            />
        </>
    );
}
