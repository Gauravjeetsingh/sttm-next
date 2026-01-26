import React, { useState, useRef, useEffect } from 'react';
import { SilenceDetector, createAudioAnalyser } from './utils/silence';
import { clickEvent, errorEvent } from '@/util';
import { Mic, PrimaryButton } from '@sikhi-ui/core';

interface MicIconProps {
  isRecording: boolean;
  onTranscriptionResult?: (result: { ascii: string; unicode: string }) => void;
  onError?: (error: string) => void;
  onRecordingStateChange: (
    isRecording: boolean,
    stream: MediaStream | null
  ) => void;
}

const MicIcon: React.FC<MicIconProps> = ({
  isRecording,
  onTranscriptionResult,
  onError,
  onRecordingStateChange,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const silenceDetectorRef = useRef<SilenceDetector | null>(null);

  const startRecording = async () => {
    try {
      clickEvent({ action: 'start_recording', label: 'mic_icon' });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const { audioContext, analyser } = createAudioAnalyser(stream);
      audioContextRef.current = audioContext;

      const silenceDetector = new SilenceDetector(
        analyser,
        {
          onSilenceDetected: () => {
            stopRecording();
          },
        },
        {
          threshold: 0.03,
          durationMs: 1500,
        }
      );
      silenceDetectorRef.current = silenceDetector;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        setIsProcessing(true);
        await processAudio();
      };

      mediaRecorder.start();
      silenceDetector.start();

      onRecordingStateChange(true, stream);
    } catch (err) {
      console.error(err);
      onError?.('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    clickEvent({ action: 'stop_recording', label: 'mic_icon' });
    const mediaRecorder = mediaRecorderRef.current;

    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;

    if (silenceDetectorRef.current) {
      silenceDetectorRef.current.stop();
      silenceDetectorRef.current.destroy();
      silenceDetectorRef.current = null;
    }

    try {
      mediaRecorder.stop();
    } catch (err) {
      console.debug('Error stopping recorder:', err);
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    onRecordingStateChange(false, null);
  };
  const processAudio = async () => {
    try {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const reader = new FileReader();

      reader.onload = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];
        if (!base64Audio) {
          onError?.('Failed to process audio');
          setIsProcessing(false);
          onRecordingStateChange(false, null);
          return;
        }

        try {
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioData: base64Audio }),
          });

          const data = await response.json();
          if (data.status === 'success') {
            clickEvent({ action: 'voice-search-success', label: JSON.stringify(data.transcriptInitials) });
            onTranscriptionResult?.(data.transcriptInitials);
          } else {
            errorEvent({ action: 'voice-search-failed', label: data.message || 'Transcription failed' });
            onError?.(data.message || 'Transcription failed');
          }
        } catch (err) {
          errorEvent({ action: 'voice-search-failed', label: 'Network error' });
          onError?.('Network error');
        } finally {
          setIsProcessing(false);
          onRecordingStateChange(false, null);
        }
      };

      reader.readAsDataURL(audioBlob);
    } catch (err) {
      onError?.('Failed to process audio');
      setIsProcessing(false);
      onRecordingStateChange(false, null);
    }
  };

  useEffect(() => {
    if (!isRecording) stopRecording();
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (silenceDetectorRef.current) {
        silenceDetectorRef.current.destroy();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => { });
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleClick = () => {
    if (isProcessing) return;
    if (isRecording) stopRecording();
    else startRecording();
  };

  if (isProcessing) {
    return (
      <PrimaryButton
        variant='ghost'
        type="button"
        style={{ color: 'inherit' }}
        disabled
        onClick={handleClick}
        title="Processing audio..."
      >
        <Mic />
      </PrimaryButton>
    );
  }

  if (isRecording) {
    return (
      <PrimaryButton variant='ghost' type="button" onClick={handleClick} title="Stop recording">
        <Mic />
      </PrimaryButton>
    );
  }

  return (
    <PrimaryButton variant='ghost' type="button" onClick={handleClick} title="Start voice recording">
      <div className="mic-icon-container">
        <Mic />
      </div>
    </PrimaryButton>
  );
};

export default MicIcon;
