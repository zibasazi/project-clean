'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  Paperclip, 
  Mic, 
  MicOff, 
  Smile, 
  Image, 
  Video, 
  File, 
  MapPin, 
  User, 
  X, 
  Play, 
  Pause, 
  Square,
  Upload,
  AlertCircle,
  CheckCircle,
  Clock,
  Camera,
  Music,
  FileText,
  Download,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { useChat } from '@/contexts/ChatContextNew';
import { FileUploadComponent } from './file-upload';
import { VoiceRecordingComponent } from './voice-recording';
import { fileUploadService, FileUploadResult } from '@/lib/chat/file-upload-service';
import { voiceRecordingService } from '@/lib/chat/voice-recording-service';
import { FileUpload as FileUploadModel } from '@/lib/chat/models';

interface MessageInputProps {
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  onSendMessage?: (content: string, type: string, metadata?: any) => void;
  onTyping?: (isTyping: boolean) => void;
  onFileUpload?: (file: File) => void;
  onVoiceRecord?: (audio: Blob) => void;
  onEmojiSelect?: (emoji: string) => void;
  onLocationShare?: () => void;
  onContactShare?: () => void;
}

interface FileUploadState {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  url?: string;
  thumbnailUrl?: string;
  error?: string;
}

interface VoiceRecording {
  isRecording: boolean;
  duration: number;
  audioBlob?: Blob;
  audioUrl?: string;
}

