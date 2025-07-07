
'use client';

import * as React from 'react';
import type { Conversation, Message, Upload, Call } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage, setTypingStatus, createCallOffer, answerCall, addIceCandidate, hangUp } from '@/app/actions';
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
import { useUploader } from '@/hooks/useUploader';

const MESSAGES_PER_PAGE = 20;

const servers = {
    iceServers: [
        {
            urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'],
        },
    ],
    iceCandidatePoolSize: 10,
};

// This component manages the lifecycle of a single upload.
// It's defined outside ChatPanel to prevent re-creation on every render.
function UploadItem({
    upload,
    conversationId,
    onProgress,
    onComplete,
    onError,
}: {
    upload: Upload;
    conversationId: string;
    onProgress: (uploadId: string, progress: number) => void;
    onComplete: (uploadId: string, url: string, file: File) => void;
    onError: (uploadId: string, error: string) => void;
}) {
    const { startUpload, cancelUpload } = useUploader();

    // Use useEffect to kick off the upload process when the component mounts.
    // The dependencies are stable and won't change on re-renders from progress updates.
    React.useEffect(() => {
        // This function is defined inside useEffect to capture the props correctly
        // but the effect itself only runs once per unique upload.
        const initiateUpload = async () => {
          await startUpload(upload.file, conversationId, upload.id, {
            onProgress: (progress) => onProgress(upload.id, progress),
            onComplete: (url) => onComplete(upload.id, url, upload.file),
            onError: (error) => onError(upload.id, error),
          });
        };

        // We only start the upload if its status is 'pending'
        if (upload.status === 'pending') {
            initiateUpload();
        }

        // The cleanup function will be called ONLY when UploadItem is truly unmounted
        // (e.g., the user clicks the 'X' button).
        return () => {
          cancelUpload();
        };
        
    // We disable the exhaustive-deps rule because we intentionally only want this
    // effect to run when the upload ID or conversation ID changes, not when the
    // memoized callback functions change. This prevents re-running the upload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [upload.id, conversationId]);

    return null; // This is a headless component.
}


interface ChatPanelProps {
  conversation: Conversation;
  currentUser: UserProfile;
  onBack?: () => void;
}

export function ChatPanel({ conversation, currentUser, onBack }: ChatPanelProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  const { toast } = useToast();
  const isOnline = useIsOnline();
  
  const [hasMoreMessages, setHasMoreMessages] = React.useState(true);
  const [lastMessageDoc, setLastMessageDoc] = React.useState<any>(null);
  const [isCompanionTyping, setIsCompanionTyping] = React.useState(false);
  const companionId = conversation.participants.find(p => p !== currentUser.uid);

  const [uploads, setUploads] = React.useState<Upload[]>([]);

  // --- Call State ---
  const peerConnectionRef = React.useRef<RTCPeerConnection | null>(null);
  const localStreamRef = React.useRef<MediaStream | null>(null);
  const remoteStreamRef = React.useRef<MediaStream | null>(null);
  const [callData, setCallData] = React.useState<Call | null>(null);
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
        const q = query(
            collection(db, 'calls'),
            where('calleeId', '==', currentUser.uid),
            where('conversationId', '==', conversation.id),
            where('status', '==', 'ringing')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const incomingCallDoc = snapshot.docs[0];
                setCallData({ id: incomingCallDoc.id, ...incomingCallDoc.data() } as Call);
            }
        });

        return () => unsubscribe();
    }, [currentUser.uid, conversation.id]);

    // Listener for active call state changes
    React.useEffect(() => {
        if (!callData?.id) return;

        const unsubscribe = onSnapshot(doc(db, 'calls', callData.id), async (callDoc) => {
            const updatedCallData = { id: callDoc.id, ...callDoc.data() } as Call;
            setCallData(updatedCallData);

            if (!peerConnectionRef.current) return;
            
            // If we have an answer, set remote description
            if (updatedCallData.answer && !peerConnectionRef.current.currentRemoteDescription) {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(updatedCallData.answer));
            }
            
            // If call has ended, clean up
            if (updatedCallData.status === 'ended') {
                handleHangUp();
            }
        });
        
        // Listen for ICE candidates from the other user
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
    }, [callData?.id, currentUser.uid]);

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
  
  const handleSendMessage = React.useCallback(async (text: string, currentReplyTo: Message | null, media?: { type: 'image' | 'video' | 'audio', url: string }) => {
    if ((!text || !text.trim()) && !media) return;
    setReplyTo(null);
    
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

    if (!media) { // Only show optimistic UI for text messages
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
  }, [currentUser.uid, conversation.id, conversation.companion, isOnline, toast]);


  const handleUploadProgress = React.useCallback((uploadId: string, progress: number) => {
    setUploads(prev => prev.map(u => u.id === uploadId ? { ...u, progress, status: 'uploading' } : u));
  }, []);
  
  const handleUploadError = React.useCallback((uploadId: string, error: string) => {
    setUploads(prev => prev.map(u => u.id === uploadId ? { ...u, status: 'error', error } : u));
    toast({ title: "خطا در آپلود", description: error, variant: "destructive" });
  }, [toast]);
  
  const handleUploadComplete = React.useCallback((uploadId: string, downloadURL: string, file: File) => {
    setUploads(prev => prev.map(u => u.id === uploadId ? { ...u, status: 'completed' as const, downloadURL } : u));
    
    const fileType = file.type.split('/')[0] as 'image' | 'video' | 'audio';
    const textForMedia =
        fileType === 'image' ? `🖼️ تصویر` :
        fileType === 'video' ? `📹 ویدیو` :
        fileType === 'audio' ? `🎤 پیام صوتی` : `فایل: ${file.name}`;
    
    handleSendMessage(textForMedia, null, { type: fileType, url: downloadURL });
  }, [handleSendMessage]);
  
  const handleRemoveUpload = React.useCallback((uploadId: string) => {
    setUploads(prev => prev.filter(u => u.id !== uploadId));
  }, []);

  const handleSelectFiles = React.useCallback((files: File[]) => {
    const newUploads = files.map(file => ({
      id: `upload-${file.name}-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      status: 'pending' as const,
      downloadURL: null,
    }));
    setUploads(prev => [...prev, ...newUploads]);
  }, []);

  const handleTyping = (isTyping: boolean) => {
    if (conversation.id && currentUser.uid) {
        setTypingStatus(conversation.id, currentUser.uid, isTyping);
    }
  };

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
    if (!companionId) return;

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
      {uploads.map(upload => (
          <UploadItem
            key={upload.id}
            upload={upload}
            conversationId={conversation.id}
            onProgress={handleUploadProgress}
            onComplete={handleUploadComplete}
            onError={handleUploadError}
          />
        ))}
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
        />
        <ChatInput
          onSendMessage={(text, replyTo) => handleSendMessage(text, replyTo, undefined)}
          onSelectFiles={handleSelectFiles}
          onTyping={handleTyping}
          replyTo={replyTo}
          onClearReply={() => setReplyTo(null)}
          uploads={uploads}
          onRemoveUpload={handleRemoveUpload}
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
