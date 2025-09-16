
'use client';

import { useRef } from 'react';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  type UploadTask,
} from 'firebase/storage';
import { storage } from '@/lib/firebase/client';
import imageCompression from 'browser-image-compression';

type UploaderOptions = {
  file: File;
  conversationId: string;
  onProgress: (progress: number) => void;
  onComplete: (url: string) => void;
  onError: (error: string) => void;
};

export function useUploader() {
    const uploadTaskRef = useRef<UploadTask | null>(null);

    const startUpload = ({ file, conversationId, onProgress, onComplete, onError }: UploaderOptions) => {
        if (!storage) {
            onError("سرویس آپلود فایل در دسترس نیست.");
            return null;
        }

        (async () => {
            let fileToUpload = file;

            // --- File Size Validation ---
            const MAX_IMAGE_SIZE_MB = 20;
            const MAX_VIDEO_SIZE_MB = 100;
            const MAX_AUDIO_SIZE_MB = 10;
            const fileSizeMB = file.size / 1024 / 1024;
            const fileType = file.type.split('/')[0];

            if (fileType === 'image' && fileSizeMB > MAX_IMAGE_SIZE_MB) return onError(`حجم عکس (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_IMAGE_SIZE_MB}MB) است.`);
            if (fileType === 'video' && fileSizeMB > MAX_VIDEO_SIZE_MB) return onError(`حجم ویدیو (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_VIDEO_SIZE_MB}MB) است.`);
            if (fileType === 'audio' && fileSizeMB > MAX_AUDIO_SIZE_MB) return onError(`حجم فایل صوتی (${fileSizeMB.toFixed(1)}MB) بیشتر از حد مجاز (${MAX_AUDIO_SIZE_MB}MB) است.`);
            
            // --- Image Compression ---
            if (file.type.startsWith('image/')) {
                try {
                    const options = { maxSizeMB: 2, maxWidthOrHeight: 1920, useWebWorker: true };
                    fileToUpload = await imageCompression(file, options);
                } catch (compressionError) {
                    console.warn("Could not compress image, uploading original.", compressionError);
                }
            }
            
            const uniqueFileName = `${Date.now()}-${fileToUpload.name.replace(/\s/g, '_')}`;
            const path = `conversations/${conversationId}/media/${uniqueFileName}`;
            const storageRef = ref(storage, path);
            const task = uploadBytesResumable(storageRef, fileToUpload, { contentType: fileToUpload.type });
            uploadTaskRef.current = task;

            task.on(
                'state_changed',
                (snap) => onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
                (err) => {
                    console.error('Upload error in hook:', err);
                    let errorMessage = 'آپلود فایل با خطا مواجه شد.';
                    switch (err.code) {
                        case 'storage/unauthorized': errorMessage = 'شما اجازه آپلود فایل در این گفتگو را ندارید.'; break;
                        case 'storage/canceled': return; 
                        case 'storage/unknown': errorMessage = 'یک خطای ناشناخته رخ داد. اتصال اینترنت خود را بررسی کنید.'; break;
                        case 'storage/retry-limit-exceeded': errorMessage = 'زمان زیادی برای آپلود سپری شد. اتصال خود را بررسی و دوباره تلاش کنید.'; break;
                    }
                    onError(errorMessage);
                },
                async () => {
                    try {
                        const downloadURL = await getDownloadURL(task.snapshot.ref);
                        onComplete(downloadURL);
                    } catch (e: any) {
                        onError(e.message || 'خطا در دریافت لینک دانلود.');
                    }
                }
            );
        })();

        return uploadTaskRef.current;
    };

    const cancel = () => {
        if (uploadTaskRef.current) {
            uploadTaskRef.current.cancel();
        }
    };
    
    return { startUpload, cancel };
}
