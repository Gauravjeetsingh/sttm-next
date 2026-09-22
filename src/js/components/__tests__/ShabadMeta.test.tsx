import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/shabad',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/components/Meta', () => {
  const Meta = ({ type, info }: any) => (
    <div data-testid="meta" data-type={type} data-source={info?.source?.english} />
  );
  return Meta;
});

jest.mock('@/pages/SundarGutka/use-sundar-gutka', () => ({
  useSundarGutka: () => ({ baanies: [], isLoading: false }),
}));

const mockShabadData = {
  type: 'shabad',
  info: { source: { sourceId: 'G', english: 'Sri Guru Granth Sahib Ji', pageNo: 1 } },
  nav: {},
  isMultiPage: false,
  gurbani: [],
};

let mockContextValue: any = { shabadData: mockShabadData };
jest.mock('@/hooks', () => ({
  useShabadContext: () => mockContextValue,
}));

import ShabadMeta from '../ShabadMeta';

const mockStore = configureStore([]);
const defaultState = {
  fullScreenMode: false,
  unicode: true,
  translationLanguages: ['english'],
  transliterationLanguages: ['english'],
};

const renderMeta = (state = {}) => {
  const store = mockStore({ ...defaultState, ...state });
  return render(<Provider store={store}><ShabadMeta /></Provider>);
};

describe('ShabadMeta', () => {
  beforeEach(() => {
    mockContextValue = { shabadData: mockShabadData };
  });

  it('renders Meta when shabadData exists', () => {
    renderMeta();
    expect(screen.getByTestId('meta')).toBeInTheDocument();
    expect(screen.getByTestId('meta')).toHaveAttribute('data-type', 'shabad');
  });

  it('returns null when shabadData is null', () => {
    mockContextValue = { shabadData: null };
    const { container } = renderMeta();
    expect(container.innerHTML).toBe('');
  });

  it('returns null when fullScreenMode is true', () => {
    const { container } = renderMeta({ fullScreenMode: true });
    expect(container.innerHTML).toBe('');
  });

  it('returns null in Multi View (ListOfShabads renders its own per-shabad meta)', () => {
    mockContextValue = { shabadData: { ...mockShabadData, isMultiView: true } };
    const { container } = renderMeta();
    expect(container.innerHTML).toBe('');
  });

  it('renders Meta even when source.english is missing (Meta handles it)', () => {
    mockContextValue = { shabadData: { ...mockShabadData, info: { source: '' } } };
    renderMeta();
    expect(screen.getByTestId('meta')).toBeInTheDocument();
  });

  it('passes correct source to Meta', () => {
    renderMeta();
    expect(screen.getByTestId('meta')).toHaveAttribute('data-source', 'Sri Guru Granth Sahib Ji');
  });
});
