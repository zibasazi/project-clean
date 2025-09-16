// Chat Input Component
// This component handles message input and sending

'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Send, 
  Paperclip, 
  Smile, 
  Mic, 
  Image, 
  Video, 
  File,
  X
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileUploadDialog } from './file-upload-dialog';
import { EmojiPicker } from './emoji-picker';
import type { FileUpload } from '@/lib/chat/types';

interface ChatInputProps {
  conversationId: string;
  onSendMessage?: (content: string, type: string, metadata?: any) => void;
  className?: string;
}

export function ChatInput({ conversationId, onSendMessage, className }: ChatInputProps) {
  const { sendMessage, sendTypingIndicator, uploadFile } = useChatContext();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [uploads, setUploads] = useState<FileUpload[]>([]);
  const [replyTo, setReplyTo] = useState<any>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  // Handle typing indicator
  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      sendTypingIndicator(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTypingIndicator(false);
    }, 3000);
  }, [isTyping, sendTypingIndicator]);

  // Handle message input
  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    handleTyping();
  };

  // Handle send message
  const handleSendMessage = async () => {
    if (!message.trim() && uploads.length === 0) return;

    try {
      if (uploads.length > 0) {
        // Send file messages
        for (const upload of uploads) {
          if (upload.status === 'completed' && upload.url) {
            await sendMessage(
              upload.metadata?.fileName || 'File',
              upload.metadata?.mimeType?.startsWith('image/') ? 'image' :
              upload.metadata?.mimeType?.startsWith('video/') ? 'video' :
              upload.metadata?.mimeType?.startsWith('audio/') ? 'audio' : 'file',
              {
                fileName: upload.metadata?.fileName,
                fileSize: upload.metadata?.fileSize,
                mimeType: upload.metadata?.mimeType,
                fileUrl: upload.url,
                thumbnailUrl: upload.thumbnailUrl,
              }
            );
          }
        }
        setUploads([]);
      }

      if (message.trim()) {
        // Send text message
        await sendMessage(message, 'text', {
          replyTo: replyTo?.id,
          replyToMessage: replyTo ? {
            id: replyTo.id,
            content: replyTo.content,
            senderName: replyTo.senderName,
            type: replyTo.type,
          } : undefined,
        });
      }

      setMessage('');
      setReplyTo(null);
      setIsTyping(false);
      sendTypingIndicator(false);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle file selection
  const handleFileSelect = async (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const newUploads: FileUpload[] = [];

    for (const file of fileArray) {
      const upload: FileUpload = {
        id: `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        file,
        progress: 0,
        status: 'pending',
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      };

      newUploads.push(upload);
    }

    setUploads(prev => [...prev, ...newUploads]);

    // Upload files
    for (const upload of newUploads) {
      try {
        upload.status = 'uploading';
        const result = await uploadFile(upload.file);
        if (result) {
          setUploads(prev => prev.map(u => 
            u.id === upload.id ? { ...u, ...result } : u
          ));
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        setUploads(prev => prev.map(u => 
          u.id === upload.id ? { ...u, status: 'error', error: 'Upload failed' } : u
        ));
      }
    }
  };

  // Handle emoji selection
  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    textareaRef.current?.focus();
  };

  // Remove upload
  const removeUpload = (uploadId: string) => {
    setUploads(prev => prev.filter(u => u.id !== uploadId));
  };

  // Clear reply
  const clearReply = () => {
    setReplyTo(null);
  };

  return (
    <div className={`border-t bg-background p-4 ${className}`}>
      {/* Reply to message */}
      {replyTo && (
        <div className="mb-3 p-3 bg-muted rounded-lg flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">
              در پاسخ به {replyTo.senderName}
            </p>
            <p className="text-sm truncate">{replyTo.content}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearReply}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* File uploads */}
      {uploads.length > 0 && (
        <div className="mb-3 space-y-2">
          {uploads.map((upload) => (
            <div key={upload.id} className="flex items-center space-x-2 p-2 bg-muted rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {upload.metadata?.fileName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {upload.status === 'uploading' && `${upload.progress}%`}
                  {upload.status === 'completed' && 'آماده ارسال'}
                  {upload.status === 'error' && 'خطا در آپلود'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeUpload(upload.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="flex items-end space-x-2">
        {/* File upload button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <Paperclip className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <File className="h-4 w-4 mr-2" />
              فایل
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <Image className="h-4 w-4 mr-2" />
              تصویر
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <Video className="h-4 w-4 mr-2" />
              ویدیو
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files)}
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        />

        {/* Message input */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={handleMessageChange}
            onKeyPress={handleKeyPress}
            placeholder="پیام خود را بنویسید..."
            className="min-h-[40px] max-h-32 resize-none pr-10"
            rows={1}
          />
          
          {/* Emoji picker */}
          {showEmojiPicker && (
            <div className="absolute bottom-full right-0 mb-2">
              <EmojiPicker onEmojiSelect={handleEmojiSelect} />
            </div>
          )}
        </div>

        {/* Emoji button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        >
          <Smile className="h-4 w-4" />
        </Button>

        {/* Voice message button */}
        <Button variant="ghost" size="sm">
          <Mic className="h-4 w-4" />
        </Button>

        {/* Send button */}
        <Button
          onClick={handleSendMessage}
          disabled={!message.trim() && uploads.length === 0}
          size="sm"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {/* File upload dialog */}
      {showFileUpload && (
        <FileUploadDialog
          onClose={() => setShowFileUpload(false)}
          onFilesSelected={handleFileSelect}
        />
      )}
    </div>
  );
}