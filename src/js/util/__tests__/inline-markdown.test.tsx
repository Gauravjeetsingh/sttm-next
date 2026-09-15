import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { inlineMarkdown, markdownParagraphs } from '../inline-markdown';

const renderText = (text: string) => render(<p>{inlineMarkdown(text)}</p>);

describe('inlineMarkdown', () => {
  it('renders **bold** as an element, not as literal asterisks', () => {
    const { container } = renderText('The **Guru** teaches here.');
    expect(container.querySelector('strong')).toHaveTextContent('Guru');
    expect(container).toHaveTextContent('The Guru teaches here.');
  });

  it('renders *italic*', () => {
    const { container } = renderText('a practice of *humility*');
    expect(container.querySelector('em')).toHaveTextContent('humility');
  });

  it('renders ***both*** as bold italic', () => {
    const { container } = renderText('***Everything*** at once.');
    expect(container.querySelector('strong em')).toHaveTextContent('Everything');
  });

  it('keeps the surrounding text in order', () => {
    const { container } = renderText('**Naam Simran**: the practice of *remembering*.');
    expect(container).toHaveTextContent('Naam Simran: the practice of remembering.');
  });

  it('leaves text with no markers completely alone', () => {
    const { container } = renderText('Plain sentence with no marks.');
    expect(container.querySelector('strong')).toBeNull();
    expect(container.querySelector('em')).toBeNull();
  });

  it('leaves a stray asterisk and arithmetic as written', () => {
    const { container } = renderText('A lone * star and 2 * 3 math.');
    expect(container.querySelector('em')).toBeNull();
    expect(container).toHaveTextContent('A lone * star and 2 * 3 math.');
  });

  it('leaves an unclosed marker as written', () => {
    const { container } = renderText('Unclosed **bold here');
    expect(container.querySelector('strong')).toBeNull();
    expect(container).toHaveTextContent('Unclosed **bold here');
  });

  it('emphasises Gurmukhi as readily as latin', () => {
    const { container } = renderText('ਸਤਿਗੁਰ **ਪ੍ਰਸਾਦਿ** mixed script');
    expect(container.querySelector('strong')).toHaveTextContent('ਪ੍ਰਸਾਦਿ');
  });

  it('renders markup in the text as text — it never becomes elements', () => {
    renderText('<img src=x onerror=alert(1)> and **bold**');
    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument();
  });

  it('handles several emphases in one string', () => {
    const { container } = renderText('**one** then *two* then **three**');
    expect(container.querySelectorAll('strong')).toHaveLength(2);
    expect(container.querySelectorAll('em')).toHaveLength(1);
  });

  it('returns nothing for an empty string', () => {
    expect(inlineMarkdown('')).toEqual([]);
  });
});

describe('markdownParagraphs', () => {
  it('splits on blank lines and joins soft wraps', () => {
    expect(markdownParagraphs('One line\nwraps here.\n\nSecond.\n  \n\nThird.')).toEqual([
      'One line wraps here.',
      'Second.',
      'Third.',
    ]);
  });

  it('gives nothing for an empty field', () => {
    expect(markdownParagraphs('')).toEqual([]);
    expect(markdownParagraphs('\n\n')).toEqual([]);
  });
});
