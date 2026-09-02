import React from 'react';
import { SearchBar, useVoiceRecorder } from '@khalisfoundation/sikhi-ui';
import type { SearchBarProps } from '@khalisfoundation/sikhi-ui';

interface SearchBarWithVoiceProps extends Omit<SearchBarProps, 'onMicClick' | 'isRecording' | 'isProcessing' | 'stream'> {
  onTranscriptionResult?: (result: { ascii: string; unicode: string }) => void;
  onTranscriptionError?: (error: string) => void;
  onMicClick?: () => void;
}

export const SearchBarWithVoice: React.FC<SearchBarWithVoiceProps> = ({
  onTranscriptionResult,
  onTranscriptionError,
  onMicClick,
  ...searchBarProps
}) => {
  const { isRecording, isProcessing, stream, toggleRecording } = useVoiceRecorder({
    onRecordingComplete: async (audioBlob) => {
      try {
        const base64Audio = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result?.toString().split(',')[1];
            if (result) {
              resolve(result);
            } else {
              reject(new Error('Failed to process audio'));
            }
          };
          reader.onerror = () => reject(new Error('Failed to read audio'));
          reader.readAsDataURL(audioBlob);
        });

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
      } catch (error) {
        onTranscriptionError?.(error instanceof Error ? error.message : 'Network error');
      }
    },
    onError: onTranscriptionError,
  });

  return (
    <SearchBar
      {...searchBarProps}
      onMicClick={() => { onMicClick?.(); toggleRecording(); }}
      isRecording={isRecording}
      isProcessing={isProcessing}
      stream={stream}
    />
  );
};
