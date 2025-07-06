'use client';

import {
  getStorage, ref, uploadBytesResumable, getDownloadURL, UploadTask
} from 'firebase/storage';
import { useState, useCallback }from 'react';
import imageCompression from 'browser-image-compression';
import { storage } from '@/lib/firebase';

type UploaderOptions = {
  onProgress: (progress: number) => void;
  onComplete: (url: string) => void;
  onError: (error: string) => void;
}

export function useUploader() {
  const [task, setTask] = useState<UploadTask | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const startUpload = useCallback(async (file: File, convId: string, { onProgress, onComplete, onError }: UploaderOptions) => {
    if (isUploading) return;
    setIsUploading(true);

    try {
        const MAX_IMAGE_SIZE_MB = 10;
        const MAX_FILE_SIZE_BYTES_IMG = MAX_IMAGE_SIZE_MB * 1024 * 1024;

        let fileToUpload = file;
        const isImage = file.type.startsWith('image/');

        if (isImage && file.size > MAX_FILE_SIZE_BYTES_IMG) {
             throw new Error(`حجم عکس بیش از ${MAX_IMAGE_SIZE_MB} مگابایت است.`);
        }
        
        // Compress image client-side before upload
        if (isImage) {
            onProgress(0); // Show that we've started, but compression has no progress reporting here
            fileToUpload = await imageCompression(file, {
                maxSizeMB: 1.5,
                maxWidthOrHeight: 1920,
                useWebWorker: true,
            });
        }

        const path = `chat_media/${convId}/${Date.now()}_${fileToUpload.name}`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, fileToUpload, { contentType: fileToUpload.type });
        setTask(uploadTask);

        uploadTask.on('state_changed',
            (snap) => {
                const currentProgress = (snap.bytesTransferred / snap.totalBytes) * 100;
                onProgress(Math.round(currentProgress));
            },
            (err) => {
                console.error("Upload error in hook:", err);
                let errorMessage = "آپلود فایل با خطا مواجه شد.";
                switch (err.code) {
                  case 'storage/unauthorized':
                    errorMessage = "شما اجازه آپلود فایل در این گفتگو را ندارید.";
                    break;
                  case 'storage/canceled':
                    // This is a user-initiated action, so we don't show an error toast.
                    console.log("Upload canceled by user.");
                    return; 
                  case 'storage/unknown':
                    errorMessage = "یک خطای ناشناخته رخ داد. اتصال اینترنت خود را بررسی کنید.";
                    break;
                }
                onError(errorMessage);
                setIsUploading(false);
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    onComplete(downloadURL);
                } catch(e: any) {
                    onError(e.message || 'Failed to get download URL');
                } finally {
                    setIsUploading(false);
                    setTask(null);
                }
            },
        );

    } catch (e: any) {
        console.error("Error starting upload:", e);
        onError(e.message || 'Failed to prepare upload');
        setIsUploading(false);
    }
  }, [isUploading]);

  const cancelUpload = useCallback(() => {
    if (task) {
        task.cancel();
        setIsUploading(false);
        setTask(null);
    }
  }, [task]);

  return { startUpload, cancelUpload, isUploading };
}
