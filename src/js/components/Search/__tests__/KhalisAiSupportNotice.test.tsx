import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { KhalisAiSupportNotice } from '../KhalisAiSupportNotice';

const support = {
  detection: 'structured_safety',
  explicitLocale: null,
  notice: {
    heading: 'You are not alone',
    immediateDanger: 'If you are in immediate danger, call your local emergency number.',
    professionalHelp: 'Talking to someone can help.',
  },
  resources: [
    { id: 'r1', label: 'Call a helpline', action: 'tel:+1234' },
    { id: 'r2', label: 'Text a helpline', action: 'sms:+1234' },
    { id: 'r3', label: 'Find support online', action: 'https://example.org/help' },
  ],
  resourceVersion: 'v1',
};

describe('KhalisAiSupportNotice', () => {
  it('shows the notice text and every resource as a usable link', () => {
    render(<KhalisAiSupportNotice support={support} />);
    expect(screen.getByRole('heading', { name: 'You are not alone' })).toBeInTheDocument();
    expect(screen.getByText(support.notice.immediateDanger)).toBeInTheDocument();
    expect(screen.getByText(support.notice.professionalHelp)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call a helpline' })).toHaveAttribute(
      'href',
      'tel:+1234',
    );
    expect(screen.getByRole('link', { name: 'Text a helpline' })).toHaveAttribute(
      'href',
      'sms:+1234',
    );
  });

  it('opens a web resource in a new tab, but not a phone link', () => {
    render(<KhalisAiSupportNotice support={support} />);
    expect(screen.getByRole('link', { name: 'Find support online' })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(screen.getByRole('link', { name: 'Call a helpline' })).not.toHaveAttribute('target');
  });

  it('omits the resource list when there is nothing to link', () => {
    const { container } = render(
      <KhalisAiSupportNotice support={{ ...support, resources: [] }} />,
    );
    expect(container.querySelector('ul')).not.toBeInTheDocument();
  });
});
