import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';

let mockState: Record<string, unknown> = {};

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: Record<string, unknown>) => unknown) => selector(mockState),
  useDispatch: () => jest.fn(),
}));

// Simple stand-ins: the tabs render every tab and panel at once.
jest.mock('@khalisfoundation/sikhi-ui', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires -- jest.mock factories are hoisted and may not reference out-of-scope imports.
  const R = require('react');
  const pass = (tag: string, extra: Record<string, unknown> = {}) => ({ children, ...props }: any) =>
    R.createElement(tag, { ...props, ...extra }, children);
  return {
    Badge: pass('span'),
    Icon: () => null,
    Checkbox: ({ label }: any) => R.createElement('label', null, label),
    Toggle: ({ label }: any) => R.createElement('label', null, label),
    ButtonCard: pass('button'),
    FatehTabs: pass('div'),
    FatehTabList: pass('div', { role: 'tablist' }),
    FatehTab: pass('button', { role: 'tab' }),
    FatehTabPanel: pass('div'),
  };
});

let mockAiSources: Record<string, boolean> | undefined;
jest.mock('@/hooks', () => ({
  useShabadContext: () => ({ shabadData: { gurbani: [], aiSources: mockAiSources } }),
}));

// "lang:source" (or just "lang" for Spanish) keys the shabad has no text for.
let mockUnavailable: string[] = [];
jest.mock('@/util/api/shabad', () => ({
  hasTranslationSource: (_gurbani: unknown, lang: string, source?: string) =>
    !mockUnavailable.includes(source ? `${lang}:${source}` : lang),
  getAiSourceField: (lang: string, source?: string) =>
    lang === 'english'
      ? ({ 'prof sahib singh': 'pss', 'sahib singh english': 'ss', 'prof sahib singh short': 'pssSimple' } as Record<string, string>)[source ?? '']
      : undefined,
}));

import { Meanings } from '../Meanings';

const setState = (overrides: Record<string, unknown> = {}) => {
  mockState = {
    translationLanguages: ['english'],
    steekLanguages: [],
    englishTranslationLanguages: ['BaniDB'],
    hindiTranslationLanguages: [],
    transliterationLanguages: [],
    mahaanKoshTooltip: false,
    ...overrides,
  };
};

