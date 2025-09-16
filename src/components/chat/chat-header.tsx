'use client';

import * as React from 'react';
import { Conversation, TypingIndicator } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  Phone, 
  Video, 
  MoreVertical,
  Users,
  Info
} from 'lucide-react';

interface ChatHeaderProps {
  conversation: Conversation;
  onBack: () => void;
  typingUsers: TypingIndicator[];
  className?: string;
}

export function ChatHeader({ 
  conversation, 
  onBack, 
  typingUsers,
  className 
}: ChatHeaderProps) {
  const [showOptions, setShowOptions] = React.useState(false);

  // Get conversation display name
  const getConversationName = () => {
    if (conversation.adContext) {
      return conversation.adContext.requesterName;
    }
    return conversation.participants
      .filter(p => p.id !== 'current_user') // This should come from auth context
      .map(p => p.name)
      .join(', ');
  };

  // Get conversation avatar
  const getConversationAvatar = () => {
    if (conversation.adContext?.requesterAvatar) {
      return conversation.adContext.requesterAvatar;
    }
    const otherParticipant = conversation.participants.find(p => p.id !== 'current_user');
    return otherParticipant?.avatar;
  };

  // Get conversation initials
  const getConversationInitials = () => {
    if (conversation.adContext) {
      return conversation.adContext.requesterName.charAt(0);
    }
    const otherParticipant = conversation.participants.find(p => p.id !== 'current_user');
    return otherParticipant?.name.charAt(0) || 'U';
  };

  // Get online status
  const isOnline = conversation.participants.some(p => p.isOnline && p.id !== 'current_user');

  // Get typing indicator text
  const getTypingText = () => {
    if (typingUsers.length === 0) return null;
    if (typingUsers.length === 1) {
      return `${typingUsers[0].userName} در حال تایپ است...`;
    }
    return `${typingUsers.length} نفر در حال تایپ هستند...`;
  };

  return (
    <div className={cn(
      'flex items-center justify-between p-4 border-b bg-background',
      className
    )}>
      {/* Left Side - Back Button & User Info */}
      <div className="flex items-center gap-3">
        {/* Back Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="md:hidden h-8 w-8 p-0"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>

        {/* Avatar */}
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarImage src={getConversationAvatar()} />
            <AvatarFallback>
              {getConversationInitials()}
            </AvatarFallback>
          </Avatar>
          
          {/* Online Status */}
          {isOnline && (
            <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
          )}
        </div>

        {/* User Info */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h3 className="font-medium">{getConversationName()}</h3>
            {isOnline && (
              <Badge variant="secondary" className="text-xs">
                آنلاین
              </Badge>
            )}
          </div>
          
          {/* Typing Indicator */}
          {getTypingText() && (
            <p className="text-sm text-muted-foreground animate-pulse">
              {getTypingText()}
            </p>
          )}
        </div>
      </div>

      {/* Right Side - Actions */}
      <div className="flex items-center gap-2">
        {/* Call Buttons */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => console.log('Voice call')}
        >
          <Phone className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => console.log('Video call')}
        >
          <Video className="h-4 w-4" />
        </Button>

        {/* More Options */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowOptions(!showOptions)}
            className="h-8 w-8 p-0"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>

          {/* Options Menu */}
          {showOptions && (
            <div className="absolute left-0 top-full mt-1 w-48 bg-background border rounded-lg shadow-lg z-50">
              <div className="p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => {
                    console.log('View profile');
                    setShowOptions(false);
                  }}
                >
                  <Users className="h-4 w-4 mr-2" />
                  مشاهده پروفایل
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => {
                    console.log('Conversation info');
                    setShowOptions(false);
                  }}
                >
                  <Info className="h-4 w-4 mr-2" />
                  اطلاعات گفتگو
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click Outside to Close Options */}
      {showOptions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowOptions(false)}
        />
      )}
    </div>
  );
}