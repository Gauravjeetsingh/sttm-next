import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SearchInput from '../search-input';

let mockFormProps: any = null;

jest.mock('../../../components/Search/SearchForm', () => {
  const Mock = ({ children }: any) => children(mockFormProps);
  Mock.displayName = 'MockSearchForm';
  return { __esModule: true, default: Mock };
});

jest.mock('../../../components/Search/SearchBarGroup', () => {
  const Mock = (props: any) => (
    <button
      data-testid="submit-btn"
      data-wrapper-variant={String(props.wrapperVariant ?? '')}
      onClick={props.handleSubmit}
    >
      submit
    </button>
  );
  Mock.displayName = 'MockSearchBarGroup';
  return { __esModule: true, default: Mock };
});

jest.mock('../../../constants', () => ({
  SEARCH_TYPES: { AUTO_DETECT: 5 },
}));

describe('SearchInput', () => {
  beforeEach(() => {
    mockFormProps = {
      query: '',
      type: 0,
      source: 'all',
      writer: 'all',
      writers: [],
      raag: 'all',
      raags: [],
      placeholder: 'Search...',
      isShowKeyboard: false,
      setQueryAs: () => () => {},
      handleSearchSourceChange: () => {},
      handleSearchTypeChange: () => {},
      handleSearchWriterChange: () => {},
      handleSearchRaagChange: () => {},
      handleReset: () => {},
      autoDetectGurmukhi: false,
      handleAutoDetectGurmukhiToggle: () => {},
    };
  });

  it('does not call onSearch when the query is empty', () => {
    const onSearch = jest.fn();
    render(<SearchInput onSearch={onSearch} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not call onSearch when the query is whitespace', () => {
    mockFormProps.query = '   ';
    const onSearch = jest.fn();
    render(<SearchInput onSearch={onSearch} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('calls onSearch with trimmed query and current filters', () => {
    mockFormProps.query = '  hukam  ';
    mockFormProps.type = 1;
    mockFormProps.source = 'G';
    mockFormProps.writer = 'all';
    mockFormProps.raag = 'all';
    const onSearch = jest.fn();
    render(<SearchInput onSearch={onSearch} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onSearch).toHaveBeenCalledWith({
      query: 'hukam',
      type: 1,
      source: 'G',
      writer: 'all',
      raag: 'all',
      offset: 0,
    });
  });

  it('sets isGurmukhi: true when type === AUTO_DETECT and autoDetectGurmukhi is on', () => {
    mockFormProps.query = 'awid scu jugwid scu';
    mockFormProps.type = 5;
    mockFormProps.autoDetectGurmukhi = true;
    const onSearch = jest.fn();
    render(<SearchInput onSearch={onSearch} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'awid scu jugwid scu', isGurmukhi: true })
    );
  });

  it('does not set isGurmukhi when type is AUTO_DETECT but autoDetectGurmukhi is off', () => {
    mockFormProps.query = 'jap';
    mockFormProps.type = 5;
    mockFormProps.autoDetectGurmukhi = false;
    const onSearch = jest.fn();
    render(<SearchInput onSearch={onSearch} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onSearch).toHaveBeenCalledWith(expect.not.objectContaining({ isGurmukhi: true }));
  });

  it('forwards the wrapperVariant prop to SearchBarGroup', () => {
    mockFormProps.query = 'q';
    render(<SearchInput onSearch={() => {}} wrapperVariant="default" />);
    expect(screen.getByTestId('submit-btn')).toHaveAttribute('data-wrapper-variant', 'default');
  });
});
