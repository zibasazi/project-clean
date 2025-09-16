'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Stop, 
  Trash2, 
  Send,
  Volume2,
  VolumeX
} from 'lucide-react';

export interface VoiceRecorderProps {
  onRecordingComplete?: (audioBlob: Blob, duration: number) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  maxDuration?: number; // in seconds
  className?: string;
  disabled?: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  maxDuration = 300, // 5 minutes
  className,
  disabled = false
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Format duration to MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start recording
  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        onRecordingComplete?.(audioBlob, duration);
      };
      
      mediaRecorderRef.current.start(100); // Collect data every 100ms
      setIsRecording(true);
      setDuration(0);
      onRecordingStart?.();
      
      // Start duration timer
      intervalRef.current = setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 0.1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 100);
      
    } catch (err) {
      setError('دسترسی به میکروفون امکان‌پذیر نیست');
      console.error('Error accessing microphone:', err);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      onRecordingStop?.();
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  };

  // Pause/Resume recording
  const togglePause = () => {
    if (isPaused) {
      // Resume recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        
        // Resume duration timer
        intervalRef.current = setInterval(() => {
          setDuration(prev => {
            const newDuration = prev + 0.1;
            if (newDuration >= maxDuration) {
              stopRecording();
            }
            return newDuration;
          });
        }, 100);
      }
    } else {
      // Pause recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }
  };

  // Play recorded audio
  const playAudio = () => {
    if (audioBlob && audioRef.current) {
      const audioUrl = URL.createObjectURL(audioBlob);
      audioRef.current.src = audioUrl;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Pause recorded audio
  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Stop recorded audio
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  // Delete recorded audio
  const deleteRecording = () => {
    setAudioBlob(null);
    setDuration(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.src = '';
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Audio event handlers
  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleEnded = () => setIsPlaying(false);
      
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);
      
      return () => {
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [audioBlob]);

  if (error) {
    return (
      <div className={cn('p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg', className)}>
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <MicOff className="w-5 h-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      </div>
    );
  }

  if (audioBlob) {
    return (
      <div className={cn('p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700', className)}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              پیام صوتی
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              مدت: {formatDuration(duration)}
            </p>
          </div>
          
          <div className="flex items-center gap-1">
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={isPlaying ? pauseAudio : playAudio}
              className="text-primary-600 hover:text-primary-700"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </AdvancedButton>
            
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={stopAudio}
              className="text-gray-500 hover:text-gray-700"
            >
              <Stop className="w-4 h-4" />
            </AdvancedButton>
            
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={toggleMute}
              className="text-gray-500 hover:text-gray-700"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </AdvancedButton>
            
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={deleteRecording}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
            </AdvancedButton>
          </div>
        </div>
        
        <audio
          ref={audioRef}
          className="hidden"
          controls
          muted={isMuted}
        />
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {!isRecording ? (
        <AdvancedButton
          variant="primary"
          size="lg"
          onClick={startRecording}
          disabled={disabled}
          className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white"
        >
          <Mic className="w-5 h-5" />
        </AdvancedButton>
      ) : (
        <div className="flex items-center gap-2">
          <AdvancedButton
            variant="ghost"
            size="sm"
            onClick={togglePause}
            className="text-gray-600 hover:text-gray-800"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </AdvancedButton>
          
          <AdvancedButton
            variant="ghost"
            size="sm"
            onClick={stopRecording}
            className="text-red-500 hover:text-red-700"
          >
            <Stop className="w-4 h-4" />
          </AdvancedButton>
        </div>
      )}
      
      <div className="flex-1 min-w-0">
        {isRecording && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {isPaused ? 'متوقف شده' : 'در حال ضبط'}
              </span>
            </div>
            <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
              {formatDuration(duration)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceRecorder;