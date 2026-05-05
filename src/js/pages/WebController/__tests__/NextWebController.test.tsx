import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

let mockCurrentPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockCurrentPathname,
}));

jest.mock('react-hotkeys', () => ({
  configure: jest.fn(),
  GlobalHotKeys: ({ children }: any) => <div data-testid="global-hotkeys">{children}</div>,
}));

jest.mock('@/components/Layout', () => {
  const Mock = ({ children, title }: any) => (
    <div data-testid="layout" data-title={title}>
      {children}
    </div>
  );
  Mock.displayName = 'MockLayout';
  return { __esModule: true, default: Mock };
});

jest.mock('@/pages/WebController', () => {
  const Mock = ({ namespaceString }: any) => (
    <div data-testid="web-controller" data-ns={namespaceString} />
  );
  Mock.displayName = 'MockWebControllerPage';
  return { __esModule: true, default: Mock };
});

jest.mock('@/components/AppSidebar', () => ({
  AppSidebar: () => <div data-testid="app-sidebar" />,
}));

jest.mock('@/components/Notifier', () => ({
  Notifier: () => <div data-testid="notifier" />,
}));

jest.mock('@/Shortcuts', () => ({
  GlobalHandlers: {},
  GlobalShortcuts: {},
}));

jest.mock('@/constants', () => ({ TEXTS: { CONTROLLER: 'Controller' } }));

import NextWebController from '../NextWebController';

describe('NextWebController', () => {
  it('passes the namespace from /<lang>/ABC-DEF segments to WebControllerPage', () => {
    mockCurrentPathname = '/en/ABC-DEF';
    render(<NextWebController />);
    expect(screen.getByTestId('web-controller')).toHaveAttribute('data-ns', 'ABC-DEF');
  });

  it('passes an empty namespace when the path segment is not a 3-3 code', () => {
    mockCurrentPathname = '/en/random';
    render(<NextWebController />);
    expect(screen.getByTestId('web-controller')).toHaveAttribute('data-ns', '');
  });

  it('passes an empty namespace when the path has no second segment', () => {
    mockCurrentPathname = '/';
    render(<NextWebController />);
    expect(screen.getByTestId('web-controller')).toHaveAttribute('data-ns', '');
  });

  it('renders the layout with the controller title and the sidebar/notifier', () => {
    mockCurrentPathname = '/en/ABC-DEF';
    render(<NextWebController />);
    expect(screen.getByTestId('layout')).toHaveAttribute(
      'data-title',
      'Controller - SikhiToTheMax'
    );
    expect(screen.getByTestId('notifier')).toBeInTheDocument();
    expect(screen.getByTestId('app-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('global-hotkeys')).toBeInTheDocument();
  });
});