const EMOJI_CATEGORIES = [
  { name: 'Smileys', emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳'] },
  { name: 'Hearts', emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'] },
  { name: 'Gestures', emojis: ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤝', '👏', '🙌', '👐', '🤲', '🤜', '🤛', '✊', '👊', '👎', '👌'] },
  { name: 'Objects', emojis: ['📱', '💻', '🖥️', '⌨️', '🖨️', '🖱️', '💾', '💿', '📀', '📷', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳'] },
];

export const MessageInputNew: React.FC<MessageInputProps> = ({
  className,
  placeholder = 'پیام خود را بنویسید...',
  disabled = false,
  maxLength = 1000,
  onSendMessage,
  onTyping,
  onFileUpload,
  onVoiceRecord,
  onEmojiSelect,
  onLocationShare,
  onContactShare,
}) => {
  const { state, sendMessage, sendTypingIndicator } = useChat();
  
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [fileUploads, setFileUploads] = useState<FileUploadState[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<FileUploadModel[]>([]);
  const [voiceRecording, setVoiceRecording] = useState<VoiceRecording>({
    isRecording: false,
    duration: 0,
  });
  const [isTyping, setIsTyping] = useState(false);
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; senderName: string } | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle message input
  const handleMessageChange = useCallback((value: string) => {
    if (value.length > maxLength) return;
    
    setMessage(value);
    
    // Send typing indicator
    if (value.trim() && !isTyping) {
      setIsTyping(true);
      sendTypingIndicator(true);
      onTyping?.(true);
    } else if (!value.trim() && isTyping) {
      setIsTyping(false);
      sendTypingIndicator(false);
      onTyping?.(false);
    }

    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    if (value.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        sendTypingIndicator(false);
        onTyping?.(false);
      }, 3000);
    }
  }, [maxLength, isTyping, sendTypingIndicator, onTyping]);

  // Handle file upload
  const handleFilesUploaded = useCallback((files: FileUploadModel[]) => {
    setUploadedFiles(prev => [...prev, ...files]);
  }, []);

  const handleRemoveFile = useCallback((fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  // Handle voice recording
  const handleVoiceRecordingComplete = useCallback((result: any) => {
    if (result.success && result.audioBlob) {
      setVoiceRecording(prev => ({
        ...prev,
        audioBlob: result.audioBlob,
        audioUrl: result.audioUrl,
        duration: result.duration,
      }));
      setShowVoiceRecorder(false);
    }
  }, []);

  const handleVoiceRecordingCancel = useCallback(() => {
    setVoiceRecording({ isRecording: false, duration: 0 });
    setShowVoiceRecorder(false);
  }, []);

  // Handle send message
  const handleSendMessage = useCallback(() => {
    if (!message.trim() && uploadedFiles.length === 0 && !voiceRecording.audioBlob) return;

    // Send text message
    if (message.trim()) {
      sendMessage(message.trim(), 'text', replyTo ? { replyTo: replyTo.id } : undefined);
      setMessage('');
    }

    // Send file messages
    uploadedFiles.forEach(file => {
      const messageType = fileUploadService.getMessageTypeFromFile({
        name: file.name,
        type: file.type,
        size: file.size,
      } as File);
      
      sendMessage(file.name, messageType, {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        fileUrl: file.url,
        thumbnailUrl: file.thumbnail,
        metadata: file.metadata,
      });
    });

    // Send voice message
    if (voiceRecording.audioBlob) {
      const audioUrl = URL.createObjectURL(voiceRecording.audioBlob);
      sendMessage('پیام صوتی', 'audio', {
        fileName: `voice_${Date.now()}.webm`,
        fileSize: voiceRecording.audioBlob.size,
        mimeType: 'audio/webm',
        fileUrl: audioUrl,
        duration: voiceRecording.duration,
      });
    }

    // Clear state
    setFileUploads([]);
    setUploadedFiles([]);
    setVoiceRecording({ isRecording: false, duration: 0 });
    setReplyTo(null);
    setIsTyping(false);
    sendTypingIndicator(false);
    onTyping?.(false);

    // Focus back to input
    textareaRef.current?.focus();
  }, [message, uploadedFiles, voiceRecording, replyTo, sendMessage, sendTypingIndicator, onTyping]);

  // Handle key press
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);



  // Handle emoji selection
  const handleEmojiSelect = useCallback((emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    onEmojiSelect?.(emoji);
    textareaRef.current?.focus();
  }, [onEmojiSelect]);


  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className={cn('border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900', className)}>
      {/* Reply preview */}
      {replyTo && (
        <div className="p-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-1 h-8 bg-blue-500 rounded-full" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  پاسخ به {replyTo.senderName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                  {replyTo.content}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setReplyTo(null)}
              className="h-6 w-6 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* File upload component */}
      {showFilePicker && (
        <div className="p-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <FileUploadComponent
            onFilesUploaded={handleFilesUploaded}
            onRemoveFile={handleRemoveFile}
            uploadedFiles={uploadedFiles}
            maxFiles={10}
          />
        </div>
      )}

      {/* Voice recording component */}
      {showVoiceRecorder && (
        <div className="p-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <VoiceRecordingComponent
            onRecordingComplete={handleVoiceRecordingComplete}
            onRecordingCancel={handleVoiceRecordingCancel}
            maxDuration={300}
          />
        </div>
      )}

      {/* Voice recording preview */}
      {voiceRecording.audioBlob && !showVoiceRecorder && (
        <div className="p-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Music className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  پیام صوتی
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDuration(voiceRecording.duration)}
                </p>
              </div>
            </div>
            <audio
              src={voiceRecording.audioUrl}
              controls
              className="flex-1 max-w-xs"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setVoiceRecording(prev => ({ ...prev, audioBlob: undefined, audioUrl: undefined }))}
              className="h-6 w-6 p-0 text-red-500"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Main input area */}
      <div className="p-3">
        <div className="flex items-end space-x-2">
          {/* File picker button */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowFilePicker(!showFilePicker)}
            disabled={disabled}
            className={cn(
              "h-8 w-8 p-0",
              showFilePicker && "bg-primary text-primary-foreground"
            )}
          >
            <Paperclip className="w-4 h-4" />
          </Button>

          {/* Voice recording button */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
            disabled={disabled}
            className={cn(
              "h-8 w-8 p-0",
              showVoiceRecorder && "bg-primary text-primary-foreground"
            )}
          >
            <Mic className="w-4 h-4" />
          </Button>

          {/* Emoji picker button */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            disabled={disabled}
            className="h-8 w-8 p-0"
          >
            <Smile className="w-4 h-4" />
          </Button>

          {/* Message input */}
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => handleMessageChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled}
              className="min-h-[40px] max-h-32 resize-none pr-12"
              rows={1}
            />
            
            {/* Character count */}
            {message.length > maxLength * 0.8 && (
              <div className="absolute bottom-1 left-1">
                <Badge 
                  variant={message.length > maxLength * 0.9 ? "destructive" : "secondary"}
                  className="text-xs"
                >
                  {message.length}/{maxLength}
                </Badge>
              </div>
            )}
          </div>

          {/* Send button */}
          <Button
            size="sm"
            onClick={handleSendMessage}
            disabled={disabled || (!message.trim() && uploadedFiles.length === 0 && !voiceRecording.audioBlob)}
            className="h-8 w-8 p-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {/* Emoji picker */}
        {showEmojiPicker && (
          <div className="absolute bottom-full left-0 mb-2 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-xs">
            <div className="space-y-2">
              {EMOJI_CATEGORIES.map(category => (
                <div key={category.name}>
                  <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    {category.name}
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {category.emojis.map(emoji => (
                      <Button
                        key={emoji}
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEmojiSelect(emoji)}
                        className="h-8 w-8 p-0 text-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {emoji}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default MessageInputNew;
