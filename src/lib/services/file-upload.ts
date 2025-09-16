'use client';

export interface FileUploadOptions {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  quality?: number; // for images
  compress?: boolean;
}

export interface FileUploadResult {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  thumbnailUrl?: string;
  status: 'uploading' | 'completed' | 'error';
  progress: number;
  error?: string;
}

export class FileUploadService {
  private static instance: FileUploadService;
  private uploads: Map<string, FileUploadResult> = new Map();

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
    const {
      maxSize = 10 * 1024 * 1024, // 10MB default
      allowedTypes = ['image/*', 'video/*', 'audio/*', 'application/pdf'],
      quality = 0.8,
      compress = true
    } = options;

    // Validate file
    if (file.size > maxSize) {
      throw new Error(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
    }

    if (!this.isFileTypeAllowed(file.type, allowedTypes)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }

    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const uploadResult: FileUploadResult = {
      id: fileId,
      name: file.name,
      size: file.size,
      type: file.type,
      url: '',
      status: 'uploading',
      progress: 0
    };

    this.uploads.set(fileId, uploadResult);

    try {
      // Process file based on type
      let processedFile = file;
      let thumbnailUrl: string | undefined;

      if (file.type.startsWith('image/') && compress) {
        processedFile = await this.compressImage(file, quality);
      }

      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        thumbnailUrl = await this.generateThumbnail(file);
      }

      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        uploadResult.progress = i;
        this.uploads.set(fileId, { ...uploadResult });
      }

      // Generate mock URL (in real app, this would be actual upload)
      const mockUrl = URL.createObjectURL(processedFile);
      
      uploadResult.url = mockUrl;
      uploadResult.thumbnailUrl = thumbnailUrl;
      uploadResult.status = 'completed';
      uploadResult.progress = 100;

      this.uploads.set(fileId, uploadResult);
      return uploadResult;

    } catch (error) {
      uploadResult.status = 'error';
      uploadResult.error = error instanceof Error ? error.message : 'Upload failed';
      this.uploads.set(fileId, uploadResult);
      throw error;
    }
  }

  private isFileTypeAllowed(fileType: string, allowedTypes: string[]): boolean {
    return allowedTypes.some(allowedType => {
      if (allowedType.endsWith('/*')) {
        return fileType.startsWith(allowedType.slice(0, -1));
      }
      return fileType === allowedType;
    });
  }

  private async compressImage(file: File, quality: number): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions (max 1920px width)
        const maxWidth = 1920;
        const maxHeight = 1080;
        let { width, height } = img;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          file.type,
          quality
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  private async generateThumbnail(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Create thumbnail (200x200 max)
        const size = 200;
        canvas.width = size;
        canvas.height = size;

        // Calculate crop dimensions for square thumbnail
        const minDimension = Math.min(img.width, img.height);
        const x = (img.width - minDimension) / 2;
        const y = (img.height - minDimension) / 2;

        ctx?.drawImage(img, x, y, minDimension, minDimension, 0, 0, size, size);

        const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(thumbnailUrl);
      };

      img.onerror = () => reject(new Error('Failed to generate thumbnail'));
      img.src = URL.createObjectURL(file);
    });
  }

  getUploadStatus(fileId: string): FileUploadResult | undefined {
    return this.uploads.get(fileId);
  }

  getAllUploads(): FileUploadResult[] {
    return Array.from(this.uploads.values());
  }

  removeUpload(fileId: string): void {
    const upload = this.uploads.get(fileId);
    if (upload?.url) {
      URL.revokeObjectURL(upload.url);
    }
    this.uploads.delete(fileId);
  }
}

export const fileUploadService = FileUploadService.getInstance();
