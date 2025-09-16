export interface VoiceRecordingOptions {
  sampleRate?: number;
  bitRate?: number;
  channels?: number;
  mimeType?: string;
  maxDuration?: number; // in seconds
  onProgress?: (duration: number) => void;
  onError?: (error: string) => void;
  onDataAvailable?: (data: Blob) => void;
}

export interface VoiceRecordingResult {
  success: boolean;
  audioBlob?: Blob;
  audioUrl?: string;
  duration?: number;
  error?: string;
}

export interface VoiceRecordingState {
  isRecording: boolean;
  duration: number;
  audioChunks: Blob[];
  mediaRecorder?: MediaRecorder;
  stream?: MediaStream;
}

export class VoiceRecordingService {
  private static instance: VoiceRecordingService;
  private state: VoiceRecordingState = {
    isRecording: false,
    duration: 0,
    audioChunks: [],
  };
  private timer?: NodeJS.Timeout;
  private startTime?: number;

  private readonly defaultOptions: Required<VoiceRecordingOptions> = {
    sampleRate: 44100,
    bitRate: 128000,
    channels: 1,
    mimeType: 'audio/webm;codecs=opus',
    maxDuration: 300, // 5 minutes
    onProgress: () => {},
    onError: () => {},
    onDataAvailable: () => {},
  };

  static getInstance(): VoiceRecordingService {
    if (!VoiceRecordingService.instance) {
      VoiceRecordingService.instance = new VoiceRecordingService();
    }
    return VoiceRecordingService.instance;
  }

  async startRecording(options: VoiceRecordingOptions = {}): Promise<VoiceRecordingResult> {
    const opts = { ...this.defaultOptions, ...options };

    try {
      // Check if already recording
      if (this.state.isRecording) {
        return { success: false, error: 'در حال حاضر در حال ضبط هستید' };
      }

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: opts.sampleRate,
          channelCount: opts.channels,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Check if MediaRecorder supports the requested MIME type
      let mimeType = opts.mimeType;
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        // Fallback to supported types
        const supportedTypes = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/ogg;codecs=opus',
        ];
        mimeType = supportedTypes.find(type => MediaRecorder.isTypeSupported(type)) || 'audio/webm';
      }

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: opts.bitRate,
      });

      // Reset state
      this.state = {
        isRecording: true,
        duration: 0,
        audioChunks: [],
        mediaRecorder,
        stream,
      };

      // Set up event handlers
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.state.audioChunks.push(event.data);
          opts.onDataAvailable?.(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        this.stopTimer();
        this.cleanup();
      };

      mediaRecorder.onerror = (event) => {
        const error = `خطا در ضبط صدا: ${event}`;
        opts.onError?.(error);
        this.stopRecording();
      };

      // Start recording
      mediaRecorder.start(1000); // Collect data every second
      this.startTimer(opts);

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در شروع ضبط صدا';
      opts.onError?.(errorMessage);
      this.cleanup();
      return { success: false, error: errorMessage };
    }
  }

  async stopRecording(): Promise<VoiceRecordingResult> {
    try {
      if (!this.state.isRecording || !this.state.mediaRecorder) {
        return { success: false, error: 'هیچ ضبطی در حال انجام نیست' };
      }

      // Stop recording
      this.state.mediaRecorder.stop();
      this.stopTimer();

      // Wait for the stop event to complete
      return new Promise((resolve) => {
        const checkComplete = () => {
          if (!this.state.isRecording) {
            const audioBlob = new Blob(this.state.audioChunks, {
              type: this.state.mediaRecorder?.mimeType || 'audio/webm',
            });

            const audioUrl = URL.createObjectURL(audioBlob);

            resolve({
              success: true,
              audioBlob,
              audioUrl,
              duration: this.state.duration,
            });
          } else {
            setTimeout(checkComplete, 100);
          }
        };
        checkComplete();
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در توقف ضبط صدا';
      this.cleanup();
      return { success: false, error: errorMessage };
    }
  }

  async pauseRecording(): Promise<VoiceRecordingResult> {
    try {
      if (!this.state.isRecording || !this.state.mediaRecorder) {
        return { success: false, error: 'هیچ ضبطی در حال انجام نیست' };
      }

      if (this.state.mediaRecorder.state === 'recording') {
        this.state.mediaRecorder.pause();
        this.stopTimer();
      }

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در مکث ضبط صدا';
      return { success: false, error: errorMessage };
    }
  }

  async resumeRecording(): Promise<VoiceRecordingResult> {
    try {
      if (!this.state.isRecording || !this.state.mediaRecorder) {
        return { success: false, error: 'هیچ ضبطی در حال انجام نیست' };
      }

      if (this.state.mediaRecorder.state === 'paused') {
        this.state.mediaRecorder.resume();
        this.startTimer(this.defaultOptions);
      }

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در ادامه ضبط صدا';
      return { success: false, error: errorMessage };
    }
  }

  cancelRecording(): void {
    this.stopTimer();
    this.cleanup();
  }

  getRecordingState(): VoiceRecordingState {
    return { ...this.state };
  }

  isRecording(): boolean {
    return this.state.isRecording;
  }

  getDuration(): number {
    return this.state.duration;
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 بایت';
    
    const k = 1024;
    const sizes = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  private startTimer(options: VoiceRecordingOptions): void {
    this.startTime = Date.now();
    this.timer = setInterval(() => {
      if (this.startTime) {
        this.state.duration = (Date.now() - this.startTime) / 1000;
        options.onProgress?.(this.state.duration);

        // Check max duration
        if (options.maxDuration && this.state.duration >= options.maxDuration) {
          this.stopRecording();
        }
      }
    }, 100);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private cleanup(): void {
    this.stopTimer();
    
    if (this.state.stream) {
      this.state.stream.getTracks().forEach(track => track.stop());
    }

    this.state = {
      isRecording: false,
      duration: 0,
      audioChunks: [],
    };
  }
}

export const voiceRecordingService = VoiceRecordingService.getInstance();
