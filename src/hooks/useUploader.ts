
'use client';

import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  type UploadTask,
} from 'firebase/storage';
import { useState, useCallback } from 'react';
import { storage } from '@/lib/firebase';
import imageCompression from 'browser-image-compression';

type UploaderOptions = {
  onProgress: (progress: number) => void;
  onComplete: (url: string) => void;
  onError: (error: string) => void;
};

export function useUploader() {
  const [task, setTask] = useState<UploadTask | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const startUpload = useCallback(
    async (file: File, convId: string, { onProgress, onComplete, onError }: UploaderOptions) => {
      if (isUploading) return;
      setIsUploading(true);
      
      let fileToUpload = file;

      // Safe, quick client-side compression for images
      if (file.type.startsWith('image/')) {
        try {
          const options = {
            maxSizeMB: 2, // Compress if larger than 2MB
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          };
          fileToUpload = await imageCompression(file, options);
        } catch (compressionError) {
          console.error("Could not compress image, uploading original.", compressionError);
          // Fallback to original file if compression fails
          fileToUpload = file;
        }
      }
      
      // Define size limits in MB
      const MAX_IMAGE_SIZE_MB = 20;
      const MAX_VIDEO_SIZE_MB = 100;
      const MAX_AUDIO_SIZE_MB = 10;
      const MAX_OTHER_SIZE_MB = 25;

      const fileSizeMB = fileToUpload.size / 1024 / 1024;
      const fileType = fileToUpload.type.split('/')[0];

      // Validate file size
      if (fileType === 'image' && fileSizeMB > MAX_IMAGE_SIZE_MB) {
        onError(`حجم عکس (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_IMAGE_SIZE_MB}MB) است.`);
        setIsUploading(false);
        return;
      }
      if (fileType === 'video' && fileSizeMB > MAX_VIDEO_SIZE_MB) {
        onError(`حجم ویدیو (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_VIDEO_SIZE_MB}MB) است.`);
        setIsUploading(false);
        return;
      }
       if (fileType === 'audio' && fileSizeMB > MAX_AUDIO_SIZE_MB) {
        onError(`حجم فایل صوتی (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_AUDIO_SIZE_MB}MB) است.`);
        setIsUploading(false);
        return;
      }
      if (!['image', 'video', 'audio'].includes(fileType) && fileSizeMB > MAX_OTHER_SIZE_MB) {
         onError(`حجم فایل (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_OTHER_SIZE_MB}MB) است.`);
         setIsUploading(false);
         return;
      }

      const path = `chat_media/${convId}/${Date.now()}_${fileToUpload.name}`;
      const storageRef = ref(storage, path);

      try {
        const uploadTask = uploadBytesResumable(storageRef, fileToUpload, { contentType: fileToUpload.type });
        setTask(uploadTask);

        uploadTask.on(
          'state_changed',
          (snap) => {
            const currentProgress = (snap.bytesTransferred / snap.totalBytes) * 100;
            onProgress(Math.round(currentProgress));
          },
          (err) => {
            console.error('Upload error in hook:', err);
            let errorMessage = 'آپلود فایل با خطا مواجه شد.';
            switch (err.code) {
              case 'storage/unauthorized':
                errorMessage = 'شما اجازه آپلود فایل در این گفتگو را ندارید.';
                break;
              case 'storage/canceled':
                console.log('Upload canceled.');
                return;
              case 'storage/unknown':
                errorMessage = 'یک خطای ناشناخته رخ داد. اتصال اینترنت خود را بررسی کنید.';
                break;
            }
            onError(errorMessage);
            setIsUploading(false);
            setTask(null);
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              onComplete(downloadURL);
            } catch (e: any) {
              onError(e.message || 'Failed to get download URL');
            } finally {
              setIsUploading(false);
              setTask(null);
            }
          }
        );
      } catch (e: any) {
        console.error('Error starting upload:', e);
        onError(e.message || 'Failed to prepare upload');
        setIsUploading(false);
      }
    },
    [isUploading]
  );

  const cancelUpload = useCallback(() => {
    if (task) {
      task.cancel();
      setIsUploading(false);
    }
  }, [task]);

  return { startUpload, cancelUpload, isUploading };
}
