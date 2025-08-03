
'use client';

import type { Request as RequestData, UserProfile } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MessageSquare, Loader2, User, Clock, Phone, Bookmark, ShieldAlert, Rocket, MapPin, Mail } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { getBookmarkStatus, getOrCreateConversation } from '@/app/actions';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { BookmarkButton } from '@/components/bookmark-button';
import { Skeleton } from '@/components/ui/skeleton';
import { ReportDialog } from '@/components/report-dialog';
import { useRouter } from 'next/navigation';
import { useChat } from '@/contexts/ChatContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { PopulatedConversation } from '@/lib/chat-types';
import { ref, get as getRTDB, set, serverTimestamp, onValue } from 'firebase/database';
import { rtdb } from '@/lib/firebase';


dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');


export default function RequestDetailsClient({ request }: { request: RequestData }) {
    const { userProfile } = useAuth();
    const { openAuthModal } = useAuthModal();
    const router = useRouter();
    const { toast } = useToast();
    const { setActiveConversation } = useChat();

    const [isStartingChat, setIsStartingChat] = React.useState(false);
    const [isBookmarked, setIsBookmarked] = React.useState(false);
    const [isLoadingBookmark, setIsLoadingBookmark] = React.useState(true);
    const [isReportDialogOpen, setIsReportDialogOpen] = React.useState(false);
    const [contactInfoVisible, setContactInfoVisible] = React.useState(false);

    const formattedDate = dayjs(request.timestamp).fromNow();
    const fullLocation = [request.province, request.city, request.neighborhood].filter(Boolean).join(' / ');

    React.useEffect(() => {
        if (userProfile) {
            setIsLoadingBookmark(true);
            getBookmarkStatus(userProfile.uid, [request.id])
                .then(status => {
                    setIsBookmarked(status[request.id] || false);
                })
                .catch(error => {
                    console.error("Failed to get bookmark status for details page:", error);
                    // Don't show a toast for this, it's a non-critical background operation
                })
                .finally(() => {
                    setIsLoadingBookmark(false);
                });
        } else {
            setIsBookmarked(false);
            setIsLoadingBookmark(false);
        }
    }, [userProfile, request.id]);
    
    const handleStartChat = async () => {
        if (!userProfile) {
            openAuthModal();
            return;
        }

        if (userProfile.uid === request.userId) {
            toast({
                title: "خطا",
                description: "شما نمی‌توانید با خودتان چت کنید.",
                variant: "destructive"
            });
            return;
        }
        
        setIsStartingChat(true);
        try {
            // Step 1: Get a consistent conversation ID locally
            const conversationId = await getOrCreateConversation(userProfile.uid, request.userId);
            const conversationRef = ref(rtdb, `conversations/${conversationId}`);
            
            // Step 2: Check if the conversation exists. If not, create it.
            const conversationSnap = await getRTDB(conversationRef);
            if (!conversationSnap.exists()) {
                // The conversation node does not exist, so create it from the client
                const newConversationPayload = {
                    participantIds: { [userProfile.uid]: true, [request.userId]: true },
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                    lastMessage: null,
                    requestId: request.id || null,
                    requestTitle: request.title || null,
                    unreadCount: { [userProfile.uid]: 0, [request.userId]: 0 }
                };
                await set(conversationRef, newConversationPayload);

                // Also create the user-to-conversation mapping for both users
                await Promise.all([
                    set(ref(rtdb, `userConversations/${userProfile.uid}/${conversationId}`), true),
                    set(ref(rtdb, `userConversations/${request.userId}/${conversationId}`), true)
                ]);
            }
            
            // Step 3: Now that the conversation is guaranteed to exist, populate it and navigate
            const [finalConversationSnap, companionSnap] = await Promise.all([
                getRTDB(conversationRef),
                getDoc(doc(db, 'users', request.userId))
            ]);

            if (!finalConversationSnap.exists() || !companionSnap.exists()) {
                throw new Error("Failed to fetch created conversation data.");
            }

            const populatedConversation: PopulatedConversation = {
                id: conversationId,
                ...finalConversationSnap.val(),
                companion: companionSnap.data() as UserProfile,
            };

            setActiveConversation(populatedConversation);
            router.push(`/chat`);

        } catch (error: any) {
            console.error("Failed to start chat:", error);
            toast({
                title: "خطا در شروع گفتگو",
                description: error.message || "مشکلی در شروع گفتگو پیش آمد. لطفاً دوباره تلاش کنید.",
                variant: "destructive"
            });
        } finally {
            setIsStartingChat(false);
        }
    }


    const handleShowContactInfo = () => {
        if (!userProfile) {
            openAuthModal();
            return;
        }
        setContactInfoVisible(true);
    };

    const UserInfo = () => {
        const content = (
            <span className="flex items-center gap-1">
                <User className="w-3 h-3"/>
                {request.userName}
            </span>
        );

        if (request.username) {
            return (
                <Link href={`/profile/${request.username}`} className="hover:text-primary transition-colors">
                    {content}
                </Link>
            );
        }
        return content;
    };

    return (
        <>
        <div className="bg-muted/30 min-h-screen py-8" dir="rtl">
            <div className="container mx-auto max-w-3xl">
                <div className="mb-4 flex justify-between items-center">
                     <Button asChild variant="ghost">
                        <Link href="/">
                            <ArrowLeft className="h-4 w-4 me-2" />
                            بازگشت به لیست
                        </Link>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground text-xs" onClick={() => setIsReportDialogOpen(true)}>
                        <ShieldAlert className="w-4 h-4 ml-2" />
                        گزارش تخلف
                    </Button>
                </div>
                <article>
                    <Card className="shadow-lg rounded-xl rounded-tl-sm">
                        <CardHeader className="p-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4 mb-4 flex-1">
                                    <Avatar className="w-16 h-16 border">
                                        <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
                                        <AvatarFallback>{request.avatarFallback}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 mt-1">
                                        <CardTitle className="text-2xl mb-2">{request.title}</CardTitle>
                                        <CardDescription className="flex items-center gap-4 text-xs flex-wrap">
                                            <UserInfo />
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3"/>ثبت شده {formattedDate}</span>
                                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/><Badge variant="outline">{fullLocation}</Badge></span>
                                            {request.jumps && request.jumps > 0 && (
                                                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                                                    <Rocket className="w-3 h-3"/>پرش
                                                </span>
                                            )}
                                        </CardDescription>
                                    </div>
                                </div>
                                <div className="flex-shrink-0">
                                    {isLoadingBookmark ? 
                                        <Skeleton className="h-10 w-10 rounded-full" /> : 
                                        <BookmarkButton requestId={request.id} initialState={isBookmarked} />
                                    }
                                </div>
                            </div>
                            <div className="text-sm text-muted-foreground mt-2">
                                دسته بندی: <Badge variant="secondary">{request.categoryPath || 'دسته‌بندی نشده'}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="prose prose-lg dark:prose-invert max-w-none whitespace-pre-line">
                                <p>{request.description}</p>
                            </div>

                            {request.specifics && Object.keys(request.specifics).length > 0 && (
                                <>
                                    <Separator className="my-6" />
                                    <h3 className="text-xl font-semibold mb-4">جزئیات بیشتر</h3>
                                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 rounded-md bg-muted/50 p-4">
                                        {Object.entries(request.specifics).map(([key, value]) => (
                                            <div key={key} className="flex justify-between border-b border-border/50 pb-2">
                                                <dt className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}:</dt> 
                                                <dd>{String(value)}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </>
                            )}
                        </CardContent>
                        <CardFooter className="p-6 bg-muted/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <Button size="lg" className="w-full sm:w-auto flex-1" onClick={handleStartChat} disabled={isStartingChat}>
                                {isStartingChat ? (
                                    <Loader2 className="animate-spin" />
                                ) : (
                                    <MessageSquare />
                                )}
                                {isStartingChat ? 'در حال انتقال...' : 'چت و ارسال پیشنهاد'}
                            </Button>
                            
                            {contactInfoVisible ? (
                                <div className="flex items-center justify-center w-full sm:w-auto flex-1 h-11 border rounded-md bg-background px-4">
                                    {request.email ? (
                                         <a href={`mailto:${request.email}`} className="flex items-center gap-2 text-sm font-medium text-primary">
                                            <Mail />
                                            {request.email}
                                        </a>
                                    ) : (
                                        <span className="text-sm text-muted-foreground">ایمیل ثبت نشده</span>
                                    )}
                                </div>
                            ) : (
                                <Button size="lg" variant="outline" className="w-full sm:w-auto flex-1" onClick={handleShowContactInfo}>
                                    <Phone />
                                    اطلاعات تماس
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                </article>
            </div>
        </div>
        <ReportDialog
            open={isReportDialogOpen}
            onOpenChange={setIsReportDialogOpen}
            requestId={request.id}
        />
        </>
    );
}
