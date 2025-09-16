import { FileUpload, MessageType } from './models';

export interface FileUploadOptions {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  compression?: {
    enabled: boolean;
    quality?: number; // 0-1 for images
    maxWidth?: number;
    maxHeight?: number;
  };
  onProgress?: (progress: number) => void;
  onError?: (error: string) => void;
}

export interface FileUploadResult {
  success: boolean;
  file?: FileUpload;
  error?: string;
  preview?: string;
}

export class FileUploadService {
  private static instance: FileUploadService;
  private readonly defaultOptions: Required<FileUploadOptions> = {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    compression: {
      enabled: true,
      quality: 0.8,
      maxWidth: 1920,
      maxHeight: 1080,
    },
    onProgress: () => {},
    onError: () => {},
  };

  static getInstance(): FileUploadService {
    if (!FileUploadService.instance) {
      FileUploadService.instance = new FileUploadService();
    }
    return FileUploadService.instance;
  }

  async uploadFile(
    file: File,
    options: FileUploadOptions = {}
  ): Promise<FileUploadResult> {
    const opts = { ...this.defaultOptions, ...options };

    try {
      // Validate file size
      if (file.size > opts.maxSize) {
        const error = `فایل خیلی بزرگ است. حداکثر اندازه: ${this.formatFileSize(opts.maxSize)}`;
        opts.onError?.(error);
        return { success: false, error };
      }

      // Validate file type
      if (!opts.allowedTypes.includes(file.type)) {
        const error = 'نوع فایل پشتیبانی نمی‌شود';
        opts.onError?.(error);
        return { success: false, error };
      }

      // Process file based on type
      let processedFile: File;
      let preview: string | undefined;

      if (file.type.startsWith('image/') && opts.compression.enabled) {
        const result = await this.compressImage(file, opts.compression);
        processedFile = result.file;
        preview = result.preview;
      } else {
        processedFile = file;
        if (file.type.startsWith('image/')) {
          preview = await this.createImagePreview(file);
        }
      }

      // Create file upload object
      const fileUpload: FileUpload = {
        id: this.generateId(),
        name: file.name,
        size: processedFile.size,
        type: file.type,
        url: await this.uploadToServer(processedFile, opts.onProgress),
        thumbnail: preview,
        uploadedAt: Date.now(),
        metadata: {
          originalSize: file.size,
          compressed: file.size !== processedFile.size,
          dimensions: await this.getImageDimensions(processedFile),
        },
      };

      return {
        success: true,
        file: fileUpload,
        preview,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در آپلود فایل';
      opts.onError?.(errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  async uploadMultipleFiles(
    files: FileList,
    options: FileUploadOptions = {}
  ): Promise<FileUploadResult[]> {
    const results: FileUploadResult[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const result = await this.uploadFile(files[i], options);
      results.push(result);
    }

    return results;
  }

  getMessageTypeFromFile(file: File): MessageType {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type === 'application/pdf') return 'document';
    return 'file';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 بایت';
    
    const k = 1024;
    const sizes = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  private async compressImage(
    file: File,
    compression: Required<FileUploadOptions>['compression']
  ): Promise<{ file: File; preview: string }> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        const maxWidth = compression.maxWidth;
        const maxHeight = compression.maxHeight;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              
              const preview = canvas.toDataURL('image/jpeg', compression.quality);
              resolve({ file: compressedFile, preview });
            } else {
              reject(new Error('خطا در فشرده‌سازی تصویر'));
            }
          },
          file.type,
          compression.quality
        );
      };

      img.onerror = () => reject(new Error('خطا در بارگذاری تصویر'));
      img.src = URL.createObjectURL(file);
    });
  }

  private async createImagePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Create thumbnail
        const maxSize = 200;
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
        
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      
      img.onerror = () => reject(new Error('خطا در ایجاد پیش‌نمایش'));
      img.src = URL.createObjectURL(file);
    });
  }

  private async getImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
    if (!file.type.startsWith('image/')) return null;
    
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => resolve(null);
      img.src = URL.createObjectURL(file);
    });
  }

  private async uploadToServer(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    // Simulate file upload to server
    // In a real app, this would make an actual API call
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          // Simulate server response with a mock URL
          resolve(`https://api.example.com/files/${this.generateId()}`);
        }
        onProgress?.(progress);
      }, 100);
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

export const fileUploadService = FileUploadService.getInstance();
