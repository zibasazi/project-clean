
'use client';

import * as React from 'react';
import { useUploader } from '@/hooks/useUploader';
import type { Upload } from '@/lib/chat-types';
import Image from 'next/image';
import { File as FileIcon, ImageIcon, Video as VideoIcon, Mic, AlertCircle, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';

interface UploadItemProps {
    upload: Upload;
    setUploads: React.Dispatch<React.SetStateAction<Upload[]>>;
    onUploadComplete: (uploadId: string, downloadURL: string, file: File) => void;
    conversationId: string;
}

export const UploadItem = ({ upload, setUploads, onUploadComplete, conversationId }: UploadItemProps) => {
    const { toast } = useToast();
    const [localUrl, setLocalUrl] = React.useState<string | null>(null);
    const uploader = useUploader();

    const handleProgress = React.useCallback((progress: number) => {
        setUploads(prev => prev.map(u => u.id === upload.id ? { ...u, progress, status: 'uploading' } : u));
    }, [setUploads, upload.id]);

    const handleComplete = React.useCallback((downloadURL: string) => {
        onUploadComplete(upload.id, downloadURL, upload.file);
    }, [onUploadComplete, upload.id, upload.file]);

    const handleError = React.useCallback((error: string) => {
        setUploads(prev => prev.map(u => u.id === upload.id ? { ...u, status: 'error', error } : u));
        toast({ title: "خطا در آپلود", description: error, variant: "destructive" });
    }, [setUploads, toast, upload.id]);


    React.useEffect(() => {
        const url = URL.createObjectURL(upload.file);
        setLocalUrl(url);

        if (upload.status === 'pending') {
            const uploaderInstance = uploader.startUpload({
                file: upload.file,
                conversationId: conversationId,
                onProgress: handleProgress,
                onComplete: handleComplete,
                onError: handleError,
            });

            if(!uploaderInstance) {
                handleError("سرویس آپلود در دسترس نیست.");
            }
        }
        
        return () => {
            URL.revokeObjectURL(url);
            uploader.cancel();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [upload.id]); // This effect should only run once per upload item.

    const handleRemove = () => {
        uploader.cancel();
        setUploads(prev => prev.filter(u => u.id !== upload.id));
    };

    const fileType = upload.file.type.split('/')[0];
    const renderIcon = React.useMemo(() => {
        switch(fileType) {
            case 'image': return <ImageIcon className="w-8 h-8 text-muted-foreground" />;
            case 'video': return <VideoIcon className="w-8 h-8 text-muted-foreground" />;
            case 'audio': return <Mic className="w-8 h-8 text-muted-foreground" />;
            default: return <FileIcon className="w-8 h-8 text-muted-foreground" />;
        }
    }, [fileType]);

    return (
        <div className="relative w-24 h-24 rounded-lg overflow-hidden border bg-background flex-shrink-0 group">
            {fileType === 'image' && localUrl && upload.status !== 'error' ? (
                <Image src={localUrl} alt={upload.file.name} fill className="object-cover" />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 text-center">
                    {renderIcon}
                    <p className="text-xs text-muted-foreground line-clamp-2">{upload.file.name}</p>
                </div>
            )}
             
             <AnimatePresence>
             {upload.status === 'uploading' && (
                <motion.div
                    key="uploading"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white"
                >
                    <Progress value={upload.progress} className="h-1.5 w-20 bg-white/20" />
                    <span className="text-xs mt-2 font-mono">{upload.progress}%</span>
                </motion.div>
             )}
             {upload.status === 'error' && (
                <motion.div
                    key="error"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-destructive/80 backdrop-blur-sm flex flex-col items-center justify-center text-destructive-foreground p-2 text-center"
                >
                    <AlertCircle className="w-6 h-6" />
                    <p className="text-xs mt-1 line-clamp-2">{upload.error}</p>
                </motion.div>
             )}
              {upload.status === 'completed' && (
                 <motion.div
                    key="completed"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-green-500/80 flex items-center justify-center"
                 >
                    <Check className="w-8 h-8 text-white" style={{ strokeWidth: 3 }} />
                 </motion.div>
              )}
             </AnimatePresence>

             <Button size="icon" variant="destructive" className="absolute top-1 right-1 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={handleRemove}>
                <X className="w-4 h-4" />
             </Button>
        </div>
    );
};
