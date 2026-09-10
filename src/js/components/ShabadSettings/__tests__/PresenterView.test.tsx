import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockDispatch = jest.fn();
let mockVersesPerPage = 0;

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({ presentVersesPerPage: mockVersesPerPage }),
}));

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Toggle: ({ checked, onChange, 'aria-label': ariaLabel }: any) => (
    <input type="checkbox" aria-label={ariaLabel} checked={checked} onChange={onChange} />
  ),
  PrimaryInput: ({ className, ...props }: any) => <input className={className} {...props} />,
}));

jest.mock('@/features/actions', () => ({
  setPresentVersesPerPage: jest.fn((n: number) => ({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: n })),
}));

import { PresenterView } from '../PresenterView';

const verseByVerseToggle = () => screen.getByLabelText('Verse by Verse');
const versesInput = () => screen.getByLabelText('Verses on screen');

describe('PresenterView', () => {
  beforeEach(() => {
    mockVersesPerPage = 0;
    mockDispatch.mockClear();
  });

  it('starts off, showing the whole shabad with no verse count to set', () => {
    render(<PresenterView />);
    expect(verseByVerseToggle()).not.toBeChecked();
    expect(screen.queryByLabelText('Verses on screen')).not.toBeInTheDocument();
  });

  it('starts at a single verse when switched on', () => {
    render(<PresenterView />);
    fireEvent.click(verseByVerseToggle());
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: 1 });
  });

  it('reveals the verse count once it is on', () => {
    mockVersesPerPage = 1;
    render(<PresenterView />);
    expect(verseByVerseToggle()).toBeChecked();
    expect(versesInput()).toHaveValue(1);
  });

  it('raises the count from the number field', () => {
    mockVersesPerPage = 1;
    render(<PresenterView />);
    fireEvent.change(versesInput(), { target: { value: '4' } });
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: 4 });
  });

  it('accepts the ceiling of five verses', () => {
    mockVersesPerPage = 1;
    render(<PresenterView />);
    expect(versesInput()).toHaveAttribute('max', '5');
    fireEvent.change(versesInput(), { target: { value: '5' } });
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: 5 });
  });

  it('refuses a count past the ceiling, leaving the setting where it was', () => {
    mockVersesPerPage = 1;
    render(<PresenterView />);
    fireEvent.change(versesInput(), { target: { value: '6' } });
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('keeps the setting put while the field is mid-edit, and restores it on blur', () => {
    mockVersesPerPage = 3;
    render(<PresenterView />);
    fireEvent.change(versesInput(), { target: { value: '' } });
    expect(mockDispatch).not.toHaveBeenCalled();
    fireEvent.blur(versesInput());
    expect(versesInput()).toHaveValue(3);
  });

  it('goes back to the whole shabad when switched off', () => {
    mockVersesPerPage = 4;
    render(<PresenterView />);
    fireEvent.click(verseByVerseToggle());
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: 0 });
  });
});
