'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedInput } from '@/components/ui/advanced-input';
import { AdvancedButton } from '@/components/ui/advanced-button';
// import { FilePreview } from './file-preview';
// import { VoiceRecorder } from './voice-recorder';
// import { EmojiPicker } from './emoji-picker';
import { fileUploadService, FileUploadResult } from '@/lib/services/file-upload';
import { VoiceRecordingResult } from '@/lib/services/voice-recording';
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
  Code,
  Quote,
  Link
} from 'lucide-react';

interface EnhancedMessageInputProps {
  onSendMessage?: (content: string, type: 'text' | 'image' | 'file' | 'voice' | 'video', files?: FileUploadResult[], voice?: VoiceRecordingResult) => void;
  onTyping?: (isTyping: boolean) => void;
  onFileUpload?: (files: FileUploadResult[]) => void;
  onVoiceRecord?: (recording: VoiceRecordingResult) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

export function EnhancedMessageInput({
  onSendMessage,
  onTyping,
  onFileUpload,
  onVoiceRecord,
  placeholder = "پیام خود را بنویسید...",
  disabled = false,
  maxLength = 1000,
  className
}: EnhancedMessageInputProps) {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFormatting, setShowFormatting] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<FileUploadResult[]>([]);
  const [voiceRecording, setVoiceRecording] = useState<VoiceRecordingResult | null>(null);
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; senderName: string } | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const quickReplies = [
    'سلام',
    'ممنون',
    'باشه',
    'خداحافظ',
    'بله',
    'خیر'
  ];

  const handleMessageChange = (value: string) => {
    setMessage(value);
    
    // Typing indicator
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      onTyping?.(true);
    }

    // Clear typing indicator after 2 seconds of inactivity
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTyping?.(false);
    }, 2000);
  };

  const handleSendMessage = () => {
    if (!message.trim() && uploadedFiles.length === 0 && !voiceRecording) return;

    const messageType = voiceRecording ? 'voice' : 
                       uploadedFiles.length > 0 ? 
                         (uploadedFiles[0].type.startsWith('image/') ? 'image' : 
                          uploadedFiles[0].type.startsWith('video/') ? 'video' : 'file') : 
                       'text';

    onSendMessage?.(message, messageType, uploadedFiles, voiceRecording);

    // Reset state
    setMessage('');
    setUploadedFiles([]);
    setVoiceRecording(null);
    setReplyTo(null);
    setIsTyping(false);
    onTyping?.(false);
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    try {
      const uploadPromises = Array.from(files).map(file => 
        fileUploadService.uploadFile(file, {
          maxSize: 10 * 1024 * 1024, // 10MB
          allowedTypes: ['image/*', 'video/*', 'audio/*', 'application/pdf'],
          compress: true,
          quality: 0.8
        })
      );

      const results = await Promise.all(uploadPromises);
      setUploadedFiles(prev => [...prev, ...results]);
      onFileUpload?.(results);
    } catch (error) {
      console.error('File upload error:', error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleVoiceRecordingComplete = (recording: VoiceRecordingResult) => {
    setVoiceRecording(recording);
    onVoiceRecord?.(recording);
  };

  const handleVoiceSend = (recording: VoiceRecordingResult) => {
    onSendMessage?.('', 'voice', [], recording);
    setVoiceRecording(null);
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => {
      const updated = prev.filter(file => file.id !== fileId);
      fileUploadService.removeUpload(fileId);
      return updated;
    });
  };

  const handleQuickReply = (reply: string) => {
    setMessage(reply);
    inputRef.current?.focus();
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
    inputRef.current?.focus();
  };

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

    // Focus and set cursor position
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start + formattedText.length, start + formattedText.length);
    }, 0);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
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

      {/* Voice Recorder - Temporarily disabled */}
      {showVoiceRecorder && (
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="text-center text-gray-500 dark:text-gray-400">
            ضبط صدا در حال توسعه است
          </div>
        </div>
      )}

      {/* File Previews - Temporarily disabled */}
      {uploadedFiles.length > 0 && (
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="text-center text-gray-500 dark:text-gray-400">
            پیش‌نمایش فایل در حال توسعه است
          </div>
        </div>
      )}

      {/* Voice Recording Preview - Temporarily disabled */}
      {voiceRecording && (
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="text-center text-gray-500 dark:text-gray-400">
            پیش‌نمایش ضبط صدا در حال توسعه است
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
              onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="ضبط صدا"
              aria-label="ضبط صدا"
            >
              <Mic className="w-4 h-4 text-gray-600 dark:text-gray-400" />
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
              onChange={(e) => handleMessageChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled}
              maxLength={maxLength}
              messageInput
              onSend={handleSendMessage}
              className="w-full"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() && uploadedFiles.length === 0 && !voiceRecording || disabled}
              className={cn(
                'p-2 rounded-full transition-colors',
                (message.trim() || uploadedFiles.length > 0 || voiceRecording) && !disabled
                  ? 'bg-primary-500 hover:bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
              )}
              title="ارسال پیام"
              aria-label="ارسال پیام"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Emoji Picker - Temporarily disabled */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 mb-2 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="text-center text-gray-500 dark:text-gray-400">
            انتخاب ایموجی در حال توسعه است
          </div>
          <button
            onClick={() => setShowEmojiPicker(false)}
            className="mt-2 px-3 py-1 bg-primary-500 text-white rounded text-sm"
          >
            بستن
          </button>
        </div>
      )}
    </div>
  );
}
