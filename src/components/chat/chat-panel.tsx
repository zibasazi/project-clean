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
// Firebase imports removed - using local backend only
import { USE_LOCAL_BACKEND, LOCAL_API_BASE } from '@/lib/runtime-config';
import { getSocket } from '@/lib/socket';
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
  const [oldestMessageKey, setOldestMessageKey] = React.useState<string | null>(null);
  const [isCompanionTyping, setIsCompanionTyping] = React.useState(false);
  const [activeMessageId, setActiveMessageId] = React.useState<string | null>(null);
  const companionId = conversation.companion?.uid;

  const [uploads, setUploads] = React.useState<Upload[]>([]);

  // Flush offline queue when going back online
  React.useEffect(() => {
    if (!isOnline) return;
    (async () => {
      try {
        const pending = await offlineMessageQueue.getAll();
        if (!pending || pending.length === 0) return;
        await fetch('/api/send-queued-messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pending),
        });
        await offlineMessageQueue.clear();
      } catch (err) {
        // keep queued; retry on next online
      }
    })();
  }, [isOnline]);

  // --- Call State ---
  const peerConnectionRef = React.useRef<RTCPeerConnection | null>(null);
  const localStreamRef = React.useRef<MediaStream | null>(null);
  const remoteStreamRef = React.useRef<MediaStream | null>(null);
  const [callData, setCallData] = React.useState<any | null>(null);
  const [isMuted, setIsMuted] = React.useState(false);
  
  React.useEffect(() => {
    if (!conversation.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    
    // Always use local backend mode
    const socket = getSocket();
    if (!socket) {
      setLoading(false);
      return;
    }
    
    const onAck = (payload: any) => {
      if (!payload || payload.conversationId !== conversation.id) return;
      const { clientTempId, message } = payload;
      setMessages((prev) => prev.map(m => m.id === clientTempId ? { ...message, status: 'sent' } : m));
    };
    const onNewMessage = (payload: any) => {
      if (!payload || payload.conversationId !== conversation.id) return;
      setMessages((prev) => [...prev, payload.message]);
    };
    
    socket.emit('join', { uid: currentUser.uid });
    socket.emit('join-conversation', { conversationId: conversation.id });
    socket.on('message-ack', onAck);
    socket.on('new-message', onNewMessage);

    // initial load
    (async () => {
      try {
        const res = await fetch(`${LOCAL_API_BASE}/messages/${conversation.id}`);
        const list = await res.json();
        setMessages(list);
        setOldestMessageKey(list[0]?.id || null);
        setHasMoreMessages(list.length === MESSAGES_PER_PAGE);
      } catch (error) {
        console.error('Error loading messages:', error);
        setMessages([]);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      try { socket.off('message-ack', onAck); } catch {}
      try { socket.off('new-message', onNewMessage); } catch {}
    };
  }, [conversation.id, currentUser.uid, toast]);

  React.useEffect(() => {
    if (!conversation.id || !companionId) return;
    
    if (USE_LOCAL_BACKEND) {
      const socket = getSocket();
      if (!socket) return;
      const onTyping = (payload: any) => {
        if (payload && payload.uid === companionId) setIsCompanionTyping(Boolean(payload.isTyping));
      };
      socket.on('typing', onTyping);
      return () => {
        try { socket.off('typing', onTyping); } catch {}
      };
    } else {
      // Firebase mode is disabled - only local backend is supported
      console.warn("Firebase mode is not supported in this configuration");
    }
  }, [conversation.id, companionId]);

   // Call functionality disabled in local backend mode
    React.useEffect(() => {
        if (!currentUser) return;
        console.log("Call functionality is disabled in local backend mode");
    }, [currentUser.uid, conversation.id]);

    // Call functionality disabled in local backend mode
    React.useEffect(() => {
        if (!callData?.id) return;
        console.log("Call functionality is disabled in local backend mode");
    }, [callData?.id, currentUser?.uid]);

  const handleSendMessage = React.useCallback(async (text: string, currentReplyTo: Message | null, media?: { type: 'image' | 'video' | 'audio', url: string }) => {
    if ((!text || !text.trim()) && !media) return;
    if (!currentUser || !conversation.companion) return;
    
    setReplyTo(null);
    setActiveMessageId(null);
    
    const tempId = `temp_${Date.now()}`;
    const optimisticMessage: Message = {
        id: tempId,
        senderId: currentUser.uid,
        recipientId: conversation.companion.uid,
        text: text,
        timestamp: Date.now(),
        type: media?.type || 'text',
        mediaUrl: media?.url,
        replyTo: currentReplyTo ? {
            messageId: currentReplyTo.id,
            text: currentReplyTo.text || '',
            senderName: currentReplyTo.senderId === currentUser.uid ? 'شما' : conversation.companion.displayName || 'کاربر'
        } : undefined,
        status: isOnline ? 'sending' : 'pending',
        readBy: { [currentUser.uid]: true },
        conversationId: conversation.id,
        requestId: conversation.requestId || null,
        requestTitle: conversation.requestTitle || null,
    };

    // Always append optimistic message (text or media)
    setMessages(prev => [...prev, optimisticMessage]);

    if (!isOnline) {
        toast({
            title: "شما آفلاین هستید",
            description: "پیام شما به محض اتصال به اینترنت ارسال خواهد شد.",
        });
        await offlineMessageQueue.add({ ...optimisticMessage });
        return;
    }

    try {
        if (USE_LOCAL_BACKEND) {
          const socket = getSocket();
          socket?.emit('send-message', {
            conversationId: conversation.id,
            senderId: currentUser.uid,
            recipientId: conversation.companion.uid,
            text,
            type: media?.type || 'text',
            mediaUrl: media?.url,
            clientTempId: tempId,
          });
        } else {
          await sendMessage({
            conversationId: conversation.id,
            senderId: currentUser.uid,
            recipientId: conversation.companion.uid,
            requestId: conversation.requestId || undefined,
            requestTitle: conversation.requestTitle || undefined,
            text: text,
            type: media?.type || 'text',
            mediaUrl: media?.url,
            replyTo: optimisticMessage.replyTo,
          });
        }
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
  }, [currentUser, conversation, isOnline, toast]);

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

    React.useEffect(() => {
        if (uploads.some(u => u.status === 'completed' || u.status === 'error')) {
            const timer = setTimeout(() => {
                setUploads(prev => prev.filter(u => u.status === 'pending' || u.status === 'uploading'));
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [uploads]);

    const loadMoreMessages = async () => {
        if (!hasMoreMessages || !oldestMessageKey) return;

        const messagesRef = ref(rtdb, `messages/${conversation.id}`);
        const moreMessagesQuery = query(
            messagesRef,
            orderByChild('timestamp'),
            endBefore(messages[0].timestamp, oldestMessageKey),
            limitToLast(MESSAGES_PER_PAGE)
        );

        const snapshot = await get(moreMessagesQuery);
        if (snapshot.exists()) {
            const newMessages: Message[] = [];
            snapshot.forEach(childSnapshot => {
                newMessages.push({ id: childSnapshot.key!, ...childSnapshot.val() });
            });

            setMessages(prev => [...newMessages, ...prev]);
            setOldestMessageKey(newMessages[0]?.id || null);
            setHasMoreMessages(newMessages.length === MESSAGES_PER_PAGE);
        } else {
            setHasMoreMessages(false);
        }
    };
  
    const handleTyping = (isTyping: boolean) => {
        if (!conversation.id || !currentUser?.uid) return;
        if (USE_LOCAL_BACKEND) {
          const socket = getSocket();
          socket?.emit('typing', { conversationId: conversation.id, uid: currentUser.uid, isTyping });
        } else {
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
                const callId = callData?.id || (await get(query(ref(rtdb, 'calls'), orderByChild('callerId'), equalTo(currentUser.uid)))).val()?.id;
                if(callId) await addIceCandidate(callId, event.candidate.toJSON(), 'caller');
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
