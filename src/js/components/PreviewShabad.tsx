import React from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@sikhi-ui/core';

interface Verse {
  verseId: string;
  verse: { gurmukhi: string; unicode: string };
}

interface PreviewShabadProps {
  verses: Verse[];
  isVisible?: boolean;
}

const DISPLAY_VERSE_COUNT = 12;

const PreviewShabad: React.FC<PreviewShabadProps> = ({ verses, isVisible = false }) => {
  if (typeof document === 'undefined') return null;

  const totalVerseCount = verses?.length ?? 0;
  const remaining = totalVerseCount - DISPLAY_VERSE_COUNT;

  return createPortal(
    <Box
      variant="glass"
      className={`preview-shabad-background ${isVisible ? 'preview-shabad-background--visible' : ''}`}
    >
      <div className="preview-shabad-container">
        {!verses?.length ? (
          <span className="preview-shabad-loading">Loading...</span>
        ) : (
          <>
            <h3 className="preview-shabad-title">PREVIEW</h3>
            <div className="preview-shabad-body">
              <div className="shabad-verses">
                {verses.slice(0, DISPLAY_VERSE_COUNT).map((item) => (
                  <p key={item.verseId}>{item.verse.unicode}</p>
                ))}
              </div>
            </div>
            {remaining > 0 && (
              <div className="preview-shabad-footer">
                + {remaining} more {remaining === 1 ? 'line' : 'lines'}...
              </div>
            )}
          </>
        )}
      </div>
    </Box>,
    document.body
  );
};

export default PreviewShabad;
