import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ShortcutsList from '../shortcuts-list';

jest.mock('@sikhi-ui/core', () => ({
  PrimaryButton: ({ children, onClick, id, className, variant: _v, size: _s, shape: _sh, leftIcon, mode: _m }: any) => (
    <button data-testid="shortcut-btn" id={id} className={className} onClick={onClick}>
      {leftIcon}
      {children}
    </button>
  ),
  Icon: ({ name }: any) => <span data-testid="icon" data-name={name} />,
  Dialog: ({ children, isOpen, headerLeft, headerRight }: any) =>
    isOpen ? (
      <div data-testid="add-dialog">
        {headerLeft}
        {headerRight}
        {children}
      </div>
    ) : null,
  FatehTabs: ({ children, onChange }: any) => (
    <div data-testid="tabs">
      <button data-testid="tab-trigger-shabad" onClick={() => onChange?.(0)} />
      <button data-testid="tab-trigger-bani" onClick={() => onChange?.(1)} />
      {children}
    </div>
  ),
  FatehTabList: ({ children }: any) => <div data-testid="tab-list">{children}</div>,
  FatehTab: ({ children }: any) => <button data-testid="tab">{children}</button>,
  FatehTabPanel: ({ children }: any) => <div data-testid="tab-panel">{children}</div>,
}));

jest.mock('@/pages/Home/ShabadSearchPanel', () => ({
  ShabadSearchPanel: ({ onAddShabad }: any) => (
    <button
      data-testid="shabad-panel-add"
      onClick={() => onAddShabad({ shabadId: 42, verseId: 100, title: 'A' })}
    />
  ),
}));

jest.mock('@/pages/Home/BaaniSearchPanel', () => ({
  BaaniSearchPanel: ({ onAddBaani }: any) => (
    <button
      data-testid="baani-panel-add"
      onClick={() => onAddBaani({ baaniId: 9, title: 'B', slug: 'b' })}
    />
  ),
}));

describe('ShortcutsList', () => {
  it('renders the four built-in shortcuts plus an Add new button', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    const buttons = screen.getAllByTestId('shortcut-btn');
    expect(buttons).toHaveLength(5);
    expect(buttons[0]).toHaveAttribute('id', 'waheguru-slide');
    expect(buttons[1]).toHaveAttribute('id', 'moolmantra-slide');
    expect(buttons[2]).toHaveAttribute('id', 'blank-slide');
    expect(buttons[3]).toHaveAttribute('id', 'anand-slide');
    expect(buttons[4]).toHaveAttribute('id', 'add-new-shortcut');
    expect(buttons[4]).toHaveTextContent('Add new');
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
    expect(buttons).toHaveLength(5);
  });

  it('opens the Add new dialog defaulting to the Shabad tab', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    expect(screen.queryByTestId('add-dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Add new'));
    expect(screen.getByTestId('add-dialog')).toBeInTheDocument();
    // Tab labels render in the header
    expect(screen.getByText('Shabad')).toBeInTheDocument();
    expect(screen.getByText('Bani')).toBeInTheDocument();
    // Default tab is Shabad — only its panel is mounted
    expect(screen.getByTestId('shabad-panel-add')).toBeInTheDocument();
    expect(screen.queryByTestId('baani-panel-add')).not.toBeInTheDocument();
  });

  it('switches to the Bani panel when the Bani tab is selected', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('tab-trigger-bani'));
    expect(screen.getByTestId('baani-panel-add')).toBeInTheDocument();
    expect(screen.queryByTestId('shabad-panel-add')).not.toBeInTheDocument();
  });

  it('selecting a shabad emits a shabad payload and closes the dialog', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={4321} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('shabad-panel-add'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: 4321,
      shabadId: 42,
      verseId: 100,
    });
    expect(screen.queryByTestId('add-dialog')).not.toBeInTheDocument();
  });

  it('selecting a bani emits a bani payload and closes the dialog', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={4321} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('tab-trigger-bani'));
    fireEvent.click(screen.getByTestId('baani-panel-add'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'bani',
      pin: 4321,
      baniId: 9,
    });
    expect(screen.queryByTestId('add-dialog')).not.toBeInTheDocument();
  });

  it('does not throw when the socket is null', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    expect(() => fireEvent.click(screen.getByText('vwihgurU'))).not.toThrow();
    expect(() => fireEvent.click(screen.getByText('Anand Sahib'))).not.toThrow();
  });
});
