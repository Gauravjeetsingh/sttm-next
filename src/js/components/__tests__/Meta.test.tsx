
import React from 'react';
import { Provider } from 'react-redux';
import {
  render,
} from '@testing-library/react';
import { toHaveClass } from '@testing-library/jest-dom/matchers'

import { shabad, mockStore } from '../__mocks__';
import Meta from '../Meta';
expect.extend({ toHaveClass });

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('react-date-picker', () => {
  const DatePicker = () => <div>react calendar</div>;
  return DatePicker;
})

// Avoid dragging the linked @khalisfoundation/sikhi-ui (its own React copy) into the
// snapshot test. MetaAudioPlayer uses CircularProgress / PrimaryButton / Icon
// from that package, which would otherwise blow up with
// "Cannot read properties of null (reading 'useRef')" because of the
// dual-React-instance situation jest hits with linked packages.
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Box: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
    <div data-testid="box" className={className}>{children}</div>
  ),
  Icon: ({ name }: { name?: string }) => <span data-testid="icon" data-name={name} />,
  PrimaryButton: ({ children, onClick, 'aria-label': ariaLabel }: { children?: React.ReactNode; onClick?: () => void; 'aria-label'?: string }) => (
    <button onClick={onClick} aria-label={ariaLabel}>{children}</button>
  ),
  CircularProgress: ({ children, value }: { children?: React.ReactNode; value?: number }) => (
    <div data-testid="circular-progress" data-value={value}>{children}</div>
  ),
  ProgressBar: ({ value, min, max }: { value?: number; min?: number; max?: number }) => (
    <div data-testid="progress-bar" data-value={value} data-min={min} data-max={max} />
  ),
  Tooltip: ({ children, content }: { children?: React.ReactNode; content?: React.ReactNode }) => (
    <div data-testid="tooltip">{children}{content}</div>
  ),
  Calendar: ({ onChange }: { onChange?: (date: Date) => void }) => (
    <button data-testid="calendar" onClick={() => onChange?.(new Date(2026, 0, 1))}>calendar</button>
  ),
  useIsMobile: () => false,
}));

describe('<Meta />', () => {
  const translationLanguages = ['english', 'spanish', 'punjabi'];
  const transliterationLanguages = ['english'];
  const store = mockStore({ darkMode: false, autoScrollMode: false, showShabadAudioPlayer: true });

  describe('<Meta type="ang" />', () => {
    let renderedComponent: ReturnType<typeof render> | null = null;

    beforeEach(() => {
      renderedComponent = render(
        <Provider store={store}>
          <Meta
            type="ang"
            isUnicode={false}
            info={shabad.shabadInfo}
            translationLanguages={translationLanguages}
            transliterationLanguages={transliterationLanguages} />
        </Provider >
      );
    });

    it('renders correctly', () => {
      const { container } = renderedComponent!;
      expect(container).toMatchSnapshot();
    })
  });

  describe('<Meta type="shabad" />', () => {
    let renderedComponent: ReturnType<typeof render> | null = null;
    const store = mockStore({ showShabadAudioPlayer: true });

    beforeEach(() => {
      renderedComponent = render(
        <Provider store={store}>
          <Meta
            type="shabad"
            isUnicode={false}
            info={shabad.shabadInfo}
            translationLanguages={translationLanguages}
            transliterationLanguages={transliterationLanguages} />
        </Provider>
      );
    })

    it('renders correctly', () => {
      const { container } = renderedComponent!;
      expect(container).toMatchSnapshot();
    })


  });

  describe('<Meta type="hukamnama" />', () => {
    let renderedComponent: ReturnType<typeof render> | null = null;
    beforeAll(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-01-15T12:00:00Z'));
    });
    afterAll(() => {
      jest.useRealTimers();
    });
    beforeEach(() => {
      renderedComponent = render(
        <Provider store={store}>
          <Meta
            type="hukamnama"
            isUnicode={false}
            info={shabad.shabadInfo}
            translationLanguages={translationLanguages}
            transliterationLanguages={transliterationLanguages} />
        </Provider >
      );
    })
    it('renders correctly', () => {
      const { container } = renderedComponent!;
      expect(container).toMatchSnapshot();
    })
  });
});