describe('Meanings', () => {
  beforeEach(() => {
    setState();
    mockUnavailable = [];
    mockAiSources = undefined;
  });

  it('orders the language tabs English, Punjabi, Hindi, Spanish', () => {
    render(<Meanings />);
    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent?.replace(/\d+$/, ''));
    expect(tabs).toEqual(['English', 'Punjabi', 'Hindi', 'Spanish']);
  });

  describe('with more selections than badges', () => {
    beforeEach(() =>
      setState({
        translationLanguages: ['punjabi', 'english', 'spanish'],
        steekLanguages: ['fareedkot'],
        englishTranslationLanguages: ['BaniDB', 'manmohan singh'],
      }),
    );

    it('shows English selections first and counts the rest in the +N chip', () => {
      render(<Meanings />);
      expect(screen.getByLabelText('Remove BaniDB (EN)')).toBeInTheDocument();
      expect(screen.getByLabelText('Remove Dr. Manmohan Singh')).toBeInTheDocument();
      expect(screen.queryByLabelText('Remove Fareedkot Teeka')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: '2 more selected' })).toHaveTextContent('+2');
    });

    it('lists the hidden selections while the chip is hovered', () => {
      render(<Meanings />);
      const chip = screen.getByRole('button', { name: '2 more selected' });

      fireEvent.mouseEnter(chip.parentElement as HTMLElement);
      const list = screen.getByRole('list', { name: 'More selected translations' });
      expect(within(list).getByText('Fareedkot Teeka')).toBeInTheDocument();
      expect(within(list).getByText('Spanish')).toBeInTheDocument();
      // Each name has its remove × before it.
      const remove = within(list).getByRole('button', { name: 'Remove Spanish' });
      expect(remove.parentElement?.firstElementChild).toBe(remove);
      expect(chip).toHaveAttribute('aria-expanded', 'true');

      fireEvent.mouseLeave(chip.parentElement as HTMLElement);
      expect(screen.queryByRole('list', { name: 'More selected translations' })).not.toBeInTheDocument();
    });

    it('keeps the list open after a click until clicked again', () => {
      render(<Meanings />);
      const chip = screen.getByRole('button', { name: '2 more selected' });

      fireEvent.click(chip);
      expect(screen.getByRole('list', { name: 'More selected translations' })).toBeInTheDocument();

      fireEvent.click(chip);
      expect(screen.queryByRole('list', { name: 'More selected translations' })).not.toBeInTheDocument();
    });

    it('closes a clicked-open list on a click elsewhere', () => {
      render(<Meanings />);
      fireEvent.click(screen.getByRole('button', { name: '2 more selected' }));

      fireEvent.mouseDown(screen.getByText('Translations'));
      expect(screen.queryByRole('list', { name: 'More selected translations' })).not.toBeInTheDocument();
    });
  });

  describe('with sources the shabad has no text for', () => {
    const card = (name: string) =>
      screen.getAllByRole('button').find((b) => b.classList.contains('meanings-settings__source-card') && b.textContent?.includes(name)) as HTMLElement;

    beforeEach(() => {
      mockUnavailable = ['english:manmohan singh', 'punjabi:fareedkot', 'hindi:sant singh', 'spanish'];
      setState({
        translationLanguages: ['english', 'punjabi'],
        englishTranslationLanguages: ['BaniDB', 'manmohan singh'],
        steekLanguages: ['fareedkot'],
      });
    });

    it('keeps every language tab', () => {
      render(<Meanings />);
      const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent?.replace(/\d+$/, ''));
      expect(tabs).toEqual(['English', 'Punjabi', 'Hindi', 'Spanish']);
    });

    it('shows them as disabled, unselected cards marked "Not available" in every language', () => {
      render(<Meanings />);
      for (const name of ['Dr. Manmohan Singh', 'Fareedkot Teeka', 'Bhai Sant Singh', 'Spanish']) {
        const c = card(name);
        expect(c).toBeDisabled();
        expect(c).toHaveAttribute('aria-pressed', 'false');
        expect(c).toHaveTextContent('Not available');
      }
      expect(card('Prof Sahib Singh')).not.toBeDisabled();
      expect(screen.getAllByText('Not available')).toHaveLength(4);
    });

    it('leaves unavailable selections out of the tab counts', () => {
      render(<Meanings />);
      const counts = Object.fromEntries(
        screen.getAllByRole('tab').map((tab) => [tab.textContent?.replace(/\d+$/, ''), tab.textContent?.match(/\d+$/)?.[0]]),
      );
      expect(counts).toEqual({ English: '1', Punjabi: undefined, Hindi: undefined, Spanish: undefined });
    });
  });

  describe('Prof Sahib Singh AI sources', () => {
    const card = (label: string, tagline: string) =>
      screen.getAllByRole('button').find(
        (b) =>
          b.getAttribute('data-language') === 'english' &&
          b.textContent?.includes(label) &&
          b.textContent?.includes(tagline),
      ) as HTMLElement;

    it('stay available until the AI translations have loaded, whatever the verses hold', () => {
      // The verses never carry these on their own, so the verse check alone
      // would mark them unavailable.
      mockUnavailable = ['english:prof sahib singh', 'english:sahib singh english', 'english:prof sahib singh short'];
      render(<Meanings />);
      expect(card('Pad Arth', 'by Prof Sahib Singh')).not.toBeDisabled();
      expect(card('Prof Sahib Singh', 'Full version')).not.toBeDisabled();
      expect(card('Prof Sahib Singh', 'Shorter version')).not.toBeDisabled();
    });

    it('follow what the AI translations response had once loaded', () => {
      mockAiSources = { ss: true, pss: false, pssSimple: true };
      render(<Meanings />);
      expect(card('Pad Arth', 'by Prof Sahib Singh')).toBeDisabled();
      expect(card('Prof Sahib Singh', 'Full version')).not.toBeDisabled();
      expect(card('Prof Sahib Singh', 'Shorter version')).not.toBeDisabled();
    });
  });
});
