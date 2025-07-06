
'use client';

import * as React from 'react';
import type { Conversation, Message, Upload } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage, setTypingStatus } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp, doc, getDocs, limit, startAfter } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

const MESSAGES_PER_PAGE = 20;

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
  
  const [hasMoreMessages, setHasMoreMessages] = React.useState(true);
  const [lastMessageDoc, setLastMessageDoc] = React.useState<any>(null);
  const [isCompanionTyping, setIsCompanionTyping] = React.useState(false);
  const companionId = conversation.participants.find(p => p !== currentUser.uid);

  const [uploads, setUploads] = React.useState<Upload[]>([]);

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
  
  const _uploadFileAndSendMessage = async (upload: Upload) => {
    const updateUploadState = (state: Partial<Upload>) => {
        setUploads(prev => prev.map(u => u.id === upload.id ? {...u, ...state} : u));
    }

    try {
        updateUploadState({ status: 'uploading' });

        const MAX_FILE_SIZE_MB = 10;
        const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
        if (upload.file.size > MAX_FILE_SIZE_BYTES) {
            throw new Error(`حجم فایل بیش از ${MAX_FILE_SIZE_MB} مگابایت است.`);
        }

        let fileToUpload = upload.file;
        if (fileToUpload.type.startsWith('image/')) {
            fileToUpload = await imageCompression(fileToUpload, {
                maxSizeMB: 1,
                maxWidthOrHeight: 1920,
                useWebWorker: true,
                onProgress: (p: number) => updateUploadState({ progress: Math.round(p / 2) }),
            });
        }
        
        const storageRef = ref(storage, `chat_media/${conversation.id}/${Date.now()}_${upload.file.name}`);
        const metadata = { 
            contentType: fileToUpload.type || 'application/octet-stream',
            customMetadata: { conversationId: conversation.id, uploaderId: currentUser.uid }
        };
        const uploadTask = uploadBytesResumable(storageRef, fileToUpload, metadata);

        uploadTask.on('state_changed',
            (snapshot) => {
                let progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                if (fileToUpload.type.startsWith('image/')) {
                    progress = 50 + (progress / 2);
                }
                updateUploadState({ progress: Math.round(progress) });
            }
        );

        await uploadTask;
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        
        const fileType = upload.file.type.split('/')[0] as 'image' | 'video' | 'audio';
        const textForMedia = 
            fileType === 'image' ? '🖼️ تصویر' :
            fileType === 'video' ? '📹 ویدیو' :
            fileType === 'audio' ? '🎤 پیام صوتی' : 'فایل';

        await sendMessage({
            conversationId: conversation.id,
            senderId: currentUser.uid,
            text: textForMedia,
            type: fileType,
            mediaUrl: downloadURL,
            replyTo: null,
        });

        updateUploadState({ status: 'completed', downloadURL });
        return { success: true };

    } catch(err: any) {
        console.error("Upload failed for file:", upload.file.name, err);
        const errorMessage = err.message || "آپلود ناموفق بود";
        updateUploadState({ status: 'error', error: errorMessage });
        return { success: false, error: errorMessage };
    }
  }

  const handleSend = async (files: File[], caption: string) => {
    handleTyping(false); // Stop typing indicator
    
    const newUploads = files.map(file => ({
      id: `upload-${file.name}-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      status: 'pending' as const,
      downloadURL: null,
    }));

    setUploads(prev => [...prev, ...newUploads]);
    setReplyTo(null);

    // Process all uploads
    const uploadPromises = newUploads.map(up => _uploadFileAndSendMessage(up));
    await Promise.all(uploadPromises);
    
    // Send caption if it exists
    if (caption.trim()) {
        await handleSendMessage(caption, null);
    }
    
    // Clear completed and errored uploads after a short delay
    setTimeout(() => {
        setUploads(prev => prev.filter(u => u.status === 'uploading' || u.status === 'pending'));
    }, 2000);
  };
  
  const handleSendMessage = async (text: string, currentReplyTo: Message | null) => {
    if (!text.trim() || !conversation.id) return;
    setReplyTo(null);

    try {
        await sendMessage({
          conversationId: conversation.id,
          senderId: currentUser.uid,
          text,
          type: 'text',
          replyTo: currentReplyTo ? {
              messageId: currentReplyTo.id,
              text: currentReplyTo.text || '',
              senderName: currentReplyTo.senderId === currentUser.uid ? 'شما' : conversation.companion.displayName || 'کاربر'
          } : null,
        });
    } catch (err: any) {
        toast({
            title: 'خطا در ارسال پیام',
            description: err.message,
            variant: 'destructive',
        });
    }
  };

  const handleTyping = (isTyping: boolean) => {
    if (conversation.id && currentUser.uid) {
        setTypingStatus(conversation.id, currentUser.uid, isTyping);
    }
  };
  
  const handleRemoveUpload = (uploadId: string) => {
    setUploads(prev => prev.filter(u => u.id !== uploadId));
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
    <div className="flex flex-col h-full bg-card">
      <ChatHeader 
        conversation={conversation} 
        isCompanionTyping={isCompanionTyping}
        onBack={onBack} 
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
        onSendMessage={handleSendMessage}
        onSend={handleSend}
        onTyping={handleTyping}
        replyTo={replyTo}
        onClearReply={() => setReplyTo(null)}
        uploads={uploads}
        onRemoveUpload={handleRemoveUpload}
      />
    </div>
  );
}
