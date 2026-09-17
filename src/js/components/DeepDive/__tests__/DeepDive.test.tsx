import React from 'react';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockClickEvent = jest.fn();
jest.mock('@/util/analytics', () => ({
  clickEvent: (...args: unknown[]) => mockClickEvent(...args),
  ACTIONS: {
    DEEP_DIVE_RELATED_SHABAD_CLICKED: 'deep_dive_related_shabad_clicked',
    DEEP_DIVE_FROM_HERE_CLICKED: 'deep_dive_from_here_clicked',
  },
}));

const mockLoadShabadReading = jest.fn();
jest.mock('@/util/deep-dive-reading', () => ({
  loadShabadReading: (...args: unknown[]) => mockLoadShabadReading(...args),
}));

import { DeepDive } from '../DeepDive';
import { readDeepDiveHandoff } from '@/util/deep-dive-handoff';
import { distanceFactors, layoutGraph } from '../DeepDiveGraph';
import { DEEP_DIVE } from '@/util/test-fixtures/deep-dive';

const GURMUKHI = new Map<number, string>([
  [16224, 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥'],
  [32271, 'ਗੁਰ ਕੀ ਸਰਣਿ ਪਵਹੁ ॥'],
]);

const canvasScale = () => {
  const match = /scale\(([\d.]+)\)/u.exec(screen.getByTestId('deep-dive-canvas').style.transform);
  return match ? Number(match[1]) : NaN;
};

const distance = (layout: ReturnType<typeof layoutGraph>, index: number) =>
  Math.hypot(layout.nodes[index].x - layout.center.x, layout.nodes[index].y - layout.center.y);

describe('layoutGraph', () => {
  it('puts the first node at the top and the rest clockwise around the centre', () => {
    const layout = layoutGraph([0.9, 0.9, 0.9, 0.9]);
    const { center, nodes } = layout;
    expect(nodes).toHaveLength(4);
    expect(nodes[0].x).toBeCloseTo(center.x);
    expect(nodes[0].y).toBeLessThan(center.y);
    expect(nodes[1].x).toBeGreaterThan(center.x);
    expect(nodes[1].y).toBeCloseTo(center.y);
    expect(nodes[2].y).toBeGreaterThan(center.y);
    expect(nodes[3].x).toBeLessThan(center.x);
    expect(center).toEqual({ x: layout.width / 2, y: layout.height / 2 });
  });

  it('spreads distances over the result: the closest Shabad nearest, the farthest farthest', () => {
    // Opposite each other, so the comparison is purely radial.
    const layout = layoutGraph([0.95, 0.4]);
    expect(distance(layout, 0)).toBeLessThan(distance(layout, 1) * 0.5);
    const [near, middle, far] = distanceFactors([0.9, 0.6, 0.3]);
    expect(near).toBeLessThan(middle);
    expect(middle).toBeLessThan(far);
    // Relative to the result: small fallback scores spread just as much.
    expect(distanceFactors([0.12, 0.09, 0.06])).toEqual(distanceFactors([0.9, 0.6, 0.3]));
    // Nothing to compare against: everything sits mid-ring.
    expect(new Set(distanceFactors([0.5, 0.5, 0.5])).size).toBe(1);
    expect(distanceFactors([0.7])).toEqual(distanceFactors([0.2]));
    expect(distanceFactors([])).toEqual([]);
  });

  it('never lets cards overlap each other or come near the selected card, even when all are closest', () => {
    const layout = layoutGraph(Array(8).fill(0.9));
    const boxes = layout.nodes.map((node) => ({ ...node, width: 260, height: 260 }));
    const selected = { ...layout.center, width: 320, height: 160 };
    const apart = (a: typeof selected, b: typeof selected, gap: number) =>
      Math.abs(a.x - b.x) >= (a.width + b.width) / 2 + gap ||
      Math.abs(a.y - b.y) >= (a.height + b.height) / 2 + gap;
    boxes.forEach((box, i) => {
      // A clear margin around the selected card, not just no overlap.
      expect(apart(box, selected, 72)).toBe(true);
      boxes.slice(i + 1).forEach((other) => expect(apart(box, other, 32)).toBe(true));
    });
    // Every card still lies inside the canvas.
    boxes.forEach((box) => {
      expect(box.x - box.width / 2).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width / 2).toBeLessThanOrEqual(layout.width);
      expect(box.y - box.height / 2).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height / 2).toBeLessThanOrEqual(layout.height);
    });
  });

  it('sizes the canvas to what the cards reach', () => {
    expect(layoutGraph([0.9, 0.3]).height).toBeGreaterThan(layoutGraph([0.9, 0.9]).height);
    expect(layoutGraph([]).nodes).toEqual([]);
  });

  it('keeps taller cards, as measured, apart too', () => {
    // Two cards straight above and below, both tall: the layout with the
    // measured heights pushes them farther out than the estimate would.
    const estimated = layoutGraph([0.9, 0.9]);
    const measured = layoutGraph([0.9, 0.9], {
      selected: { width: 320, height: 200 },
      nodes: [
        { width: 260, height: 620 },
        { width: 260, height: 620 },
      ],
    });
    expect(distance(measured, 0)).toBeGreaterThan(distance(estimated, 0));
    // Top card's bottom edge stays clear of the selected card's top edge.
    const gap = measured.center.y - 100 - (measured.nodes[0].y + 310);
    expect(gap).toBeGreaterThanOrEqual(72);
  });
});

