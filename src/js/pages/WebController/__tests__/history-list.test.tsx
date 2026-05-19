import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { HistoryList, type HistoryEntry } from '../history-list';

jest.mock('@sikhi-ui/core', () => ({
  Badge: ({ children, variant, size: _s, shape: _sh, className }: any) => (
    <span data-testid="badge" data-variant={variant} className={className}>
      {children}
    </span>
  ),
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: {
    CONTROLLER_HISTORY_ITEM_CLICKED: 'controller_history_item_clicked',
  },
}));

const { clickEvent } = jest.requireMock('@/util/analytics');

const buildItems = (): HistoryEntry[] => [
  { id: 1, type: 'shabad', label: 'jpu jI swihbu', addedAt: 1 },
  { id: 2, type: 'bani', label: 'jpu', addedAt: 2 },
  { id: 3, type: 'ceremony', label: 'AnMd kwrj', addedAt: 3 },
];

describe('HistoryList', () => {
  beforeEach(() => clickEvent.mockClear());

  it('renders the empty state when items is empty', () => {
    render(<HistoryList items={[]} />);
    expect(screen.getByText(/No recent shabads or banis yet/i)).toBeInTheDocument();
    expect(screen.queryByTestId('badge')).not.toBeInTheDocument();
  });

  it('renders one row per entry with the gurmukhi label', () => {
    render(<HistoryList items={buildItems()} />);
    expect(screen.getByText('jpu jI swihbu')).toBeInTheDocument();
    expect(screen.getByText('jpu')).toBeInTheDocument();
    expect(screen.getByText('AnMd kwrj')).toBeInTheDocument();
  });

  it('uses the right badge variant for each entry type', () => {
    render(<HistoryList items={buildItems()} />);
    const badges = screen.getAllByTestId('badge');
    expect(badges[0]).toHaveAttribute('data-variant', 'default');
    expect(badges[0]).toHaveTextContent('Shabad');
    expect(badges[1]).toHaveAttribute('data-variant', 'secondary');
    expect(badges[1]).toHaveTextContent('Bani');
    expect(badges[2]).toHaveAttribute('data-variant', 'warning');
    expect(badges[2]).toHaveTextContent('Ceremony');
  });

  it('clicking a shabad row fires onShabadOpen with the id', () => {
    const onShabadOpen = jest.fn();
    render(<HistoryList items={buildItems()} onShabadOpen={onShabadOpen} />);
    fireEvent.click(screen.getByText('jpu jI swihbu'));
    expect(onShabadOpen).toHaveBeenCalledWith(1);
  });

  it('clicking a bani row fires onBaniSelect, not the others', () => {
    const onShabadOpen = jest.fn();
    const onBaniSelect = jest.fn();
    const onCeremonySelect = jest.fn();
    render(
      <HistoryList
        items={buildItems()}
        onShabadOpen={onShabadOpen}
        onBaniSelect={onBaniSelect}
        onCeremonySelect={onCeremonySelect}
      />
    );
    fireEvent.click(screen.getByText('jpu'));
    expect(onBaniSelect).toHaveBeenCalledWith(2);
    expect(onShabadOpen).not.toHaveBeenCalled();
    expect(onCeremonySelect).not.toHaveBeenCalled();
  });

  it('clicking a ceremony row fires onCeremonySelect with the id', () => {
    const onCeremonySelect = jest.fn();
    render(<HistoryList items={buildItems()} onCeremonySelect={onCeremonySelect} />);
    fireEvent.click(screen.getByText('AnMd kwrj'));
    expect(onCeremonySelect).toHaveBeenCalledWith(3);
  });

  it('calls onClose after any selection', () => {
    const onClose = jest.fn();
    render(
      <HistoryList
        items={buildItems()}
        onShabadOpen={() => {}}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('jpu jI swihbu'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('is a no-op when an entry has an unknown type (defensive branch)', () => {
    const onShabadOpen = jest.fn();
    const onBaniSelect = jest.fn();
    const onCeremonySelect = jest.fn();
    const items = [
      { id: 99, type: 'mystery' as any, label: 'X', addedAt: 1 },
    ];
    render(
      <HistoryList
        items={items}
        onShabadOpen={onShabadOpen}
        onBaniSelect={onBaniSelect}
        onCeremonySelect={onCeremonySelect}
      />
    );
    fireEvent.click(screen.getByText('X'));
    expect(onShabadOpen).not.toHaveBeenCalled();
    expect(onBaniSelect).not.toHaveBeenCalled();
    expect(onCeremonySelect).not.toHaveBeenCalled();
  });

  it('does not throw when no handler is provided for the clicked type', () => {
    render(<HistoryList items={buildItems()} />);
    expect(() => fireEvent.click(screen.getByText('jpu'))).not.toThrow();
    expect(() => fireEvent.click(screen.getByText('jpu jI swihbu'))).not.toThrow();
    expect(() => fireEvent.click(screen.getByText('AnMd kwrj'))).not.toThrow();
  });

  it('emits a shabad payload to the socket when a shabad row is clicked', () => {
    const emit = jest.fn();
    render(
      <HistoryList items={buildItems()} socket={{ emit }} controllerPin={4321} />,
    );
    fireEvent.click(screen.getByText('jpu jI swihbu'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: 4321,
      shabadId: 1,
    });
  });

  it('emits a bani payload to the socket when a bani row is clicked', () => {
    const emit = jest.fn();
    render(
      <HistoryList items={buildItems()} socket={{ emit }} controllerPin={4321} />,
    );
    fireEvent.click(screen.getByText('jpu'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'bani',
      pin: 4321,
      baniId: 2,
    });
  });

  it('emits a ceremony payload to the socket when a ceremony row is clicked', () => {
    const emit = jest.fn();
    render(
      <HistoryList items={buildItems()} socket={{ emit }} controllerPin={4321} />,
    );
    fireEvent.click(screen.getByText('AnMd kwrj'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'ceremony',
      pin: 4321,
      ceremonyId: 3,
    });
  });

  it('does not emit anything when socket is null', () => {
    const onShabadOpen = jest.fn();
    render(
      <HistoryList
        items={buildItems()}
        socket={null}
        controllerPin={1}
        onShabadOpen={onShabadOpen}
      />,
    );
    expect(() => fireEvent.click(screen.getByText('jpu jI swihbu'))).not.toThrow();
    expect(onShabadOpen).toHaveBeenCalledWith(1);
  });

  it('emits CONTROLLER_HISTORY_ITEM_CLICKED with type:id label when a row is clicked', () => {
    render(<HistoryList items={buildItems()} />);
    fireEvent.click(screen.getByText('jpu jI swihbu'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_history_item_clicked',
      label: 'shabad:1',
    });
  });

  it('emits the matching ceremony label for a ceremony row', () => {
    render(<HistoryList items={buildItems()} />);
    fireEvent.click(screen.getByText('AnMd kwrj'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_history_item_clicked',
      label: 'ceremony:3',
    });
  });
});
