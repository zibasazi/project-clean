'use client';

export interface VoiceRecordingOptions {
  sampleRate?: number;
  bitRate?: number;
  maxDuration?: number; // in seconds
  format?: 'webm' | 'mp4' | 'wav';
}

export interface VoiceRecordingResult {
  id: string;
  duration: number;
  size: number;
  url: string;
  status: 'recording' | 'completed' | 'error';
  error?: string;
  blob?: Blob;
  type?: string;
}

export class VoiceRecordingService {
  private static instance: VoiceRecordingService;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private currentRecording: VoiceRecordingResult | null = null;
  private stream: MediaStream | null = null;
  private recordingStartTime: number = 0;

  static getInstance(): VoiceRecordingService {
    if (!VoiceRecordingService.instance) {
      VoiceRecordingService.instance = new VoiceRecordingService();
    }
    return VoiceRecordingService.instance;
  }

  async startRecording(options: VoiceRecordingOptions = {}): Promise<VoiceRecordingResult> {
    const {
      sampleRate = 44100,
      bitRate = 128000,
      maxDuration = 300, // 5 minutes
      format = 'webm'
    } = options;

    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Create MediaRecorder
      const mimeType = this.getSupportedMimeType(format);
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType,
        audioBitsPerSecond: bitRate
      });

      // Reset chunks
      this.audioChunks = [];
      this.recordingStartTime = Date.now();

      // Create recording result
      const recordingId = `voice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.currentRecording = {
        id: recordingId,
        duration: 0,
        size: 0,
        url: '',
        status: 'recording'
      };

      // Set up event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.finishRecording();
      };

      this.mediaRecorder.onerror = (event) => {
        console.error('Recording error:', event);
        if (this.currentRecording) {
          this.currentRecording.status = 'error';
          this.currentRecording.error = 'Recording failed';
        }
      };

      // Start recording
      this.mediaRecorder.start(100); // Collect data every 100ms

      // Set max duration timer
      if (maxDuration > 0) {
        setTimeout(() => {
          this.stopRecording();
        }, maxDuration * 1000);
      }

      return this.currentRecording;

    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error('Microphone access denied or not available');
    }
  }

  stopRecording(): VoiceRecordingResult | null {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }

    // Stop all tracks
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    return this.currentRecording;
  }

  pauseRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
    }
  }

  resumeRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
    }
  }

  getRecordingDuration(): number {
    if (this.recordingStartTime > 0) {
      return Math.floor((Date.now() - this.recordingStartTime) / 1000);
    }
    return 0;
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  isPaused(): boolean {
    return this.mediaRecorder?.state === 'paused';
  }

  private finishRecording(): void {
    if (this.audioChunks.length === 0 || !this.currentRecording) {
      return;
    }

    try {
      // Create blob from chunks
      const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
      
      // Create URL for the blob
      const audioUrl = URL.createObjectURL(audioBlob);

      // Update recording result
      this.currentRecording.url = audioUrl;
      this.currentRecording.size = audioBlob.size;
      this.currentRecording.duration = this.getRecordingDuration();
      this.currentRecording.status = 'completed';

      // Reset
      this.audioChunks = [];
      this.recordingStartTime = 0;

    } catch (error) {
      console.error('Failed to finish recording:', error);
      if (this.currentRecording) {
        this.currentRecording.status = 'error';
        this.currentRecording.error = 'Failed to process recording';
      }
    }
  }

  private getSupportedMimeType(format: string): string {
    const mimeTypes = {
      webm: 'audio/webm;codecs=opus',
      mp4: 'audio/mp4',
      wav: 'audio/wav'
    };

    const preferredMimeType = mimeTypes[format as keyof typeof mimeTypes];
    
    if (preferredMimeType && MediaRecorder.isTypeSupported(preferredMimeType)) {
      return preferredMimeType;
    }

    // Fallback to supported types
    const fallbackTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/wav'
    ];

    for (const mimeType of fallbackTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        return mimeType;
      }
    }

    return 'audio/webm'; // Default fallback
  }

  // Clean up resources
  cleanup(): void {
    if (this.mediaRecorder) {
      this.mediaRecorder.stop();
      this.mediaRecorder = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    this.audioChunks = [];
    this.recordingStartTime = 0;
    this.currentRecording = null;
  }
}

export const voiceRecordingService = VoiceRecordingService.getInstance();
