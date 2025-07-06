
'use client';

import * as React from 'react';
import type { Conversation, Message } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';
import { sendMessage, setTypingStatus } from '@/app/actions';
import { ChatHeader } from './chat-header';
import { ChatMessagesList } from './chat-messages-list';
import { ChatInput } from './chat-input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, Timestamp, doc, getDocs, limit, startAfter, where } from 'firebase/firestore';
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
  
  const handleSendMediaMessage = async (downloadURL: string, fileType: 'image' | 'video' | 'audio') => {
      try {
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
      } catch (err: any) {
          toast({
              title: 'خطا در ارسال مدیا',
              description: "مشکلی در ارسال پیام مدیا به وجود آمد.",
              variant: 'destructive',
          });
      }
   };

  const uploadFile = (file: File, onProgress: (progress: number) => void): Promise<string> => {
    return new Promise(async (resolve, reject) => {
        const MAX_FILE_SIZE_MB = 10;
        const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

        if (file.size > MAX_FILE_SIZE_BYTES) {
            return reject(new Error(`حجم فایل بیش از ${MAX_FILE_SIZE_MB} مگابایت است.`));
        }

        let fileToUpload = file;
        // Compress image files before uploading
        if (file.type.startsWith('image/')) {
            try {
                const options = {
                    maxSizeMB: 1,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true,
                    onProgress: (p: number) => onProgress(p / 2), // Compression is first half of progress
                }
                fileToUpload = await imageCompression(file, options);
            } catch (error) {
                console.error('Image compression error:', error);
                // If compression fails, try uploading the original file
            }
        }


        const storageRef = ref(storage, `chat_media/${conversation.id}/${Date.now()}_${file.name}`);
        const metadata = { contentType: fileToUpload.type || 'application/octet-stream' };
        
        const uploadTask = uploadBytesResumable(storageRef, fileToUpload, metadata);

        uploadTask.on('state_changed',
            (snapshot) => {
                let progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                // If we compressed, upload is second half of progress
                if (file.type.startsWith('image/')) {
                    progress = 50 + (progress / 2);
                }
                onProgress(Math.round(progress));
            },
            (error) => {
                console.error("Firebase Storage Upload failed:", error.code, error.message);
                reject(new Error("مشکلی در آپلود فایل به وجود آمد. لطفاً اتصال اینترنت خود را بررسی کنید."));
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve(downloadURL);
                } catch (err) {
                    reject(new Error("خطا در دریافت لینک دانلود."));
                }
            }
        );
    });
  };

  const handleTyping = (isTyping: boolean) => {
    if (conversation.id && currentUser.uid) {
        setTypingStatus(conversation.id, currentUser.uid, isTyping);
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
        onSendMedia={handleSendMediaMessage}
        uploadFile={uploadFile}
        onTyping={handleTyping}
        replyTo={replyTo}
        onClearReply={() => setReplyTo(null)}
      />
    </div>
  );
}