const READING = [
  { verseId: 32270, gurmukhi: 'ਪਹਿਲੀ ਲਾਈਨ ॥', text: 'First line of the deepening Shabad.' },
  { verseId: 32271, gurmukhi: 'ਗੁਰ ਕੀ ਸਰਣਿ ਪਵਹੁ ॥', text: 'By taking refuge in the Guru, one should always praise the Divine.' },
  { verseId: 32272, gurmukhi: 'ਤੀਜੀ ਲਾਈਨ ॥', text: '' },
];

const renderReady = () =>
  render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);

describe('DeepDive', () => {
  beforeEach(() => {
    mockClickEvent.mockClear();
    mockLoadShabadReading.mockReset().mockResolvedValue(READING);
    window.sessionStorage.clear();
  });

  it('puts the selected lines in the middle, Gurmukhi over translation', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(selected).toHaveClass('deep-dive-graph__card--selected');
    expect(selected).toHaveTextContent('Selected');
    expect(selected).not.toHaveTextContent('1393');
    expect(within(selected).getByText('ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥')).toHaveAttribute('lang', 'pa');
    expect(within(selected).getByText('I am a sinner, but still you are the forgiver.')).toBeInTheDocument();
  });

  it('shows every selected line when several were selected', () => {
    const result = {
      ...DEEP_DIVE,
      selectedVerses: [
        { ...DEEP_DIVE.selectedVerses[0], verseId: 16223, ordinal: 2, text: 'The central line of the Shabad.' },
        DEEP_DIVE.selectedVerses[0],
      ],
    };
    render(<DeepDive verseIds={[16223, 16224]} selectedLines={result.selectedVerses} result={result} gurmukhi={GURMUKHI} />);
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(within(selected).getByText('The central line of the Shabad.')).toBeInTheDocument();
    expect(within(selected).getByText('I am a sinner, but still you are the forgiver.')).toBeInTheDocument();
  });

  it('gives each related Shabad a card with its matched line and a way to read the whole Shabad', () => {
    renderReady();
    const nodes = within(screen.getByRole('list', { name: 'Related Shabads' })).getAllByRole('listitem');
    expect(nodes).toHaveLength(2);

    const first = within(nodes[0]);
    expect(first.getByText('ਗੁਰ ਕੀ ਸਰਣਿ ਪਵਹੁ ॥')).toBeInTheDocument();
    expect(first.getByText('By taking refuge in the Guru, one should always praise the Divine.')).toBeInTheDocument();
    expect(first.getByRole('button', { name: 'Read full Shabad' })).toBeInTheDocument();

    // No Gurmukhi from banidb for this one: the translation stands alone. Its
    // id came in the corpus form and still resolves.
    const second = within(nodes[1]);
    expect(second.getByText('A line search found without a judged relation.')).toBeInTheDocument();
    expect(second.queryByText(/[\u0A00-\u0A7F]/u)).not.toBeInTheDocument();
    expect(second.getByRole('button', { name: 'Read full Shabad' })).toBeInTheDocument();
  });

  it('expands a card into a reader over the graph with every line, the matched one marked', async () => {
    renderReady();
    fireEvent.click(screen.getAllByRole('button', { name: 'Read full Shabad' })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Full Shabad' });
    expect(dialog).not.toHaveTextContent('2872');
    expect(mockLoadShabadReading).toHaveBeenCalledWith(2872);
    expect(within(dialog).getByRole('status', { name: 'Loading the Shabad' })).toBeInTheDocument();

    const lines = await within(dialog).findAllByRole('listitem');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toHaveTextContent('ਪਹਿਲੀ ਲਾਈਨ ॥');
    expect(lines[0]).toHaveTextContent('First line of the deepening Shabad.');
    expect(lines[1]).toHaveAttribute('aria-current', 'true');
    expect(lines[1]).toHaveClass('deep-dive-graph__verse--matched');
    expect(lines[2]).toHaveTextContent('ਤੀਜੀ ਲਾਈਨ ॥');

    // Still a card of its relation, with the way out to the Shabad page and
    // the dive from here.
    expect(dialog).toHaveClass('deep-dive-graph__card--deepens');
    expect(within(dialog).getByRole('link', { name: 'Open on the Shabad page' })).toHaveAttribute(
      'href',
      expect.stringContaining('id=2872'),
    );
    expect(within(dialog).getByRole('link', { name: 'Open Shabad page' })).toHaveAttribute(
      'href',
      expect.stringContaining('highlight=32271'),
    );
    expect(within(dialog).getByRole('link', { name: 'Explore from here' })).toHaveAttribute(
      'href',
      '/deep-dive/32271?shabad=2872',
    );
    // The graph is still there underneath.
    expect(screen.getByRole('list', { name: 'Related Shabads' })).toBeInTheDocument();
  });

  it('does not move the canvas when a card is clicked — only when it is reached by keyboard', () => {
    renderReady();
    const canvas = screen.getByTestId('deep-dive-canvas');
    const before = canvas.style.transform;
    const button = screen.getAllByRole('button', { name: 'Read full Shabad' })[0];
    const viewport = canvas.parentElement!;
    // A mouse press: pointerdown reaches the viewport, then the button takes
    // focus, then the click.
    fireEvent.pointerDown(viewport, { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    act(() => button.focus());
    expect(canvas.style.transform).toBe(before);
    fireEvent.pointerUp(viewport, { pointerId: 1 });
    fireEvent.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    // Closing hands focus back to the button; that must not move it either.
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(button).toHaveFocus();
    expect(canvas.style.transform).toBe(before);
  });

  it('brings a card to the middle when it is reached by keyboard', async () => {
    renderReady();
    const canvas = screen.getByTestId('deep-dive-canvas');
    const before = canvas.style.transform;
    const button = screen.getAllByRole('button', { name: 'Read full Shabad' })[0];
    // Focus with no pointer down and no reader closing: the card is centred.
    act(() => button.focus());
    expect(canvas.style.transform).not.toBe(before);
  });

  it('closes the reader on Escape, the backdrop, or the close button', async () => {
    renderReady();
    const open = () => fireEvent.click(screen.getAllByRole('button', { name: 'Read full Shabad' })[0]);

    open();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    open();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    open();
    fireEvent.click(screen.getByTestId('deep-dive-reader-backdrop'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // A click inside the reader does not close it.
    open();
    fireEvent.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('points to the Shabad page when the Shabad cannot be read here', async () => {
    mockLoadShabadReading.mockRejectedValue(new Error('down'));
    renderReady();
    fireEvent.click(screen.getAllByRole('button', { name: 'Read full Shabad' })[0]);
    expect(await screen.findByText(/couldn't be loaded here/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open it on the Shabad page' })).toHaveAttribute(
      'href',
      expect.stringContaining('id=2872'),
    );
  });

  it('flags each card and its edge by the relation, with the reason as a tooltip and no scores', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const nodes = within(screen.getByRole('list', { name: 'Related Shabads' })).getAllByRole('listitem');
    const deepens = within(nodes[0]).getByText('Takes it further');
    expect(deepens).toHaveClass('deep-dive-graph__relation--deepens');
    expect(deepens).toHaveAttribute('title', expect.stringContaining('It names refuge in the Guru'));
    expect(within(nodes[0]).getByRole('article')).toHaveClass('deep-dive-graph__card--deepens');

    const related = within(nodes[1]).getByText('Related');
    expect(related).toHaveClass('deep-dive-graph__relation--related');
    expect(related).not.toHaveAttribute('title');

    const edges = document.querySelectorAll('.deep-dive-graph__edge');
    expect(edges[0]).toHaveClass('deep-dive-graph__edge--deepens');
    expect(edges[1]).toHaveClass('deep-dive-graph__edge--related');
    expect(screen.queryByText(/0\.86|0\.61/)).not.toBeInTheDocument();
  });

  it('flags a reinforcing Shabad too', () => {
    const result = { ...DEEP_DIVE, related: [{ ...DEEP_DIVE.related[0], relation: 'supports' as const }] };
    render(<DeepDive verseIds={[16224]} selectedLines={result.selectedVerses} result={result} gurmukhi={GURMUKHI} />);
    expect(screen.getByText('Reinforces')).toHaveClass('deep-dive-graph__relation--supports');
    expect(screen.getByText('Reinforces')).toHaveAttribute('title', expect.stringContaining('the Divine pardons'));
    expect(document.querySelector('.deep-dive-graph__edge')).toHaveClass('deep-dive-graph__edge--supports');
  });

  it('shows the selected lines at once, with empty cards around them, while the dive generates', () => {
    render(
      <DeepDive
        verseIds={[16224]}
       
        selectedLines={[{ verseId: 16224, text: 'I am a sinner, but still you are the forgiver.' }]}
        result={null}
        gurmukhi={GURMUKHI}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Reading the line and searching Gurbani');
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(within(selected).getByText('ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥')).toBeInTheDocument();
    expect(within(selected).getByText('I am a sinner, but still you are the forgiver.')).toBeInTheDocument();
    expect(selected.querySelector('.deep-dive-graph__skeleton')).toBeNull();
    const nodes = within(screen.getByRole('list', { name: 'Related Shabads' })).getAllByRole('listitem');
    expect(nodes.length).toBeGreaterThan(0);
    nodes.forEach((node) => expect(node.firstChild).toHaveClass('deep-dive-graph__card--placeholder'));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(document.querySelector('.deep-dive-graph')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('How these were found')).not.toBeInTheDocument();
  });

  it('holds a skeleton for each selected line until its text is known, never its id', () => {
    render(<DeepDive verseIds={[16223, 16224]} selectedLines={[]} result={null} gurmukhi={new Map()} />);
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(selected).not.toHaveTextContent(/1622[34]/);
    expect(selected.querySelectorAll('.deep-dive-graph__verse .deep-dive-graph__skeleton')).toHaveLength(2);
  });

  it('makes no claim about reinforcing or taking further when the reranker did not run', () => {
    const fallback = {
      ...DEEP_DIVE,
      related: DEEP_DIVE.related.map((shabad) => ({
        ...shabad,
        relation: 'related' as const,
        scoreBasis: 'normalized_rrf' as const,
        supports: null,
        deepens: null,
        wholeShabadFit: null,
      })),
    };
    render(<DeepDive verseIds={[16224]} selectedLines={fallback.selectedVerses} result={fallback} gurmukhi={GURMUKHI} />);
    expect(screen.getByRole('status')).toHaveTextContent('The nearer a card, the closer its teaching.');
    expect(screen.getByRole('status')).not.toHaveTextContent(/reinforce|take it further/);
  });

  it('still shows the selected card when nothing related came back', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={{ ...DEEP_DIVE, related: [] }} gurmukhi={GURMUKHI} />);
    expect(screen.getByRole('status')).toHaveTextContent(/No other Shabad came close enough/);
    expect(screen.getByRole('article', { name: 'Selected lines' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Related Shabads' })).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('zooms with the buttons, which carry zoom icons rather than glyphs', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    expect(canvasScale()).toBe(1);
    expect(screen.getByRole('button', { name: 'Zoom in' }).querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Zoom out' })).not.toHaveTextContent(/[+−-]/);
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(canvasScale()).toBeCloseTo(1.25);
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(canvasScale()).toBeCloseTo(0.8);
  });

  it('zooms with a trackpad pinch, which arrives as a ctrl+wheel, but not a plain scroll', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const viewport = screen.getByTestId('deep-dive-canvas').parentElement!;
    fireEvent.wheel(viewport, { deltaY: -50 });
    expect(canvasScale()).toBe(1);
    // Fingers apart: 50px of delta would double the scale.
    expect(fireEvent.wheel(viewport, { deltaY: -25, ctrlKey: true })).toBe(false);
    expect(canvasScale()).toBeCloseTo(Math.SQRT2);
    // Fingers together, and no further than the floor.
    fireEvent.wheel(viewport, { deltaY: 500, ctrlKey: true });
    expect(canvasScale()).toBeCloseTo(0.4);
  });

  it('zooms with two fingers, about the point between them', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const canvas = screen.getByTestId('deep-dive-canvas');
    const viewport = canvas.parentElement!;
    fireEvent.pointerDown(viewport, { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 100 });
    fireEvent.pointerDown(viewport, { pointerId: 2, pointerType: 'touch', clientX: 200, clientY: 100 });
    expect(viewport).toHaveClass('deep-dive-graph__viewport--dragging');
    // Fingers spread from 100px to 150px apart: 1.5x, with the canvas point
    // that was under the midpoint (150, 100) under the new midpoint (175, 100).
    fireEvent.pointerMove(viewport, { pointerId: 2, clientX: 250, clientY: 100 });
    expect(canvas.style.transform).toBe('translate(-50px, -50px) scale(1.5)');
    // Past the ceiling the scale holds, though the midpoint still leads.
    fireEvent.pointerMove(viewport, { pointerId: 2, clientX: 400, clientY: 100 });
    expect(canvas.style.transform).toBe('translate(10px, -60px) scale(1.6)');
    // Lifting one finger ends the pinch; the other pans.
    fireEvent.pointerUp(viewport, { pointerId: 2 });
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 110, clientY: 130 });
    expect(canvas.style.transform).toBe('translate(20px, -30px) scale(1.6)');
    fireEvent.pointerUp(viewport, { pointerId: 1 });
    expect(viewport).not.toHaveClass('deep-dive-graph__viewport--dragging');
  });

  it('offers a new dive from each card, handing its line over so the next page shows it at once', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const nodes = within(screen.getByRole('list', { name: 'Related Shabads' })).getAllByRole('listitem');
    const dive = within(nodes[0]).getByRole('link', { name: 'Explore from here' });
    expect(dive).toHaveAttribute('href', '/deep-dive/32271?shabad=2872');
    // Nothing stashed until the link is followed.
    expect(readDeepDiveHandoff([32271])).toBeNull();
    fireEvent.click(dive);
    expect(readDeepDiveHandoff([32271])).toEqual({
      shabadId: 2872,
      lines: [
        {
          verseId: 32271,
          gurmukhi: 'ਗੁਰ ਕੀ ਸਰਣਿ ਪਵਹੁ ॥',
          text: 'By taking refuge in the Guru, one should always praise the Divine.',
        },
      ],
    });
    expect(mockClickEvent).toHaveBeenCalledWith({
      action: 'deep_dive_from_here_clicked',
      label: 'verses:16224:verse:32271',
    });
    // The second card's line had no Gurmukhi from banidb; the handoff says so.
    fireEvent.click(within(nodes[1]).getByRole('link', { name: 'Explore from here' }));
    expect(readDeepDiveHandoff([48010])!.lines[0].gurmukhi).toBe('');
  });

  it('records opening a related Shabad, and going on to its page', () => {
    renderReady();
    fireEvent.click(screen.getAllByRole('button', { name: 'Read full Shabad' })[0]);
    expect(mockClickEvent).toHaveBeenCalledWith({
      action: 'deep_dive_related_shabad_clicked',
      label: 'verses:16224:shabad:2872',
    });
    fireEvent.click(screen.getByRole('link', { name: 'Open on the Shabad page' }));
    expect(mockClickEvent).toHaveBeenCalledWith({
      action: 'deep_dive_related_shabad_clicked',
      label: 'verses:16224:shabad:2872:page',
    });
  });

  it('keeps both query lists out of the graph, in a folded panel', () => {
    render(<DeepDive verseIds={[16224]} selectedLines={DEEP_DIVE.selectedVerses} result={DEEP_DIVE} gurmukhi={GURMUKHI} />);
    const panel = screen.getByText('How these were found').closest('details');
    expect(panel).not.toHaveAttribute('open');
    expect(within(panel!).getByRole('heading', { name: 'The same principle' })).toBeInTheDocument();
    expect(within(panel!).getByText('Though I have erred, the Divine forgives')).toBeInTheDocument();
    expect(within(panel!).getByRole('heading', { name: 'Taking it further' })).toBeInTheDocument();
    expect(within(panel!).getByText('Forgetting the Divine is the root of sin')).toBeInTheDocument();
  });
});
