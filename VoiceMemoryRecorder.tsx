import { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, RotateCcw, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

type RecordingState = 'idle' | 'recording' | 'transcribing' | 'done';

interface Props {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export default function VoiceMemoryRecorder({ onTranscript, disabled }: Props) {
  const [state, setState] = useState<RecordingState>('idle');
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Canvas + Web Audio refs for live waveform
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // ── Waveform drawing ────────────────────────────────────────────────
  const drawWaveform = useCallback(() => {
    const analyser = analyserRef.current;
    const canvas = canvasRef.current;
    if (!analyser || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLen = analyser.fftSize;
    const dataArr = new Float32Array(bufferLen);
    analyser.getFloatTimeDomainData(dataArr);

    const W = canvas.width;
    const H = canvas.height;
    const midY = H / 2;

    ctx.clearRect(0, 0, W, H);

    // Subtle background
    ctx.fillStyle = 'transparent';
    ctx.fillRect(0, 0, W, H);

    // Draw centre line
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(143,173,157,0.18)'; // sage at low opacity
    ctx.lineWidth = 1;
    ctx.moveTo(0, midY);
    ctx.lineTo(W, midY);
    ctx.stroke();

    // Draw waveform
    ctx.beginPath();
    ctx.lineWidth = 1.8;

    // Gradient stroke: sage → gold
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, 'hsl(145 17% 62%)');   // sage
    grad.addColorStop(1, 'hsl(40 42% 55%)');    // gold
    ctx.strokeStyle = grad;

    const sliceW = W / bufferLen;
    let x = 0;

    for (let i = 0; i < bufferLen; i++) {
      const v = dataArr[i];
      const y = midY + v * midY * 0.85;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceW;
    }

    ctx.stroke();

    animFrameRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  // ── Stop all infra cleanly ──────────────────────────────────────────
  const stopInfra = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    analyserRef.current = null;
    audioCtxRef.current = null;
  }, []);

  useEffect(() => () => stopInfra(), [stopInfra]);

  // ── Start recording ─────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Wire up Web Audio for the live visualiser
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Choose a supported MIME type
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stopInfra();
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await transcribeBlob(blob, mimeType);
      };

      recorder.start(100); // collect chunks every 100 ms
      setState('recording');
      setDuration(0);

      // Duration counter
      timerRef.current = setInterval(
        () => setDuration((d) => d + 1),
        1000
      );

      // Start waveform animation
      animFrameRef.current = requestAnimationFrame(drawWaveform);
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access and try again.');
      } else {
        toast.error('Could not access microphone: ' + err.message);
      }
    }
  };

  // ── Stop recording ──────────────────────────────────────────────────
  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop(); // triggers onstop → transcribeBlob
    }
  };

  // ── Transcribe ──────────────────────────────────────────────────────
  const transcribeBlob = async (blob: Blob, mimeType: string) => {
    setState('transcribing');

    try {
      const ext = mimeType.includes('ogg') ? 'ogg' : 'webm';
      const audioFile = new File([blob], `recording.${ext}`, { type: mimeType });

      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
      const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

      const formData = new FormData();
      formData.append('file', audioFile);

      const res = await fetch(`${SUPABASE_URL}/functions/v1/speech-to-text`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Transcription failed: ${errText}`);
      }

      const data = await res.json() as { text?: string };
      const transcript = data.text ?? '';

      if (!transcript.trim()) {
        throw new Error('No speech detected. Please try speaking again.');
      }

      onTranscript(transcript.trim());
      setState('done');
      toast.success('Voice memory transcribed successfully');
    } catch (err: unknown) {
      console.error('Transcription error:', err);
      toast.error(err instanceof Error ? err.message : 'Transcription failed. Please try again.');
      setState('idle');
    }
  };

  // ── Reset ───────────────────────────────────────────────────────────
  const reset = () => {
    stopInfra();
    setState('idle');
    setDuration(0);
    chunksRef.current = [];

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const formatDuration = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      {/* Waveform canvas — visible only while recording */}
      <div
        className={`overflow-hidden rounded-lg border border-border bg-muted/30 transition-all duration-500 ${
          state === 'recording' ? 'h-16 opacity-100' : 'h-0 opacity-0'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={600}
          height={64}
          className="w-full h-full"
          aria-hidden="true"
        />
      </div>

      {/* Status row */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Main action button */}
        {state === 'idle' && (
          <Button
            type="button"
            variant="outline"
            onClick={startRecording}
            disabled={disabled}
            className="gap-2"
          >
            <Mic className="h-4 w-4" />
            Speak your memory
          </Button>
        )}

        {state === 'recording' && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={stopRecording}
              className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop recording
            </Button>

            {/* Pulsing dot + timer */}
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
              </span>
              {formatDuration(duration)}
            </span>
          </>
        )}

        {state === 'transcribing' && (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Transcribing your voice…
          </span>
        )}

        {state === 'done' && (
          <>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              Voice added to memory
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={reset}
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Record again
            </Button>
          </>
        )}
      </div>

      {/* Helper text */}
      {state === 'idle' && (
        <p className="text-xs text-muted-foreground">
          Click to record your memory in your own voice. It will be transcribed and added to the text above.
        </p>
      )}

      {state === 'recording' && (
        <p className="text-xs text-muted-foreground">
          Speak naturally. When you're done, press Stop — your words will be transcribed automatically.
        </p>
      )}
    </div>
  );
}
