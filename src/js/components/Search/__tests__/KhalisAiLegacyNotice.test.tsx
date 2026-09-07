import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockUseGetUser = jest.fn();
const mockUseUserRole = jest.fn();

jest.mock('@/hooks/use-get-user', () => ({ useGetUser: () => mockUseGetUser() }));
// Only the role lookup is stubbed — servesNewAi (the shared routing predicate)
// stays real, so this asserts against the same rule the turn router uses.
jest.mock('@/hooks/use-user-role', () => ({
  ...jest.requireActual('@/hooks/use-user-role'),
  useUserRole: () => mockUseUserRole(),
}));

import { KhalisAiLegacyNotice } from '../KhalisAiLegacyNotice';

const NOTICE = /invite only/i;

describe('KhalisAiLegacyNotice', () => {
  beforeEach(() => {
    mockUseGetUser.mockReturnValue({ user: null });
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: true });
  });

  it('shows the notice when logged out', () => {
    render(<KhalisAiLegacyNotice />);
    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it('shows the notice when logged in but not whitelisted', () => {
    mockUseGetUser.mockReturnValue({ user: { email: 'a@b.com' } });
    render(<KhalisAiLegacyNotice />);
    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it('hides the notice for a logged-in tester', () => {
    mockUseGetUser.mockReturnValue({ user: { email: 'a@b.com' } });
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    render(<KhalisAiLegacyNotice />);
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it('stays hidden while the role is still resolving, so it never flashes at a tester', () => {
    mockUseGetUser.mockReturnValue({ user: { email: 'a@b.com' } });
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: false });
    render(<KhalisAiLegacyNotice />);
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });
});
