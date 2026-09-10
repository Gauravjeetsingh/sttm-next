import { useState, useEffect } from 'react';
import { checkAPIHealth, getShabadAudioUrl } from '@/util';
import { HUKAMNAMA_AUDIO_URL } from '@/constants';

export const useShabadAudio = (type: string | undefined, info: { shabadId?: number | string }) => {
  const [shabadURL, setShabadURL] = useState('');

  useEffect(() => {
    if (type === 'hukamnama') {
      setShabadURL(HUKAMNAMA_AUDIO_URL);
      return;
    }

    if (type !== 'shabad') {
      setShabadURL('');
      return;
    }

    let cancelled = false;

    (async () => {
      const healthy = await checkAPIHealth();
      if (cancelled) return;

      if (healthy) {
        const audioUrl = await getShabadAudioUrl(info);
        if (cancelled) return;
        setShabadURL(audioUrl);
      }
    })();

    return () => {
      cancelled = true;
      setShabadURL('');
    };
  }, [type, info]);

  return {
    isShabadPlayable: !!shabadURL,
    shabadURL,
  };
};
