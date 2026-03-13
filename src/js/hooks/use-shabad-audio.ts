import { useState, useEffect } from 'react';
import { checkAPIHealth, getShabadAudioUrl } from '@/util';

export const useShabadAudio = (type: string, info: any) => {
  const [shabadURL, setShabadURL] = useState('');

  useEffect(() => {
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
