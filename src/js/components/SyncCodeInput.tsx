import React from 'react';
import cx from 'classnames';
import { OtpInput, useIsMobile } from '@khalisfoundation/sikhi-ui';
import { TEXTS } from '@/constants';
import { SYNC_CODE_EXAMPLE, syncCodeHasDigits } from '@/util/sync-code';

const HELP_URL = 'https://support.khalisfoundation.org/support/solutions';

interface SyncCodeInputProps {
  /** The code typed so far, without the dash. */
  value: string;
  onChange: (code: string) => void;
  'aria-label': string;
  className?: string;
}

/**
 * The six-letter code entry shared by Sangat Sync and Bani Controller. Empty
 * slots show dashes and an example sits under them so it doesn't read as a
 * numeric PIN, and a digit gets an inline message straight away.
 */
export const SyncCodeInput: React.FC<SyncCodeInputProps> = ({
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
}) => {
  const isMobile = useIsMobile();
  const hasDigits = syncCodeHasDigits(value);

  return (
    <>
      <p className="sync-form__otp-label">
        {TEXTS.SYNC_CODE_LABEL}{' '}
        <a
          className="sync-form__otp-label-hint"
          href={HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          (Where to find it?)
        </a>
      </p>
      <OtpInput
        groups={[3, 3]}
        separator=""
        type="alphanumeric"
        uppercase
        placeholder="-"
        invalid={hasDigits}
        size={isMobile ? 'sm' : 'lg'}
        value={value}
        onChange={(v) => onChange(v.toUpperCase())}
        aria-label={ariaLabel}
        className={className}
        autoFocus
      />
      <p
        className={cx('sync-form__code-hint', { 'sync-form__code-hint--error': hasDigits })}
        aria-live="polite"
      >
        {hasDigits ? TEXTS.SYNC_CODE_LETTERS_ONLY : TEXTS.SYNC_CODE_EXAMPLE(SYNC_CODE_EXAMPLE)}
      </p>
    </>
  );
};
