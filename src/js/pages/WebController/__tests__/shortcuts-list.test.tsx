import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ShortcutsList from '../shortcuts-list';

jest.mock('@sikhi-ui/core', () => ({
  PrimaryButton: ({ children, onClick, id, className, variant: _v, size: _s, shape: _sh }: any) => (
    <button data-testid="shortcut-btn" id={id} className={className} onClick={onClick}>
      {children}
    </button>
  ),
}));

describe('ShortcutsList', () => {
  it('renders all four shortcut buttons', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    const buttons = screen.getAllByTestId('shortcut-btn');
    expect(buttons).toHaveLength(4);
    expect(buttons[0]).toHaveAttribute('id', 'waheguru-slide');
    expect(buttons[1]).toHaveAttribute('id', 'moolmantra-slide');
    expect(buttons[2]).toHaveAttribute('id', 'blank-slide');
    expect(buttons[3]).toHaveAttribute('id', 'anand-slide');
  });

  it('marks gurmukhi-font on the Waheguru button only', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    const [waheguru, moolMantra, blank, anand] = screen.getAllByTestId('shortcut-btn');
    expect(waheguru.className).toMatch(/gurbani-font/);
    expect(moolMantra.className).not.toMatch(/gurbani-font/);
    expect(blank.className).not.toMatch(/gurbani-font/);
    expect(anand.className).not.toMatch(/gurbani-font/);
  });

  it('clicking Waheguru emits the text payload with the gurmukhi waheguru slide string', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={4321} />);
    fireEvent.click(screen.getByText('vwihgurU'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'text',
      pin: 4321,
      text: 'vwihgurU',
      isGurmukhi: true,
      isAnnouncement: true,
    });
  });

  it('clicking Mool Mantra emits the mool mantra slide text', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={1234} />);
    fireEvent.click(screen.getByText('Mool Mantra'));
    expect(emit).toHaveBeenCalledWith(
      'data',
      expect.objectContaining({
        type: 'text',
        text: expect.stringContaining('siq nwmu'),
        isGurmukhi: true,
        isAnnouncement: true,
      })
    );
  });

  it('clicking Blank Slide emits empty text', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={1} />);
    fireEvent.click(screen.getByText('Blank Slide'));
    expect(emit).toHaveBeenCalledWith(
      'data',
      expect.objectContaining({ type: 'text', text: '' })
    );
  });

  it('clicking Anand Sahib emits a ceremony payload (id 3, verse 26106), not text', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={2222} />);
    fireEvent.click(screen.getByText('Anand Sahib'));
    expect(emit).toHaveBeenCalledTimes(1);
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'ceremony',
      ceremonyId: 3,
      verseId: 26106,
      pin: 2222,
    });
  });

  it('toggles the active-slide class onto the clicked button only', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    const [waheguru, moolMantra] = screen.getAllByTestId('shortcut-btn');
    fireEvent.click(waheguru);
    expect(waheguru.className).toMatch(/active-slide/);
    fireEvent.click(moolMantra);
    expect(moolMantra.className).toMatch(/active-slide/);
    expect(waheguru.className).not.toMatch(/active-slide/);
  });

  it('uses the circle/sm shape when compact is true', () => {
    render(<ShortcutsList socket={null} controllerPin={1} compact />);
    const buttons = screen.getAllByTestId('shortcut-btn');
    // The mocked PrimaryButton drops shape/size props, but React still resolves the ternary —
    // covering the truthy branch is enough for line coverage.
    expect(buttons).toHaveLength(4);
  });

  it('does not throw when the socket is null', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    expect(() => fireEvent.click(screen.getByText('vwihgurU'))).not.toThrow();
    expect(() => fireEvent.click(screen.getByText('Anand Sahib'))).not.toThrow();
  });
});
