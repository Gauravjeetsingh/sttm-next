import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockContext = { isDeepDivePicking: false, setDeepDivePicking: jest.fn() };
jest.mock('@/hooks', () => ({ useShabadContext: () => mockContext }));
jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: { DEEP_DIVE_MODE_TOGGLED: 'deep_dive_mode_toggled' },
}));

import { DeepDiveFrame } from '../DeepDiveFrame';

const renderFrame = () =>
  render(
    <DeepDiveFrame>
      <p>the shabad</p>
    </DeepDiveFrame>,
  );

describe('DeepDiveFrame', () => {
  beforeEach(() => {
    mockContext.isDeepDivePicking = false;
    mockContext.setDeepDivePicking.mockClear();
  });

  it('is just its children until deep dive mode is on', () => {
    renderFrame();
    expect(screen.getByText('the shabad')).toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mockContext.setDeepDivePicking).not.toHaveBeenCalled();
  });

  it('frames the shabad, saying the mode is on, and cancels', () => {
    mockContext.isDeepDivePicking = true;
    renderFrame();
    const frame = screen.getByRole('region', { name: /Explore Gurbani mode is on/ });
    expect(frame).toContainElement(screen.getByText('the shabad'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mockContext.setDeepDivePicking).toHaveBeenCalledWith(false);
  });

  it('leaves the mode on Escape', () => {
    mockContext.isDeepDivePicking = true;
    renderFrame();
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(mockContext.setDeepDivePicking).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mockContext.setDeepDivePicking).toHaveBeenCalledWith(false);
  });
});
