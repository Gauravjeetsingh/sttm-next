import React from 'react';
import { render, fireEvent, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import ControllerShabad, { type ControllerVerse } from '../shabad';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  GurbaniVerseList: ({ verses, onVerseClick, highlight }: any) => (
    <ul data-testid="verse-list" data-highlight={highlight ?? ''}>
      {(verses ?? []).map((v: any) => (
        <li
          key={v.verseId}
          data-testid={`verse-${v.verseId}`}
          onClick={() => onVerseClick(v.verseId)}
        >
          {v.gurmukhi}
        </li>
      ))}
      <button
        data-testid="stale-verse-trigger"
        onClick={() => onVerseClick(99999)}
      >
        stale
      </button>
    </ul>
  ),
}));

const VERSES = ([
  { verseId: 100, shabadId: 5, gurmukhi: 'A' },
  { verseId: 101, shabadId: 5, gurmukhi: 'B' },
  { verseId: 102, shabadId: 5, gurmukhi: 'C' },
] as unknown as ControllerVerse[]);

const buildSocket = () => {
  const handlers: Record<string, ((d: any) => void)[]> = {};
  return {
    emit: jest.fn(),
    on: jest.fn((evt: string, cb: (d: any) => void) => {
      (handlers[evt] = handlers[evt] || []).push(cb);
    }),
    fire: (evt: string, payload: any) => {
      (handlers[evt] || []).forEach((cb) => cb(payload));
    },
  };
};

describe('ControllerShabad', () => {
  it('emits a shabad payload when a verse is clicked', () => {
    const socket = buildSocket();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={4321}
        resultType="shabad"
      />
    );
    fireEvent.click(screen.getByTestId('verse-101'));
    expect(socket.emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: 4321,
      ceremonyId: null,
      baniId: null,
      shabadId: 5,
      verseId: 101,
      lineCount: 2,
    });
  });

  it('emits a bani payload with baniId when baniInfo is present', () => {
    const socket = buildSocket();
    render(
      <ControllerShabad
        data={{ verses: VERSES, baniInfo: { baniID: 9 } }}
        socket={socket as any}
        controllerPin={1}
        resultType="bani"
      />
    );
    fireEvent.click(screen.getByTestId('verse-100'));
    expect(socket.emit).toHaveBeenCalledWith(
      'data',
      expect.objectContaining({
        type: 'bani',
        baniId: 9,
        ceremonyId: null,
        shabadId: 5,
        verseId: 100,
        lineCount: 1,
      })
    );
  });

  it('emits a ceremony payload with ceremonyId when ceremonyInfo is present', () => {
    const socket = buildSocket();
    render(
      <ControllerShabad
        data={{ verses: VERSES, ceremonyInfo: { ceremonyID: 3 } }}
        socket={socket as any}
        controllerPin={1}
        resultType="ceremony"
      />
    );
    fireEvent.click(screen.getByTestId('verse-102'));
    expect(socket.emit).toHaveBeenCalledWith(
      'data',
      expect.objectContaining({
        type: 'ceremony',
        ceremonyId: 3,
        baniId: null,
        verseId: 102,
        lineCount: 3,
      })
    );
  });

  it('calls onActiveVerseChange after clicking a verse', () => {
    const socket = buildSocket();
    const onActiveVerseChange = jest.fn();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
        onActiveVerseChange={onActiveVerseChange}
      />
    );
    fireEvent.click(screen.getByTestId('verse-101'));
    expect(onActiveVerseChange).toHaveBeenCalledWith(101);
  });

  it('uses the highlight prop as the initial active verse', () => {
    const socket = buildSocket();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
        highlight={101}
      />
    );
    expect(screen.getByTestId('verse-list')).toHaveAttribute('data-highlight', '101');
  });

  it('updates the highlight on incoming socket data with verseChange + highlight', () => {
    const socket = buildSocket();
    const onActiveVerseChange = jest.fn();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
        onActiveVerseChange={onActiveVerseChange}
      />
    );
    act(() => {
      socket.fire('data', { host: 'sttm-desktop', verseChange: true, highlight: 102 });
    });
    expect(screen.getByTestId('verse-list')).toHaveAttribute('data-highlight', '102');
    expect(onActiveVerseChange).toHaveBeenCalledWith(102);
  });

  it('ignores incoming socket data from sttm-web (own emits)', () => {
    const socket = buildSocket();
    const onActiveVerseChange = jest.fn();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
        onActiveVerseChange={onActiveVerseChange}
      />
    );
    act(() => {
      socket.fire('data', { host: 'sttm-web', verseChange: true, highlight: 102 });
    });
    expect(onActiveVerseChange).not.toHaveBeenCalled();
  });

  it('does nothing when clicking a verseId not in the verses array', () => {
    const socket = buildSocket();
    const onActiveVerseChange = jest.fn();
    render(
      <ControllerShabad
        data={{ verses: VERSES }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
        onActiveVerseChange={onActiveVerseChange}
      />
    );
    fireEvent.click(screen.getByTestId('stale-verse-trigger'));
    expect(socket.emit).not.toHaveBeenCalled();
    expect(onActiveVerseChange).not.toHaveBeenCalled();
  });

  it('does nothing when verses is undefined and a stale click fires', () => {
    const socket = buildSocket();
    render(
      <ControllerShabad
        data={{ verses: undefined as any }}
        socket={socket as any}
        controllerPin={1}
        resultType="shabad"
      />
    );
    fireEvent.click(screen.getByTestId('stale-verse-trigger'));
    expect(socket.emit).not.toHaveBeenCalled();
  });

  it('does not register a socket listener when socket is null', () => {
    expect(() =>
      render(
        <ControllerShabad
          data={{ verses: VERSES }}
          socket={null}
          controllerPin={1}
          resultType="shabad"
        />
      )
    ).not.toThrow();
  });
});
