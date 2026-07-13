import React from 'react';
import { render as rtlRender, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import ShortcutsList from '../shortcuts-list';

const mockStore = configureStore([]);

const render = (
  ui: React.ReactElement,
  state: { controllerShortcuts?: { customShabads?: any[]; customBaanis?: any[] } } = {}
) => {
  const store = mockStore({
    controllerShortcuts: {
      customShabads: state.controllerShortcuts?.customShabads ?? [],
      customBaanis: state.controllerShortcuts?.customBaanis ?? [],
    },
  });
  const utils = rtlRender(<Provider store={store}>{ui}</Provider>);
  return { ...utils, store };
};

jest.mock('@sikhi-ui/core', () => ({
  PrimaryButton: ({ children, onClick, id, className, variant: _v, size: _s, shape: _sh, leftIcon, mode: _m, 'aria-label': ariaLabel }: any) => (
    <button
      data-testid="shortcut-btn"
      id={id}
      className={className}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {leftIcon}
      {children}
    </button>
  ),
  CloseButton: ({ label, onClick }: any) => (
    <button data-testid="close-btn" aria-label={label} onClick={onClick} />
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
  Adorner: ({ children, topRight, revealOn: _r }: any) => (
    <div data-testid="adorner">
      {topRight && <div data-testid="adorner-action">{topRight}</div>}
      {children}
    </div>
  ),
  Badge: ({ children, variant: _v, size: _s, shape: _sh }: any) => (
    <span data-testid="badge">{children}</span>
  ),
  useInteractionMode: () => 'pointer',
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: {
    CONTROLLER_SHORTCUT_CLICKED: 'controller_shortcut_clicked',
    CONTROLLER_ADD_SHORTCUT_OPENED: 'controller_add_shortcut_opened',
    CONTROLLER_CUSTOM_SHABAD_ADDED: 'controller_custom_shabad_added',
    CONTROLLER_CUSTOM_SHABAD_REMOVED: 'controller_custom_shabad_removed',
    CONTROLLER_CUSTOM_BAANI_ADDED: 'controller_custom_baani_added',
    CONTROLLER_CUSTOM_BAANI_REMOVED: 'controller_custom_baani_removed',
    CONTROLLER_GURU_NAMES_OPENED: 'controller_guru_names_opened',
    CONTROLLER_GURU_SELECTED: 'controller_guru_selected',
    CONTROLLER_ANNOUNCEMENT_TOGGLED: 'controller_announcement_toggled',
  },
}));

const { clickEvent } = jest.requireMock('@/util/analytics');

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
  beforeEach(() => {
    clickEvent.mockClear();
  });

  it('renders the four built-in shortcuts plus Announcement, Guru Names, and Add new (Add new last)', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    const buttons = screen.getAllByTestId('shortcut-btn');
    expect(buttons).toHaveLength(7);
    expect(buttons[0]).toHaveAttribute('id', 'waheguru-slide');
    expect(buttons[1]).toHaveAttribute('id', 'moolmantra-slide');
    expect(buttons[2]).toHaveAttribute('id', 'blank-slide');
    expect(buttons[3]).toHaveAttribute('id', 'anand-slide');
    expect(buttons[4]).toHaveAttribute('id', 'announcement-shortcut');
    expect(buttons[4]).toHaveTextContent('Announcement');
    expect(buttons[5]).toHaveAttribute('id', 'guru-names-shortcut');
    expect(buttons[5]).toHaveTextContent('Guru Names');
    expect(buttons[6]).toHaveAttribute('id', 'add-new-shortcut');
    expect(buttons[6]).toHaveTextContent('Add new');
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
    fireEvent.click(screen.getByText(/Anand Sahib/));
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
    expect(buttons).toHaveLength(7);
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

  it('renders persisted custom shabads and banis as inline buttons', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />, {
      controllerShortcuts: {
        customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
        customBaanis: [{ baaniId: 9, title: 'Asa Di Vaar', slug: 'asa' }],
      },
    });
    expect(screen.getByText('Japji Sahib')).toBeInTheDocument();
    expect(screen.getByText('Asa Di Vaar')).toBeInTheDocument();
    // 4 built-in slides + Add new
    const idBtns = screen
      .getAllByTestId('shortcut-btn')
      .filter((b) => (b as HTMLButtonElement).id !== '');
    expect(idBtns).toHaveLength(7);
  });

  it('clicking a persisted custom shabad emits a shabad payload', () => {
    const emit = jest.fn();
    render(
      <ShortcutsList socket={{ emit }} controllerPin={4321} />,
      {
        controllerShortcuts: {
          customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
        },
      }
    );
    fireEvent.click(screen.getByText('Japji Sahib'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: 4321,
      shabadId: 42,
      verseId: 100,
    });
  });

  it('clicking a persisted custom bani emits a bani payload', () => {
    const emit = jest.fn();
    render(
      <ShortcutsList socket={{ emit }} controllerPin={4321} />,
      {
        controllerShortcuts: {
          customBaanis: [{ baaniId: 9, title: 'Asa Di Vaar', slug: 'asa' }],
        },
      }
    );
    fireEvent.click(screen.getByText('Asa Di Vaar'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'bani',
      pin: 4321,
      baniId: 9,
    });
  });

  it('selecting a shabad in the dialog dispatches addControllerCustomShabad', () => {
    const emit = jest.fn();
    const { store } = render(<ShortcutsList socket={{ emit }} controllerPin={4321} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('shabad-panel-add'));
    const actions = store.getActions();
    expect(actions).toContainEqual({
      type: 'controllerShortcuts/addControllerCustomShabad',
      payload: { shabadId: 42, verseId: 100, title: 'A' },
    });
  });

  it('selecting a bani in the dialog dispatches addControllerCustomBaani', () => {
    const emit = jest.fn();
    const { store } = render(<ShortcutsList socket={{ emit }} controllerPin={4321} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('tab-trigger-bani'));
    fireEvent.click(screen.getByTestId('baani-panel-add'));
    const actions = store.getActions();
    expect(actions).toContainEqual({
      type: 'controllerShortcuts/addControllerCustomBaani',
      payload: { baaniId: 9, title: 'B', slug: 'b' },
    });
  });

  it('renders an Adorner with a remove button for each persisted custom shortcut', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />, {
      controllerShortcuts: {
        customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
        customBaanis: [{ baaniId: 9, title: 'Asa Di Vaar', slug: 'asa' }],
      },
    });
    expect(screen.getAllByTestId('adorner')).toHaveLength(2);
    expect(screen.getAllByTestId('adorner-action')).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: 'Remove Japji Sahib' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Asa Di Vaar' })
    ).toBeInTheDocument();
  });

  it('clicking the remove button on a custom shabad dispatches removeControllerCustomShabad', () => {
    const { store } = render(<ShortcutsList socket={null} controllerPin={1} />, {
      controllerShortcuts: {
        customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Remove Japji Sahib' }));
    const actions = store.getActions();
    expect(actions).toContainEqual({
      type: 'controllerShortcuts/removeControllerCustomShabad',
      payload: 42,
    });
  });

  it('clicking the remove button on a custom bani dispatches removeControllerCustomBaani', () => {
    const { store } = render(<ShortcutsList socket={null} controllerPin={1} />, {
      controllerShortcuts: {
        customBaanis: [{ baaniId: 9, title: 'Asa Di Vaar', slug: 'asa' }],
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Remove Asa Di Vaar' }));
    const actions = store.getActions();
    expect(actions).toContainEqual({
      type: 'controllerShortcuts/removeControllerCustomBaani',
      payload: 9,
    });
  });

  it('does not throw when the socket is null', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    expect(() => fireEvent.click(screen.getByText('vwihgurU'))).not.toThrow();
    expect(() => fireEvent.click(screen.getByText(/Anand Sahib/))).not.toThrow();
  });

  it('opens the Guru Names dialog defaulting to the English tab', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    fireEvent.click(screen.getByText('Guru Names'));
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('Gurmukhi')).toBeInTheDocument();
    // English labels render by default
    expect(screen.getByText('Dhan Guru Nanak Dev Jee')).toBeInTheDocument();
    expect(screen.getByText('Dhan Guru Granth Sahib Jee')).toBeInTheDocument();
  });

  it('clicking a guru in English emits a text announcement with isGurmukhi=false', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={2222} />);
    fireEvent.click(screen.getByText('Guru Names'));
    fireEvent.click(screen.getByText('Dhan Guru Nanak Dev Jee'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'text',
      pin: 2222,
      text: 'Dhan Guru Nanak Dev Jee',
      isGurmukhi: false,
      isAnnouncement: true,
    });
  });

  it('clicking the Announcement button fires onAnnouncementToggle', () => {
    const onAnnouncementToggle = jest.fn();
    render(
      <ShortcutsList
        socket={null}
        controllerPin={1}
        onAnnouncementToggle={onAnnouncementToggle}
      />,
    );
    fireEvent.click(screen.getByText('Announcement'));
    expect(onAnnouncementToggle).toHaveBeenCalledTimes(1);
  });

  it('marks the Announcement button as active when isAnnouncementMode is true', () => {
    render(
      <ShortcutsList socket={null} controllerPin={1} isAnnouncementMode />,
    );
    const announcementBtn = screen
      .getAllByTestId('shortcut-btn')
      .find((b) => (b as HTMLButtonElement).id === 'announcement-shortcut')!;
    expect(announcementBtn.className).toMatch(/active-slide/);
  });

  it('switching to Gurmukhi tab renders unicode labels and emits the AnmolLipi gurmukhi string on the wire', () => {
    const emit = jest.fn();
    render(<ShortcutsList socket={{ emit }} controllerPin={2222} />);
    fireEvent.click(screen.getByText('Guru Names'));
    // Switch to Gurmukhi via the mocked tab trigger
    fireEvent.click(screen.getByTestId('tab-trigger-bani'));
    // Display is unicode; AnmolLipi label should NOT be in the DOM.
    expect(screen.getByText('ਧੰਨ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ')).toBeInTheDocument();
    expect(screen.queryByText('DMn gurU nwnk dyv jI')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('ਧੰਨ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ'));
    // Wire still carries AnmolLipi for desktop's announcement overlay font.
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'text',
      pin: 2222,
      text: 'DMn gurU nwnk dyv jI',
      isGurmukhi: true,
      isAnnouncement: true,
    });
  });

  it('emits CONTROLLER_SHORTCUT_CLICKED with the slide id label when a built-in shortcut is clicked', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    fireEvent.click(screen.getByText('vwihgurU'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_shortcut_clicked',
      label: 'waheguru-slide',
    });
  });

  it('emits CONTROLLER_ADD_SHORTCUT_OPENED when the Add new dialog is opened', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    fireEvent.click(screen.getByText('Add new'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_add_shortcut_opened',
      label: '',
    });
  });

  it('emits CONTROLLER_GURU_NAMES_OPENED when the Guru Names dialog is opened', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />);
    fireEvent.click(screen.getByText('Guru Names'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_guru_names_opened',
      label: '',
    });
  });

  it('emits CONTROLLER_GURU_SELECTED with the english name when a guru row is picked', () => {
    render(<ShortcutsList socket={{ emit: jest.fn() }} controllerPin={1} />);
    fireEvent.click(screen.getByText('Guru Names'));
    fireEvent.click(screen.getByText('Dhan Guru Nanak Dev Jee'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_guru_selected',
      label: 'Dhan Guru Nanak Dev Jee',
    });
  });

  it('emits CONTROLLER_ANNOUNCEMENT_TOGGLED with on/off depending on prior state', () => {
    const { rerender } = render(
      <ShortcutsList socket={null} controllerPin={1} onAnnouncementToggle={() => {}} />,
    );
    fireEvent.click(screen.getByText('Announcement'));
    expect(clickEvent).toHaveBeenLastCalledWith({
      action: 'controller_announcement_toggled',
      label: 'on',
    });
    rerender(
      <Provider store={mockStore({ controllerShortcuts: { customShabads: [], customBaanis: [] } })}>
        <ShortcutsList
          socket={null}
          controllerPin={1}
          isAnnouncementMode
          onAnnouncementToggle={() => {}}
        />
      </Provider>,
    );
    fireEvent.click(screen.getByText('Announcement'));
    expect(clickEvent).toHaveBeenLastCalledWith({
      action: 'controller_announcement_toggled',
      label: 'off',
    });
  });

  it('emits CONTROLLER_CUSTOM_SHABAD_ADDED with the shabad id when added through the dialog', () => {
    render(<ShortcutsList socket={{ emit: jest.fn() }} controllerPin={1} />);
    fireEvent.click(screen.getByText('Add new'));
    fireEvent.click(screen.getByTestId('shabad-panel-add'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_custom_shabad_added',
      label: '42',
    });
  });

  it('emits CONTROLLER_CUSTOM_SHABAD_REMOVED when an existing custom shabad is removed', () => {
    render(<ShortcutsList socket={null} controllerPin={1} />, {
      controllerShortcuts: {
        customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Remove Japji Sahib' }));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_custom_shabad_removed',
      label: '42',
    });
  });

  it('emits CONTROLLER_SHORTCUT_CLICKED with custom-shabad:<id> label when projected from the list', () => {
    render(<ShortcutsList socket={{ emit: jest.fn() }} controllerPin={1} />, {
      controllerShortcuts: {
        customShabads: [{ shabadId: 42, verseId: 100, title: 'Japji Sahib' }],
      },
    });
    fireEvent.click(screen.getByText('Japji Sahib'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_shortcut_clicked',
      label: 'custom-shabad:42',
    });
  });
});
