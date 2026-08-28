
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

// Avoid dragging the linked @sikhi-ui/core (its own React copy) into the
// snapshot test. MetaAudioPlayer uses CircularProgress / PrimaryButton / Icon
// from that package, which would otherwise blow up with
// "Cannot read properties of null (reading 'useRef')" because of the
// dual-React-instance situation jest hits with linked packages.
jest.mock('@sikhi-ui/core', () => ({
  Box: ({ children, className }) => (
    <div data-testid="box" className={className}>{children}</div>
  ),
  Icon: ({ name }) => <span data-testid="icon" data-name={name} />,
  PrimaryButton: ({ children, onClick, 'aria-label': ariaLabel }) => (
    <button onClick={onClick} aria-label={ariaLabel}>{children}</button>
  ),
  CircularProgress: ({ children, value }) => (
    <div data-testid="circular-progress" data-value={value}>{children}</div>
  ),
  ProgressBar: ({ value, min, max }) => (
    <div data-testid="progress-bar" data-value={value} data-min={min} data-max={max} />
  ),
  Tooltip: ({ children, content }) => (
    <div data-testid="tooltip">{children}{content}</div>
  ),
  Calendar: ({ onChange }) => (
    <button data-testid="calendar" onClick={() => onChange?.(new Date(2026, 0, 1))}>calendar</button>
  ),
  useIsMobile: () => false,
}));

describe('<Meta />', () => {
  const translationLanguages = ['english', 'spanish', 'punjabi'];
  const transliterationLanguages = ['english'];
  const store = mockStore({ darkMode: false, autoScrollMode: false, showShabadAudioPlayer: true });

  describe('<Meta type="ang" />', () => {
    let renderedComponent = null;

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
      const { container } = renderedComponent;
      expect(container).toMatchSnapshot();
    })
  });

  describe('<Meta type="shabad" />', () => {
    let renderedComponent = null;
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
      const { container } = renderedComponent;
      expect(container).toMatchSnapshot();
    })


  });

  describe('<Meta type="hukamnama" />', () => {
    let renderedComponent = null;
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
      const { container } = renderedComponent;
      expect(container).toMatchSnapshot();
    })
  });
});
