'use client';

import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Upload,
  X,
  Image as ImageIcon,
  Video,
  Music,
  File,
  FileText,
  Download,
  Trash2,
  Eye,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { fileUploadService, FileUploadResult } from '@/lib/chat/file-upload-service';
import { FileUpload } from '@/lib/chat/models';

interface FileUploadProps {
  onFilesUploaded: (files: FileUpload[]) => void;
  onRemoveFile: (fileId: string) => void;
  uploadedFiles: FileUpload[];
  maxFiles?: number;
  className?: string;
}

export const FileUploadComponent: React.FC<FileUploadProps> = ({
  onFilesUploaded,
  onRemoveFile,
  uploadedFiles,
  maxFiles = 10,
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length === 0) return;

      await handleFileUpload(files);
    },
    [uploadedFiles, maxFiles]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      await handleFileUpload(files);
    },
    [uploadedFiles, maxFiles]
  );

  const handleFileUpload = async (files: File[]) => {
    if (uploadedFiles.length + files.length > maxFiles) {
      setUploadError(`حداکثر ${maxFiles} فایل قابل آپلود است`);
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    try {
      const results = await fileUploadService.uploadMultipleFiles(files, {
        onProgress: (progress) => {
          setUploadProgress(progress);
        },
        onError: (error) => {
          setUploadError(error);
        },
      });

      const successfulUploads = results
        .filter((result) => result.success && result.file)
        .map((result) => result.file!);

      if (successfulUploads.length > 0) {
        onFilesUploaded(successfulUploads);
      }

      const failedUploads = results.filter((result) => !result.success);
      if (failedUploads.length > 0) {
        setUploadError(`${failedUploads.length} فایل آپلود نشد`);
      }
    } catch (error) {
      setUploadError('خطا در آپلود فایل‌ها');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = (file: FileUpload) => {
    if (file.type.startsWith('image/')) return ImageIcon;
    if (file.type.startsWith('video/')) return Video;
    if (file.type.startsWith('audio/')) return Music;
    if (file.type === 'application/pdf') return FileText;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    return fileUploadService.formatFileSize(bytes);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Upload Area */}
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50',
          uploading && 'pointer-events-none opacity-50'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        />

        <div className="flex flex-col items-center gap-4">
          <div className="rounded-full bg-muted p-3">
            <Upload className="h-6 w-6 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">
              فایل‌ها را اینجا بکشید یا کلیک کنید
            </p>
            <p className="text-xs text-muted-foreground">
              تصاویر، ویدیو، صدا، PDF و اسناد
            </p>
            <p className="text-xs text-muted-foreground">
              حداکثر {maxFiles} فایل، هر فایل تا 10 مگابایت
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            انتخاب فایل
          </Button>
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>در حال آپلود...</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

        {/* Upload Error */}
        {uploadError && (
          <div className="mt-4 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">فایل‌های آپلود شده</h4>
            <Badge variant="secondary">
              {uploadedFiles.length}/{maxFiles}
            </Badge>
          </div>

          <div className="space-y-2">
            {uploadedFiles.map((file) => {
              const Icon = getFileIcon(file);
              return (
                <div
                  key={file.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <div className="flex-shrink-0">
                    {file.thumbnail ? (
                      <img
                        src={file.thumbnail}
                        alt={file.name}
                        className="h-10 w-10 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-muted">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(file.url, '_blank')}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveFile(file.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
