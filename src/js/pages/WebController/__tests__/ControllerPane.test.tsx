import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ControllerPane from '../ControllerPane';
import { type GurbaniVerse } from '@khalisfoundation/sikhi-ui';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  GurbaniVerseList: ({ verses, fontSize }: any) => (
    <ul data-testid="verse-list" data-font-size={fontSize}>
      {verses.map((v: any) => (
        <li key={v.verseId} data-testid={`verse-${v.verseId}`}>
          {v.gurmukhi}
        </li>
      ))}
    </ul>
  ),
  Icon: ({ name, className }: any) => (
    <span data-testid="icon" data-name={name} className={className} />
  ),
  PrimaryButton: ({ children, onClick, ...rest }: any) => (
    <button data-testid="cog-btn" onClick={onClick} {...rest}>
      {children}
    </button>
  ),
  Tooltip: ({ children, content }: any) => (
    <div data-testid="tooltip">
      {children}
      <div data-testid="tooltip-content">{content}</div>
    </div>
  ),
}));

jest.mock('@/components/ShabadControls', () => {
  const Mock = (props: any) => (
    <div
      data-testid="shabad-controls"
      data-is-bani={props.isBaniController ? 'true' : 'false'}
    />
  );
  Mock.displayName = 'MockShabadControls';
  return { __esModule: true, default: Mock };
});

const VERSES = ([
  { verseId: 100, gurmukhi: 'A' },
  { verseId: 101, gurmukhi: 'B' },
  { verseId: 102, gurmukhi: 'C' },
] as unknown as GurbaniVerse[]);

describe('ControllerPane', () => {
  it('renders the highlighted verse only', () => {
    render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 101 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    expect(screen.queryByTestId('verse-100')).not.toBeInTheDocument();
    expect(screen.getByTestId('verse-101')).toBeInTheDocument();
    expect(screen.queryByTestId('verse-102')).not.toBeInTheDocument();
  });

  it('falls back to the first verse when no highlight matches', () => {
    render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 999 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    expect(screen.getByTestId('verse-100')).toBeInTheDocument();
  });

  it('renders nothing in place of the verse list when shabadData is null', () => {
    render(
      <ControllerPane
        shabadData={null}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    expect(screen.queryByTestId('verse-list')).not.toBeInTheDocument();
  });

  it('forwards fontSize to GurbaniVerseList (default 2, override respected)', () => {
    const { rerender } = render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    expect(screen.getByTestId('verse-list')).toHaveAttribute('data-font-size', '2');

    rerender(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
        fontSize={1.125}
      />
    );
    expect(screen.getByTestId('verse-list')).toHaveAttribute('data-font-size', '1.125');
  });

  it('renders ShabadControls inside the cog tooltip with isBaniController', () => {
    render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={{ darkMode: true }}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    const controls = screen.getByTestId('shabad-controls');
    expect(controls).toHaveAttribute('data-is-bani', 'true');
  });

  it('uses the cog icon and applies the compactIcon size override', () => {
    const { rerender } = render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
      />
    );
    expect(screen.getByTestId('icon')).toHaveAttribute('data-name', 'cog-four-solid');
    expect(screen.getByTestId('icon').className).toMatch(/sui-icon--lg/);

    rerender(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
        compactIcon
      />
    );
    expect(screen.getByTestId('icon').className).toMatch(/sui-icon--base/);
  });

  it('applies an extra className to the wrapper', () => {
    const { container } = render(
      <ControllerPane
        shabadData={{ verses: VERSES, highlight: 100 }}
        desktopSettings={null}
        updateSettings={() => {}}
        shabadControlsProps={{}}
        className="custom-pane"
      />
    );
    expect(container.firstChild).toHaveClass('controller-pane');
    expect(container.firstChild).toHaveClass('custom-pane');
  });
});
