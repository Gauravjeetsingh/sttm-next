import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AnnouncementComposer } from '../announcement-composer';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, onClick, disabled, className }: any) => (
    <button
      data-testid="present-btn"
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      {children}
    </button>
  ),
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: {
    CONTROLLER_ANNOUNCEMENT_PRESENTED: 'controller_announcement_presented',
  },
}));

const { clickEvent } = jest.requireMock('@/util/analytics');

describe('AnnouncementComposer', () => {
  beforeEach(() => clickEvent.mockClear());

  it('renders the title, textarea, and a disabled Present button by default', () => {
    render(<AnnouncementComposer onPresent={jest.fn()} />);
    expect(screen.getByText('Add custom announcement')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Type your announcement...')).toBeInTheDocument();
    expect(screen.getByTestId('present-btn')).toBeDisabled();
  });

  it('enables Present once the textarea has non-empty content', () => {
    render(<AnnouncementComposer onPresent={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText('Type your announcement...'), {
      target: { value: 'Langar is ready' },
    });
    expect(screen.getByTestId('present-btn')).not.toBeDisabled();
  });

  it('Present calls onPresent with the typed text and emits the analytics event', () => {
    const onPresent = jest.fn();
    render(<AnnouncementComposer onPresent={onPresent} />);
    fireEvent.change(screen.getByPlaceholderText('Type your announcement...'), {
      target: { value: 'Langar is ready' },
    });
    fireEvent.click(screen.getByTestId('present-btn'));
    expect(onPresent).toHaveBeenCalledWith('Langar is ready');
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_announcement_presented',
      label: '15',
    });
  });

  it('does not fire onPresent or analytics when the textarea is whitespace-only', () => {
    const onPresent = jest.fn();
    render(<AnnouncementComposer onPresent={onPresent} />);
    fireEvent.change(screen.getByPlaceholderText('Type your announcement...'), {
      target: { value: '    ' },
    });
    fireEvent.click(screen.getByTestId('present-btn'));
    expect(onPresent).not.toHaveBeenCalled();
    expect(clickEvent).not.toHaveBeenCalled();
  });
});
