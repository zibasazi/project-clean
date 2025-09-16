'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Phone, 
  Video, 
  MoreVertical, 
  Send, 
  Paperclip, 
  Mic, 
  Star,
  MessageCircle,
  Clock,
  Check,
  CheckCheck,
  Plus,
  Filter,
  Menu,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface ChatUser {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: number;
  unreadCount: number;
}

interface Message {
  id: string;
  content: string;
  timestamp: number;
  senderId: string;
  status: 'sent' | 'delivered' | 'read';
  isOwn: boolean;
}

interface AdContext {
  id: string;
  title: string;
  price: number;
  currency: string;
  image: string;
  location: string;
}

interface ChatInterfaceProps {
  className?: string;
}

export function ChatInterface({ className }: ChatInterfaceProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'calls'>('chat');
  const [activeFilter, setActiveFilter] = useState<'unread' | 'my-ads' | 'other-ads'>('my-ads');
  const [selectedConversation, setSelectedConversation] = useState<string | null>('conv_001');
  const [messageInput, setMessageInput] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Refs for accessibility and focus management
  const messageInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Mock data
  const conversations: ChatUser[] = [
    {
      id: 'conv_001',
      name: 'امیر محمد',
      username: 'amir_mohammad',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      isOnline: true,
      lastSeen: Date.now(),
      unreadCount: 2
    },
    {
      id: 'conv_002',
      name: 'نرگس محمدی',
      username: 'narges_mohammadi',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face',
      isOnline: false,
      lastSeen: Date.now() - 3600000,
      unreadCount: 0
    },
    {
      id: 'conv_003',
      name: 'sbnchef',
      username: 'sbnchef',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
      isOnline: true,
      lastSeen: Date.now() - 1800000,
      unreadCount: 1
    },
    {
      id: 'conv_004',
      name: 'ترابی',
      username: 'torabi',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face',
      isOnline: false,
      lastSeen: Date.now() - 7200000,
      unreadCount: 0
    }
  ];

  const messages: Message[] = [
    {
      id: 'msg_001',
      content: 'سلام وقت بخیر',
      timestamp: Date.now() - 3600000,
      senderId: 'current_user',
      status: 'read',
      isOwn: true
    },
    {
      id: 'msg_002',
      content: 'خسته نباشید',
      timestamp: Date.now() - 3600000,
      senderId: 'current_user',
      status: 'read',
      isOwn: true
    },
    {
      id: 'msg_003',
      content: 'گوشیتونو 110 خریدارم چون هم هلتش پایینه و هم اینکه خب دسته دوعه اگر تمایل داشتین در خدمتم',
      timestamp: Date.now() - 3540000,
      senderId: 'amir_mohammad',
      status: 'read',
      isOwn: false
    }
  ];

  const adContext: AdContext = {
    id: 'ad_001',
    title: 'آیفون ۱۶ پرو 256 Zaa دوسیم ریجستر شده',
    price: 110000000,
    currency: 'تومان',
    image: 'https://images.unsplash.com/photo-1592899677977-9c6b0c0b8b8b?w=60&h=60&fit=crop',
    location: 'تهران، ونک'
  };

  const quickReplies = [
    { text: 'افزونه ها', icon: Star, active: true },
    { text: 'سلام' },
    { text: 'بله' },
    { text: 'خیر' },
    { text: 'حتما، در اولین فرصت' },
    { text: 'سایر پیشنهادها', icon: Plus }
  ];

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fa-IR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('fa-IR', { 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Handle message sending
  const handleSendMessage = useCallback(() => {
    if (messageInput.trim()) {
      // Add message logic here
      console.log('Sending message:', messageInput);
      setMessageInput('');
      setIsTyping(false);
      scrollToBottom();
    }
  }, [messageInput, scrollToBottom]);

  // Handle Enter key press
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // Handle typing indicator
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    setIsTyping(e.target.value.length > 0);
  }, []);

  // Filter conversations based on search
  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Focus management for accessibility
  useEffect(() => {
    if (selectedConversation && messageInputRef.current) {
      messageInputRef.current.focus();
    }
  }, [selectedConversation]);

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  return (
    <div className={cn('flex h-screen bg-gray-900 text-white', className)}>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="sm"
        className="lg:hidden fixed top-4 left-4 z-50 text-white hover:bg-gray-700"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="باز کردن منوی گفتگوها"
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Right Sidebar - Conversation List */}
      <div 
        ref={sidebarRef}
        className={cn(
          'w-80 bg-gray-800 border-l border-gray-700 flex flex-col transition-transform duration-300 ease-in-out',
          'lg:translate-x-0 lg:static lg:z-auto',
          isMobileMenuOpen 
            ? 'fixed inset-y-0 right-0 z-40 translate-x-0' 
            : 'fixed inset-y-0 right-0 z-40 translate-x-full'
        )}
        role="complementary"
        aria-label="لیست گفتگوها"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">چت و تماس</h2>
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white"
                aria-label="بستن منو"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="w-5 h-5 lg:hidden" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white"
                aria-label="گزینه‌های بیشتر"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-700 rounded-lg p-1" role="tablist">
            <button
              onClick={() => setActiveTab('calls')}
              className={cn(
                'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
                activeTab === 'calls' 
                  ? 'bg-gray-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              )}
              role="tab"
              aria-selected={activeTab === 'calls'}
              aria-controls="calls-panel"
            >
              تماس ناشناس
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={cn(
                'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
                activeTab === 'chat' 
                  ? 'bg-red-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              )}
              role="tab"
              aria-selected={activeTab === 'chat'}
              aria-controls="chat-panel"
            >
              چت
            </button>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={activeFilter === 'unread' ? 'default' : 'outline'}
              size="sm"
              className="text-xs focus:ring-2 focus:ring-blue-500"
              onClick={() => setActiveFilter('unread')}
              aria-pressed={activeFilter === 'unread'}
            >
              خوانده نشده
            </Button>
            <Button
              variant={activeFilter === 'my-ads' ? 'default' : 'outline'}
              size="sm"
              className="text-xs focus:ring-2 focus:ring-blue-500"
              onClick={() => setActiveFilter('my-ads')}
              aria-pressed={activeFilter === 'my-ads'}
            >
              آگهی های من
            </Button>
            <Button
              variant={activeFilter === 'other-ads' ? 'default' : 'outline'}
              size="sm"
              className="text-xs focus:ring-2 focus:ring-blue-500"
              onClick={() => setActiveFilter('other-ads')}
              aria-pressed={activeFilter === 'other-ads'}
            >
              آگهی های دیگران
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-700">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="جستجو در گفتگوها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500"
              aria-label="جستجو در گفتگوها"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto" role="list" aria-label="لیست گفتگوها">
          {filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              className={cn(
                'p-4 border-b border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
                selectedConversation === conversation.id && 'bg-gray-700'
              )}
              onClick={() => {
                setSelectedConversation(conversation.id);
                setIsMobileMenuOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedConversation(conversation.id);
                  setIsMobileMenuOpen(false);
                }
              }}
              role="listitem"
              tabIndex={0}
              aria-label={`گفتگو با ${conversation.name}`}
            >
              <div className="flex items-start space-x-3">
                <div className="relative">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={conversation.avatar} />
                    <AvatarFallback>{conversation.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  {conversation.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800"></div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium text-sm truncate">{conversation.name}</h3>
                    <div className="flex items-center space-x-2">
                      {conversation.unreadCount > 0 && (
                        <Badge variant="destructive" className="text-xs px-2 py-0.5">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                      <span className="text-xs text-gray-400">۶/۱۷</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-400 truncate mb-2">
                    گوشیتونو 110 خریدارم چون هم هلتش پایینه...
                  </p>
                  
                  {/* Ad Preview */}
                  <div className="flex items-center space-x-2 bg-gray-600 rounded-lg p-2">
                    <img 
                      src="https://images.unsplash.com/photo-1592899677977-9c6b0c0b8b8b?w=40&h=40&fit=crop" 
                      alt="iPhone" 
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white truncate">آیفون ۱۶ پرو 256 Zaa دوسیم ریج...</p>
                      <p className="text-xs text-gray-400">آگهی من</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Back Button */}
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden fixed top-4 right-4 z-50 text-white hover:bg-gray-700"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="باز کردن منوی گفتگوها"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
        {/* Chat Header */}
        <div className="bg-gray-800 border-b border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="گزینه‌های بیشتر"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="سکوت کردن"
              >
                <div className="w-5 h-5 rounded-full border-2 border-gray-400"></div>
              </Button>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold truncate">امیر محمد</h2>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <span className="truncate">آیفون ۱۶ پرو 256 Zaa دوسیم ریجستر شده</span>
                  <img 
                    src="https://images.unsplash.com/photo-1592899677977-9c6b0c0b8b8b?w=20&h=20&fit=crop" 
                    alt="آیفون ۱۶ پرو" 
                    className="w-5 h-5 rounded flex-shrink-0"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-shrink-0">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="تماس تلفنی"
              >
                <Phone className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="تماس ویدیویی"
              >
                <Video className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="گزینه‌های بیشتر"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Legal Notice */}
        <div className="bg-orange-600 text-white p-3 text-sm">
          طبق قوانین، دیوار موظف است محتوای چت را تا ۶ ماه نگه دارد و با دستور قضایی به مقامات مربوط ارائه کند. 
          لطفاً از ارسال اطلاعات مهم، شخصی و نامربوط به معامله بپرهیزید.
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-label="پیام‌های گفتگو">
          {/* Date Separator */}
          <div className="flex justify-center">
            <div className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm">
              ۱۷ شهریور
            </div>
          </div>

          {/* Messages */}
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex',
                message.isOwn ? 'justify-start' : 'justify-end'
              )}
              role="article"
              aria-label={`پیام از ${message.isOwn ? 'شما' : 'امیر محمد'}`}
            >
              <div
                className={cn(
                  'max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl break-words',
                  message.isOwn 
                    ? 'bg-gray-600 text-white' 
                    : 'bg-gray-700 text-white'
                )}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                <div className="flex items-center justify-end mt-1 space-x-1">
                  <span className="text-xs text-gray-400">{formatTime(message.timestamp)}</span>
                  {message.isOwn && (
                    <div className="flex items-center" aria-label={`وضعیت پیام: ${message.status}`}>
                      {message.status === 'read' ? (
                        <CheckCheck className="w-3 h-3 text-blue-400" aria-label="خوانده شده" />
                      ) : message.status === 'delivered' ? (
                        <CheckCheck className="w-3 h-3 text-gray-400" aria-label="تحویل داده شده" />
                      ) : (
                        <Check className="w-3 h-3 text-gray-400" aria-label="ارسال شده" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-700 text-gray-300 px-4 py-2 rounded-2xl">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          
          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Buttons */}
        {showQuickReplies && (
          <div className="p-4 border-t border-gray-700" role="region" aria-label="پاسخ‌های سریع">
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply, index) => (
                <Button
                  key={index}
                  variant={reply.active ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs focus:ring-2 focus:ring-blue-500"
                  onClick={() => {
                    setMessageInput(reply.text);
                    setShowQuickReplies(false);
                    messageInputRef.current?.focus();
                  }}
                  aria-label={`ارسال پاسخ سریع: ${reply.text}`}
                >
                  {reply.icon && <reply.icon className="w-3 h-3 mr-1" />}
                  {reply.text}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="p-4 border-t border-gray-700" role="region" aria-label="ورودی پیام">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
              onClick={() => setShowQuickReplies(!showQuickReplies)}
              aria-label={showQuickReplies ? 'بستن پاسخ‌های سریع' : 'باز کردن پاسخ‌های سریع'}
              aria-pressed={showQuickReplies}
            >
              <Plus className="w-5 h-5" />
            </Button>
            
            <div className="flex-1 relative">
              <Input
                ref={messageInputRef}
                value={messageInput}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="متنی بنویسید"
                className="pr-12 pl-12 bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500"
                aria-label="نوشتن پیام"
                maxLength={1000}
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="ضبط صدا"
              >
                <Mic className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500"
                aria-label="پیوست فایل"
              >
                <Paperclip className="w-4 h-4" />
              </Button>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              aria-label="ارسال پیام"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
