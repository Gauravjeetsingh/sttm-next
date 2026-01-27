import React from 'react';
import { SearchBar, useVoiceRecorder } from '@sikhi-ui/components';
import type { SearchBarProps } from '@sikhi-ui/components';

interface SearchBarWithVoiceProps extends Omit<SearchBarProps, 'onMicClick' | 'isRecording' | 'isProcessing' | 'stream'> {
  onTranscriptionResult?: (result: { ascii: string; unicode: string }) => void;
  onTranscriptionError?: (error: string) => void;
}

export const SearchBarWithVoice: React.FC<SearchBarWithVoiceProps> = ({
  onTranscriptionResult,
  onTranscriptionError,
  ...searchBarProps
}) => {
  const { isRecording, isProcessing, stream, toggleRecording } = useVoiceRecorder({
    onRecordingComplete: async (audioBlob) => {
      try {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64Audio = reader.result?.toString().split(',')[1];
          if (!base64Audio) {
            onTranscriptionError?.('Failed to process audio');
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
              onTranscriptionResult?.(data.transcriptInitials);
            } else {
              onTranscriptionError?.(data.message || 'Transcription failed');
            }
          } catch {
            onTranscriptionError?.('Network error');
          }
        };
        reader.readAsDataURL(audioBlob);
      } catch {
        onTranscriptionError?.('Failed to process audio');
      }
    },
    onError: onTranscriptionError,
  });

  return (
    <SearchBar
      {...searchBarProps}
      onMicClick={toggleRecording}
      isRecording={isRecording}
      isProcessing={isProcessing}
      stream={stream}
    />
  );
};
