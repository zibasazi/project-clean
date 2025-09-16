// File Upload Dialog Component
// This component handles file uploads with progress tracking

'use client';

import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  Upload, 
  X, 
  File, 
  Image, 
  Video, 
  Music,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import type { FileUpload } from '@/lib/chat/types';

interface FileUploadDialogProps {
  onClose: () => void;
  onFilesSelected: (files: FileList | null) => void;
  className?: string;
}

export function FileUploadDialog({ onClose, onFilesSelected, className }: FileUploadDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploads, setUploads] = useState<FileUpload[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const fileArray = Array.from(files);
    const newUploads: FileUpload[] = [];

    fileArray.forEach((file) => {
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
    });

    setUploads(prev => [...prev, ...newUploads]);
    onFilesSelected(files);
  };

  const removeUpload = (uploadId: string) => {
    setUploads(prev => prev.filter(u => u.id !== uploadId));
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="h-4 w-4" />;
    if (mimeType.startsWith('video/')) return <Video className="h-4 w-4" />;
    if (mimeType.startsWith('audio/')) return <Music className="h-4 w-4" />;
    return <File className="h-4 w-4" />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>آپلود فایل</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Drop zone */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground mb-2">
              فایل‌ها را اینجا بکشید یا کلیک کنید
            </p>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              انتخاب فایل
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileInput}
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
            />
          </div>

          {/* Upload list */}
          {uploads.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">فایل‌های انتخاب شده</h4>
              {uploads.map((upload) => (
                <div key={upload.id} className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                  <div className="flex-shrink-0">
                    {getFileIcon(upload.metadata?.mimeType || '')}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {upload.metadata?.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(upload.metadata?.fileSize || 0)}
                    </p>
                    
                    {upload.status === 'uploading' && (
                      <div className="mt-2">
                        <Progress value={upload.progress} className="h-1" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {upload.progress}% آپلود شده
                        </p>
                      </div>
                    )}
                    
                    {upload.status === 'completed' && (
                      <div className="flex items-center space-x-1 mt-1">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-green-600">آپلود شد</span>
                      </div>
                    )}
                    
                    {upload.status === 'error' && (
                      <div className="flex items-center space-x-1 mt-1">
                        <AlertCircle className="h-3 w-3 text-red-500" />
                        <span className="text-xs text-red-600">خطا در آپلود</span>
                      </div>
                    )}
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

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              لغو
            </Button>
            <Button 
              onClick={onClose}
              disabled={uploads.length === 0}
            >
              تایید
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}