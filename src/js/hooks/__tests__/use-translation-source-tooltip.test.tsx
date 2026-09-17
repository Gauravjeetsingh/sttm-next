import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { TranslationSourceTooltip } from '@/components/Baani/TranslationSourceTooltip';
import { useTranslationSourceTooltip } from '../use-translation-source-tooltip';

// A translation block as the stylesheet leaves it: the source name on a
// custom property, and (stubbed, since jsdom lays nothing out) one line of
// text running from x=100 to x=300 at y=50..70, 20px type.
const Harness: React.FC = () => {
  const { tooltip, handlers } = useTranslationSourceTooltip();
  return (
    <div data-testid="container" {...handlers}>
      <blockquote
        className="sui-gurbani-translation manmohan singh"
        style={{ ['--translation-source-name' as string]: "'Dr. Manmohan Singh'", fontSize: '20px' }}
      >
        O man, contemplate thou the True Name.
      </blockquote>
      <blockquote className="sui-gurbani-translation english" style={{ fontSize: '20px' }}>
        No label on this one.
      </blockquote>
      <TranslationSourceTooltip tooltip={tooltip} />
    </div>
  );
};

const lastLine = { left: 100, right: 300, top: 50, bottom: 70, width: 200, height: 20 } as DOMRect;

describe('useTranslationSourceTooltip', () => {
  beforeEach(() => {
    // jsdom has no layout: every block's contents are "one line" as above.
    Range.prototype.getClientRects = jest.fn(() => [lastLine] as unknown as DOMRectList);
    // …and no custom-property computation for inline styles, so read them back.
    const realGetComputedStyle = window.getComputedStyle;
    jest.spyOn(window, 'getComputedStyle').mockImplementation((el: Element) => {
      const style = realGetComputedStyle(el);
      const inline = (el as HTMLElement).style;
      return {
        ...style,
        fontSize: inline.fontSize || style.fontSize,
        getPropertyValue: (name: string) =>
          name === '--translation-source-name'
            ? inline.getPropertyValue('--translation-source-name')
            : style.getPropertyValue(name),
      } as CSSStyleDeclaration;
    });
  });
  afterEach(() => jest.restoreAllMocks());

  const labelled = () => screen.getByText(/O man/);
  const move = (el: Element, clientX: number, clientY: number) =>
    fireEvent.pointerMove(el, { clientX, clientY });

  it('names the source while the pointer is just past the end of the last line', () => {
    render(<Harness />);
    // 3.5em reach at 20px = 70px: x in 300..370, y in 50..70 is the label.
    move(labelled(), 320, 60);
    const tip = screen.getByRole('tooltip');
    expect(tip).toHaveTextContent('Dr. Manmohan Singh');
    // Centred on the label's box and sat on its top edge.
    expect(tip).toHaveStyle({ left: '335px', top: '50px' });
  });

  it('shows nothing over the text itself, or past the label', () => {
    render(<Harness />);
    move(labelled(), 200, 60);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    move(labelled(), 400, 60);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    // Level matters too: below the last line is not the label.
    move(labelled(), 320, 90);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('ignores a block the stylesheet gave no source name', () => {
    render(<Harness />);
    move(screen.getByText(/No label/), 320, 60);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('goes when the pointer moves off the label, leaves the container, or the page scrolls', () => {
    render(<Harness />);
    move(labelled(), 320, 60);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    move(labelled(), 200, 60);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    move(labelled(), 320, 60);
    fireEvent.pointerLeave(screen.getByTestId('container'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    move(labelled(), 320, 60);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
