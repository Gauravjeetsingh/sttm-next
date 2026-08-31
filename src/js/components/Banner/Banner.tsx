import React from 'react';
import { Box, Icon, PrimaryButton } from '@khalisfoundation/sikhi-ui';

export const updateLastSeen = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
  e.currentTarget.parentElement?.remove();
  sessionStorage.setItem("bannerMessage", "seen");
};

type Props = {
  banner: {
    type: string;
    message: string;
    label?: string;
    link?: string;
    classes?: {
      notification?: string;
    };
    disabled?: boolean;
  },
  onCrossIconClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const Banner = (props: Props) => {
  const handleBannerCrossClick = props.onCrossIconClick ?? updateLastSeen;
  if (props.banner.disabled) return null;
  return (
    <Box variant="glass" className="banner-glass">
      <PrimaryButton
        variant="plain"
        mode="icon"
        shape="circle"
        size="sm"
        className="banner-glass-close"
        onClick={handleBannerCrossClick}
        aria-label="Dismiss"
      >
        <Icon name="x" />
      </PrimaryButton>
      <span className="banner-glass-message">{props.banner.message}</span>
      {props.banner.label && (
        <a
          className="banner-glass-link"
          href={`https://${props.banner.link}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {props.banner.label}
        </a>
      )}
    </Box>
  )
}

export default Banner;
