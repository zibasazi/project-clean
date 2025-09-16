'use client';

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Avatar, 
  AvatarFallback, 
  AvatarImage 
} from '@/components/ui/avatar';
import { 
  MessageSquare, 
  Send, 
  Phone, 
  Mail, 
  MoreVertical,
  Paperclip,
  Smile,
  Image,
  File,
  Check,
  CheckCheck,
  Clock,
  User,
  Star,
  Heart,
  Flag,
  Reply,
  Copy,
  Trash2,
  Edit,
  MoreHorizontal
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'file' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  attachments?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }[];
}

interface ChatParticipant {
  id: string;
  name: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: number;
  role: 'demand' | 'supply';
}

interface ChatSystemProps {
  conversationId: string;
  participants: ChatParticipant[];
  messages: ChatMessage[];
  onSendMessage: (content: string, type?: 'text' | 'image' | 'file') => void;
  onReplyMessage: (messageId: string, content: string) => void;
  onEditMessage: (messageId: string, content: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onMarkAsRead: (messageId: string) => void;
  className?: string;
}

export function ChatSystem({
  conversationId,
  participants,
  messages,
  onSendMessage,
  onReplyMessage,
  onEditMessage,
  onDeleteMessage,
  onMarkAsRead,
  className
}: ChatSystemProps) {
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage['replyTo'] | null>(null);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle send message
  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    
    if (replyTo) {
      onReplyMessage(replyTo.id, messageContent);
      setReplyTo(null);
    } else {
      onSendMessage(messageContent, 'text');
    }
  };

  // Handle edit message
  const handleEditMessage = () => {
    if (!editingMessage || !editContent.trim()) return;

    onEditMessage(editingMessage, editContent.trim());
    setEditingMessage(null);
    setEditContent('');
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Simulate file upload
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      onSendMessage(content, file.type.startsWith('image/') ? 'image' : 'file');
    };
    reader.readAsDataURL(file);
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'همین الان';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} دقیقه پیش`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ساعت پیش`;
    
    return date.toLocaleDateString('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get message status icon
  const getStatusIcon = (status: ChatMessage['status']) => {
    switch (status) {
      case 'sending':
        return <Clock className="h-3 w-3 text-muted-foreground" />;
      case 'sent':
        return <Check className="h-3 w-3 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-green-500" />;
      default:
        return null;
    }
  };

  // Get participant info
  const getParticipant = (id: string) => {
    return participants.find(p => p.id === id);
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Chat Header */}
      <CardHeader className="pb-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {participants.map((participant) => (
                <Avatar key={participant.id} className="w-8 h-8 border-2 border-background">
                  <AvatarImage src={participant.avatar} />
                  <AvatarFallback>
                    {participant.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
            <div>
              <CardTitle className="text-lg">
                {participants.map(p => p.name).join('، ')}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span>آنلاین</span>
                </div>
                <span>•</span>
                <span>{messages.length} پیام</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Phone className="h-4 w-4 me-2" />
                تماس صوتی
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Mail className="h-4 w-4 me-2" />
                ارسال ایمیل
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Flag className="h-4 w-4 me-2" />
                گزارش گفتگو
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      {/* Messages Area */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">شروع گفتگو</h3>
            <p className="text-muted-foreground">
              پیام خود را ارسال کنید تا گفتگو را شروع کنید
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const participant = getParticipant(message.senderId);
            const isOwnMessage = message.senderId === 'current-user'; // This should be dynamic
            
            return (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  isOwnMessage ? "flex-row-reverse" : "flex-row"
                )}
              >
                {!isOwnMessage && (
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={participant?.avatar} />
                    <AvatarFallback>
                      {participant?.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div className={cn(
                  "flex-1 space-y-1",
                  isOwnMessage ? "text-left" : "text-right"
                )}>
                  {!isOwnMessage && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{participant?.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {participant?.role === 'demand' ? 'تقاضا' : 'عرضه'}
                      </Badge>
                    </div>
                  )}
                  
                  {/* Reply to message */}
                  {message.replyTo && (
                    <div className="p-2 rounded-lg bg-muted/50 border-r-2 border-primary">
                      <div className="text-xs text-muted-foreground mb-1">
                        پاسخ به {message.replyTo.senderName}
                      </div>
                      <div className="text-sm">{message.replyTo.content}</div>
                    </div>
                  )}
                  
                  {/* Message content */}
                  <div className={cn(
                    "inline-block max-w-xs lg:max-w-md px-4 py-2 rounded-lg",
                    isOwnMessage 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted"
                  )}>
                    {editingMessage === message.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="min-h-[60px]"
                          dir="rtl"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleEditMessage}>
                            ذخیره
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingMessage(null);
                              setEditContent('');
                            }}
                          >
                            انصراف
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="whitespace-pre-wrap">{message.content}</div>
                        
                        {/* Attachments */}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {message.attachments.map((attachment, index) => (
                              <div key={index} className="flex items-center gap-2 p-2 rounded bg-background/50">
                                {attachment.type === 'image' ? (
                                  <Image className="h-4 w-4" />
                                ) : (
                                  <File className="h-4 w-4" />
                                )}
                                <span className="text-sm">{attachment.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {(attachment.size / 1024).toFixed(1)} KB
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Message actions */}
                  {editingMessage !== message.id && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <span>{formatTimestamp(message.timestamp)}</span>
                      {isOwnMessage && getStatusIcon(message.status)}
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setReplyTo(message)}>
                            <Reply className="h-3 w-3 me-2" />
                            پاسخ
                          </DropdownMenuItem>
                          {isOwnMessage && (
                            <>
                              <DropdownMenuItem onClick={() => {
                                setEditingMessage(message.id);
                                setEditContent(message.content);
                              }}>
                                <Edit className="h-3 w-3 me-2" />
                                ویرایش
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => onDeleteMessage(message.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-3 w-3 me-2" />
                                حذف
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem onClick={() => {
                            navigator.clipboard.writeText(message.content);
                            toast({ title: "پیام کپی شد" });
                          }}>
                            <Copy className="h-3 w-3 me-2" />
                            کپی
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        
        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
            <span>{typingUsers.join('، ')} در حال تایپ...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Message Input */}
      <div className="p-4 border-t">
        {/* Reply indicator */}
        {replyTo && (
          <div className="mb-3 p-2 rounded-lg bg-muted/50 border-r-2 border-primary">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">پاسخ به {replyTo.senderName}</div>
                <div className="text-sm">{replyTo.content}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplyTo(null)}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              className="min-h-[40px] max-h-32 resize-none"
              dir="rtl"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            
            {/* Attachment buttons */}
            <div className="absolute left-2 top-2 flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="h-6 w-6 p-0"
              >
                <Paperclip className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                <Smile className="h-3 w-3" />
              </Button>
            </div>
          </div>
          
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf,.doc,.docx"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
}
