// File Upload and Storage System for Chat
// This service handles file uploads, storage, and management

import { ref, uploadBytes, getDownloadURL, deleteObject, getMetadata } from 'firebase/storage';
import { storage } from '@/lib/firebase/client';
import type { FileUpload, MessageType } from './types';

export class ChatStorageService {
  private storage = storage;
  private maxFileSize = 50 * 1024 * 1024; // 50MB
  private maxImageSize = 10 * 1024 * 1024; // 10MB
  private maxVideoSize = 100 * 1024 * 1024; // 100MB
  private maxAudioSize = 20 * 1024 * 1024; // 20MB

  // Allowed file types
  private allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  private allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
  private allowedAudioTypes = ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg'];
  private allowedDocumentTypes = [
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  // Upload file to Firebase Storage
  async uploadFile(
    file: File, 
    conversationId: string, 
    messageId: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUpload> {
    try {
      // Validate file
      const validation = this.validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const fileId = this.generateFileId(file, messageId);
      const filePath = `chat/${conversationId}/${messageId}/${fileId}`;
      const storageRef = ref(this.storage, filePath);

      // Create file upload object
      const fileUpload: FileUpload = {
        id: fileId,
        file,
        progress: 0,
        status: 'uploading',
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      };

      // Upload file
      const uploadTask = uploadBytes(storageRef, file);
      
      // Simulate progress (Firebase doesn't provide progress callbacks for uploadBytes)
      const progressInterval = setInterval(() => {
        if (fileUpload.progress < 90) {
          fileUpload.progress += Math.random() * 10;
          onProgress?.(fileUpload.progress);
        }
      }, 100);

      await uploadTask;
      clearInterval(progressInterval);
      fileUpload.progress = 100;

      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      fileUpload.url = downloadURL;
      fileUpload.status = 'completed';

      // Generate thumbnail for images
      if (this.isImageFile(file)) {
        try {
          const thumbnailURL = await this.generateThumbnail(file, fileId, conversationId, messageId);
          fileUpload.thumbnailUrl = thumbnailURL;
        } catch (error) {
          console.warn('Failed to generate thumbnail:', error);
        }
      }

      return fileUpload;
    } catch (error) {
      const fileUpload: FileUpload = {
        id: this.generateFileId(file, messageId),
        file,
        progress: 0,
        status: 'error',
        error: error instanceof Error ? error.message : 'Upload failed',
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      };
      throw fileUpload;
    }
  }

  // Generate thumbnail for images
  private async generateThumbnail(
    file: File, 
    fileId: string, 
    conversationId: string, 
    messageId: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = async () => {
        try {
          // Calculate thumbnail dimensions
          const maxSize = 300;
          let { width, height } = img;
          
          if (width > height) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else {
            width = (width * maxSize) / height;
            height = maxSize;
          }

          canvas.width = width;
          canvas.height = height;

          // Draw thumbnail
          ctx?.drawImage(img, 0, 0, width, height);

          // Convert to blob
          canvas.toBlob(async (blob) => {
            if (!blob) {
              reject(new Error('Failed to create thumbnail blob'));
              return;
            }

            try {
              const thumbnailPath = `chat/${conversationId}/${messageId}/thumbnails/${fileId}`;
              const thumbnailRef = ref(this.storage, thumbnailPath);
              await uploadBytes(thumbnailRef, blob);
              const thumbnailURL = await getDownloadURL(thumbnailRef);
              resolve(thumbnailURL);
            } catch (error) {
              reject(error);
            }
          }, 'image/jpeg', 0.8);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Delete file from storage
  async deleteFile(filePath: string): Promise<void> {
    try {
      const fileRef = ref(this.storage, filePath);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  // Get file metadata
  async getFileMetadata(filePath: string): Promise<any> {
    try {
      const fileRef = ref(this.storage, filePath);
      const metadata = await getMetadata(fileRef);
      return metadata;
    } catch (error) {
      console.error('Error getting file metadata:', error);
      throw error;
    }
  }

  // Validate file before upload
  private validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size
    const maxSize = this.getMaxFileSize(file.type);
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${this.formatFileSize(maxSize)}`,
      };
    }

    // Check file type
    if (!this.isAllowedFileType(file.type)) {
      return {
        valid: false,
        error: 'File type not allowed',
      };
    }

    return { valid: true };
  }

  // Get maximum file size based on type
  private getMaxFileSize(mimeType: string): number {
    if (this.isImageFile(mimeType)) return this.maxImageSize;
    if (this.isVideoFile(mimeType)) return this.maxVideoSize;
    if (this.isAudioFile(mimeType)) return this.maxAudioSize;
    return this.maxFileSize;
  }

  // Check if file type is allowed
  private isAllowedFileType(mimeType: string): boolean {
    return [
      ...this.allowedImageTypes,
      ...this.allowedVideoTypes,
      ...this.allowedAudioTypes,
      ...this.allowedDocumentTypes,
    ].includes(mimeType);
  }

  // Check if file is an image
  private isImageFile(mimeType: string): boolean {
    return this.allowedImageTypes.includes(mimeType);
  }

  // Check if file is a video
  private isVideoFile(mimeType: string): boolean {
    return this.allowedVideoTypes.includes(mimeType);
  }

  // Check if file is audio
  private isAudioFile(mimeType: string): boolean {
    return this.allowedAudioTypes.includes(mimeType);
  }

  // Generate unique file ID
  private generateFileId(file: File, messageId: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const extension = file.name.split('.').pop() || '';
    return `${messageId}_${timestamp}_${random}.${extension}`;
  }

  // Format file size for display
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Get message type from file
  getMessageTypeFromFile(file: File): MessageType {
    if (this.isImageFile(file.type)) return 'image';
    if (this.isVideoFile(file.type)) return 'video';
    if (this.isAudioFile(file.type)) return 'audio';
    return 'file';
  }

  // Compress image file
  async compressImage(file: File, quality: number = 0.8): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        try {
          // Calculate new dimensions (max 1920px)
          const maxWidth = 1920;
          const maxHeight = 1920;
          let { width, height } = img;

          if (width > maxWidth || height > maxHeight) {
            if (width > height) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            } else {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          // Draw and compress
          ctx?.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Failed to compress image'));
              }
            },
            'image/jpeg',
            quality
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Get file preview URL
  getFilePreviewURL(file: File): string {
    return URL.createObjectURL(file);
  }

  // Revoke file preview URL
  revokeFilePreviewURL(url: string): void {
    URL.revokeObjectURL(url);
  }
}

// Export singleton instance
export const chatStorage = new ChatStorageService();
