'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Trash2,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  Clock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { voiceRecordingService, VoiceRecordingResult } from '@/lib/chat/voice-recording-service';

interface VoiceRecordingProps {
  onRecordingComplete?: (result: VoiceRecordingResult) => void;
  onRecordingCancel?: () => void;
  maxDuration?: number;
  className?: string;
}

export const VoiceRecordingComponent: React.FC<VoiceRecordingProps> = ({
  onRecordingComplete,
  onRecordingCancel,
  maxDuration = 300,
  className,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Handle start recording
  const handleStartRecording = useCallback(async () => {
    setError(null);
    
    const result = await voiceRecordingService.startRecording({
      maxDuration,
      onProgress: (duration) => {
        setDuration(duration);
      },
      onError: (error) => {
        setError(error);
        setIsRecording(false);
      },
    });

    if (result.success) {
      setIsRecording(true);
      setIsPaused(false);
    } else {
      setError(result.error || 'خطا در شروع ضبط صدا');
    }
  }, [maxDuration]);

  // Handle stop recording
  const handleStopRecording = useCallback(async () => {
    const result = await voiceRecordingService.stopRecording();
    
    if (result.success && result.audioBlob) {
      setAudioBlob(result.audioBlob);
      setAudioUrl(result.audioUrl || null);
      setIsRecording(false);
      setIsPaused(false);
      onRecordingComplete?.(result);
    } else {
      setError(result.error || 'خطا در توقف ضبط صدا');
    }
  }, [onRecordingComplete]);

  // Handle pause recording
  const handlePauseRecording = useCallback(async () => {
    const result = await voiceRecordingService.pauseRecording();
    
    if (result.success) {
      setIsPaused(true);
    } else {
      setError(result.error || 'خطا در مکث ضبط صدا');
    }
  }, []);

  // Handle resume recording
  const handleResumeRecording = useCallback(async () => {
    const result = await voiceRecordingService.resumeRecording();
    
    if (result.success) {
      setIsPaused(false);
    } else {
      setError(result.error || 'خطا در ادامه ضبط صدا');
    }
  }, []);

  // Handle cancel recording
  const handleCancelRecording = useCallback(() => {
    voiceRecordingService.cancelRecording();
    setIsRecording(false);
    setIsPaused(false);
    setDuration(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setError(null);
    onRecordingCancel?.();
  }, [onRecordingCancel]);

  // Handle play audio
  const handlePlayAudio = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [isPlaying]);

  // Handle delete recording
  const handleDeleteRecording = useCallback(() => {
    setAudioBlob(null);
    setAudioUrl(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  // Handle volume change
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  }, []);

  // Handle mute toggle
  const handleMuteToggle = useCallback(() => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (audioRef.current) {
      audioRef.current.muted = newMuted;
    }
  }, [isMuted]);

  // Format duration
  const formatDuration = (seconds: number) => {
    return voiceRecordingService.formatDuration(seconds);
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    return voiceRecordingService.formatFileSize(bytes);
  };

  // Handle audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isRecording) {
        voiceRecordingService.cancelRecording();
      }
    };
  }, [isRecording]);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Recording Controls */}
      {!audioBlob && (
        <div className="flex flex-col items-center space-y-4">
          {/* Recording Status */}
          {isRecording && (
            <div className="flex items-center space-x-2 text-sm">
              <div className={cn(
                "w-3 h-3 rounded-full animate-pulse",
                isPaused ? "bg-yellow-500" : "bg-red-500"
              )} />
              <span className="text-muted-foreground">
                {isPaused ? 'مکث شده' : 'در حال ضبط...'}
              </span>
              <Badge variant="secondary">
                {formatDuration(duration)}
              </Badge>
            </div>
          )}

          {/* Progress Bar */}
          {isRecording && (
            <div className="w-full space-y-2">
              <Progress 
                value={(duration / maxDuration) * 100} 
                className="h-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{formatDuration(duration)}</span>
                <span>{formatDuration(maxDuration)}</span>
              </div>
            </div>
          )}

          {/* Recording Buttons */}
          <div className="flex items-center space-x-2">
            {!isRecording ? (
              <Button
                onClick={handleStartRecording}
                className="bg-red-500 hover:bg-red-600 text-white"
                size="lg"
              >
                <Mic className="w-5 h-5" />
                شروع ضبط
              </Button>
            ) : (
              <>
                <Button
                  onClick={isPaused ? handleResumeRecording : handlePauseRecording}
                  variant="outline"
                  size="lg"
                >
                  {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  {isPaused ? 'ادامه' : 'مکث'}
                </Button>
                <Button
                  onClick={handleStopRecording}
                  className="bg-green-500 hover:bg-green-600 text-white"
                  size="lg"
                >
                  <Square className="w-5 h-5" />
                  توقف
                </Button>
                <Button
                  onClick={handleCancelRecording}
                  variant="destructive"
                  size="lg"
                >
                  <Trash2 className="w-5 h-5" />
                  لغو
                </Button>
              </>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Audio Preview */}
      {audioBlob && audioUrl && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">ضبط کامل شد</span>
              <Badge variant="secondary">
                {formatDuration(duration)}
              </Badge>
            </div>
            <div className="flex items-center space-x-1">
              <Button
                onClick={handleDeleteRecording}
                variant="ghost"
                size="sm"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <Button
                onClick={handleCancelRecording}
                variant="ghost"
                size="sm"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Audio Player */}
          <div className="space-y-3">
            <audio
              ref={audioRef}
              src={audioUrl}
              preload="metadata"
              className="w-full"
            />
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={handlePlayAudio}
                variant="outline"
                size="sm"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'مکث' : 'پخش'}
              </Button>

              {/* Volume Control */}
              <div className="flex items-center space-x-2">
                <Button
                  onClick={handleMuteToggle}
                  variant="ghost"
                  size="sm"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-20"
                />
              </div>

              <div className="text-xs text-muted-foreground">
                {formatFileSize(audioBlob.size)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
