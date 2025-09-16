'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedInput } from '@/components/ui/advanced-input';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Smile, 
  Image, 
  File, 
  Video, 
  Plus,
  X,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  AtSign,
  Hash
} from 'lucide-react';

export interface MessageInputProps {
  onSendMessage: (content: string, type?: 'text' | 'image' | 'file' | 'voice' | 'video') => void;
  onTyping?: (isTyping: boolean) => void;
  onFileUpload?: (file: File) => void;
  onVoiceRecord?: (start: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onTyping,
  onFileUpload,
  onVoiceRecord,
  placeholder = 'پیام خود را بنویسید...',
  disabled = false,
  maxLength = 1000,
  className,
}) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFormatting, setShowFormatting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; senderName: string } | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Emoji list
  const emojis = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
    '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
    '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬',
    '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗',
    '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯',
    '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐',
    '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈',
    '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾',
    '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿',
    '😾', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎',
    '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟',
    '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉',
    '👆', '🖕', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤝',
    '👏', '🙌', '👐', '🤲', '🤜', '🤛', '✊', '👊', '👎', '👍',
  ];

  // Quick replies
  const quickReplies = [
    'سلام', 'بله', 'خیر', 'متشکرم', 'خواهش می‌کنم', 'ببخشید',
    'حتماً', 'در اولین فرصت', 'بعداً', 'فوری', 'مهم', 'عجله دارم'
  ];

  // Handle typing
  const handleTyping = useCallback((value: string) => {
    setMessage(value);
    
    if (onTyping) {
      setIsTyping(true);
      onTyping(true);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        onTyping(false);
      }, 1000);
    }
  }, [onTyping]);

  // Handle send message
  const handleSend = useCallback(() => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
      setIsTyping(false);
      onTyping?.(false);
    }
  }, [message, disabled, onSendMessage, onTyping]);

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileUpload) {
      onFileUpload(file);
    }
  };

  // Handle voice recording
  const handleVoiceRecord = () => {
    if (onVoiceRecord) {
      const newRecordingState = !isRecording;
      setIsRecording(newRecordingState);
      onVoiceRecord(newRecordingState);
    }
  };

  // Handle emoji selection
  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  // Handle quick reply
  const handleQuickReply = (reply: string) => {
    setMessage(reply);
    inputRef.current?.focus();
  };

  // Formatting functions
  const applyFormatting = (format: string) => {
    const input = inputRef.current;
    if (!input) return;

    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const selectedText = message.substring(start, end);
    
    let formattedText = '';
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'underline':
        formattedText = `__${selectedText}__`;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        break;
      case 'quote':
        formattedText = `> ${selectedText}`;
        break;
      case 'link':
        formattedText = `[${selectedText}](url)`;
        break;
    }

    const newMessage = message.substring(0, start) + formattedText + message.substring(end);
    setMessage(newMessage);
    
    // Set cursor position
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start + formattedText.length, start + formattedText.length);
    }, 0);
  };

  return (
    <div className={cn('bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700', className)}>
      {/* Reply Context */}
      {replyTo && (
        <div className="p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                پاسخ به {replyTo.senderName}
              </p>
              <p className="text-sm text-gray-800 dark:text-gray-200 truncate">
                {replyTo.content}
              </p>
            </div>
            <button
              onClick={() => setReplyTo(null)}
              className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              aria-label="بستن پاسخ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Quick Replies */}
      <div className="p-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-1">
          {quickReplies.map((reply, index) => (
            <button
              key={index}
              onClick={() => handleQuickReply(reply)}
              className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>
      </div>

      {/* Formatting Toolbar */}
      {showFormatting && (
        <div className="p-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-1">
            <button
              onClick={() => applyFormatting('bold')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="پررنگ"
              aria-label="پررنگ"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              onClick={() => applyFormatting('italic')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="کج"
              aria-label="کج"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              onClick={() => applyFormatting('underline')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="زیرخط"
              aria-label="زیرخط"
            >
              <Underline className="w-4 h-4" />
            </button>
            <button
              onClick={() => applyFormatting('code')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="کد"
              aria-label="کد"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={() => applyFormatting('quote')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="نقل قول"
              aria-label="نقل قول"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              onClick={() => applyFormatting('link')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              title="لینک"
              aria-label="لینک"
            >
              <Link className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Input Area */}
      <div className="p-3">
        <div className="flex items-end gap-2">
          {/* Left Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowFormatting(!showFormatting)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="فرمت‌بندی"
              aria-label="فرمت‌بندی"
            >
              <Plus className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="پیوست فایل"
              aria-label="پیوست فایل"
            >
              <Paperclip className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
            
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="ایموجی"
              aria-label="ایموجی"
            >
              <Smile className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* Message Input */}
          <div className="flex-1">
            <AdvancedInput
              ref={inputRef}
              value={message}
              onChange={(e) => handleTyping(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled}
              maxLength={maxLength}
              messageInput
              onSend={handleSend}
              className="w-full"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleVoiceRecord}
              className={cn(
                'p-2 rounded-lg transition-colors',
                isRecording
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
              title="ضبط صدا"
            >
              <Mic className="w-5 h-5" />
            </button>
            
            <AdvancedButton
              onClick={handleSend}
              disabled={!message.trim() || disabled}
              size="icon"
              variant="chat"
              className="ml-2"
            >
              <Send className="w-5 h-5" />
            </AdvancedButton>
          </div>
        </div>

        {/* Character Count */}
        <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span>{message.length}/{maxLength}</span>
          {isTyping && <span>در حال تایپ...</span>}
        </div>
      </div>

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 max-h-48 overflow-y-auto">
          <div className="grid grid-cols-8 gap-2">
            {emojis.map((emoji, index) => (
              <button
                key={index}
                onClick={() => handleEmojiSelect(emoji)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileUpload}
        className="hidden"
        multiple
      />
    </div>
  );
};

export default MessageInput;