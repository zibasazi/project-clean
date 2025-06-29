
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, User, Camera, Edit2, Save, X, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { MOCK_REQUESTS, type MockRequest } from '@/lib/mock-requests';

function ProfileRequestItem({ request }: { request: MockRequest }) {
    const title = request.description.split('\n')[0];
    const truncatedTitle = title.length > 50 ? `${title.substring(0, 50)}...` : title;

    return (
        <Link href={`/requests/${request.id}`} className="block w-full">
            <div className="p-3 rounded-lg hover:bg-muted/50 transition-colors border border-border/30">
                <p className="font-semibold text-sm text-foreground truncate">{truncatedTitle}</p>
                <p className="text-xs text-muted-foreground mt-1">{request.category}</p>
            </div>
        </Link>
    );
}

export default function ProfilePage() {
    const [userName, setUserName] = useState('کاربر نمونه');
    const [isEditingName, setIsEditingName] = useState(false);
    const [tempName, setTempName] = useState(userName);
    const [avatarSrc, setAvatarSrc] = useState('https://placehold.co/128x128.png');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [myRequests, setMyRequests] = useState<MockRequest[]>([]);

    useEffect(() => {
        // Filter for user's own requests
        setMyRequests(MOCK_REQUESTS.filter(req => req.isOwnRequest).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, []);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setAvatarSrc(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveName = () => {
        setUserName(tempName);
        setIsEditingName(false);
    };

    return (
        <div className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center" dir="rtl">
            <div className="w-full max-w-2xl">
                 <div className="mb-4">
                    <Link href="/" className="inline-flex items-center text-sm text-primary hover:text-primary/80 transition-colors">
                        <ArrowLeft className="h-4 w-4 me-2" />
                        بازگشت به صفحه اصلی
                    </Link>
                </div>

                <Card className="w-full shadow-xl rounded-xl overflow-hidden border-border/50">
                    <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b text-center">
                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto">
                            <Avatar className="w-full h-full border-4 border-background shadow-lg">
                                <AvatarImage src={avatarSrc} alt={userName} data-ai-hint="person portrait" />
                                <AvatarFallback>
                                    <User className="h-1/2 w-1/2" />
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                size="icon"
                                className="absolute bottom-0 right-0 rtl:right-auto rtl:left-0 rounded-full h-8 w-8 sm:h-9 sm:w-9"
                                onClick={handleAvatarClick}
                            >
                                <Camera className="h-4 w-4" />
                                <span className="sr-only">تغییر تصویر پروفایل</span>
                            </Button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/*"
                            />
                        </div>

                        <div className="mt-4">
                            {!isEditingName ? (
                                <div className="flex items-center justify-center gap-2">
                                    <CardTitle className="text-xl sm:text-2xl font-bold text-foreground">
                                        {userName}
                                    </CardTitle>
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setTempName(userName); setIsEditingName(true); }}>
                                        <Edit2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
                                    <Input
                                        type="text"
                                        value={tempName}
                                        onChange={(e) => setTempName(e.target.value)}
                                        className="text-center text-xl font-bold h-10"
                                        autoFocus
                                        onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                                    />
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500 hover:text-green-500" onClick={handleSaveName}>
                                        <Save className="h-5 w-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-500" onClick={() => setIsEditingName(false)}>
                                        <X className="h-5 w-5" />
                                    </Button>
                                </div>
                            )}
                            <CardDescription className="mt-1 text-sm">email.demo@example.com</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-5 sm:p-6">
                        <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center">
                           <Package className="h-5 w-5 me-3 text-primary" />
                           درخواست‌های من
                        </h3>
                        <Separator className="mb-4 bg-border/50" />
                        {myRequests.length > 0 ? (
                            <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1">
                                {myRequests.map(req => (
                                    <ProfileRequestItem key={req.id} request={req} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                                <p>شما هنوز درخواستی ثبت نکرده‌اید.</p>
                                <Button asChild variant="link" className="mt-2">
                                    <Link href="/">ثبت اولین درخواست</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
