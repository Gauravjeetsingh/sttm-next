import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

let mockUserLoading = true;
let mockFavourites: Array<{ shabadId: number }> = [];
let mockFavouritesLoading = false;
let mockFavouritesError = false;
const mockRefetchFavourites = jest.fn();
const mockApiClient = jest.fn();

jest.mock('@/hooks', () => ({
  useFavourite: () => ({
    favourites: mockFavourites,
    isFavouritesLoading: mockFavouritesLoading,
    isFavouritesError: mockFavouritesError,
    refetchFavourites: mockRefetchFavourites,
  }),
  useGetUser: () => ({ isLoading: mockUserLoading }),
}));

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: Record<string, unknown>) => unknown) => selector({}),
}));

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: () => '/api/shabads',
}));

jest.mock('@/util/api-client', () => ({
  apiClient: (...args: unknown[]) => mockApiClient(...args),
}));

jest.mock('@/util', () => ({
  isKeyExists: jest.fn(),
}));

jest.mock('../../utils/convert-api-data-to-favorite-shabad', () => jest.fn());
jest.mock('../../utils/getFormattedFavShabads', () => jest.fn());
jest.mock('@/components/Search/SearchResults/SearchResult', () => () => null);
jest.mock('../FavouriteBaniCard', () => () => null);

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Skeleton: ({ className, variant = 'text' }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

import FavouriteShabads from '../FavouriteShabad';

describe('Favourite Shabads loading states', () => {
  beforeEach(() => {
    mockUserLoading = true;
    mockFavourites = [];
    mockFavouritesLoading = false;
    mockFavouritesError = false;
    mockRefetchFavourites.mockReset();
    mockApiClient.mockReset();
  });

  it('renders result-shaped skeletons while user data loads', () => {
    const { container } = render(<FavouriteShabads />);

    expect(screen.getByRole('status', { name: 'Loading favourite Shabads' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.search-results-skeleton__item')).toHaveLength(6);
  });

  it('keeps the page heading visible while favourite Shabads load', () => {
    mockUserLoading = false;
    mockFavourites = [{ shabadId: 1 }];
    mockApiClient.mockReturnValue(new Promise(() => undefined));

    const { container } = render(<FavouriteShabads />);

    expect(screen.getByRole('heading', { name: 'Favourite Shabads' }))
      .toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading favourite Shabads' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Loading Shabads...')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.search-results-skeleton__item')).toHaveLength(6);
  });

  // The bug: the user loaded first, the favourites had not arrived yet, and the
  // page said there were none, so people refreshed until the list showed up.
  it('does not say there are no favourites while they are still loading', () => {
    mockUserLoading = false;
    mockFavouritesLoading = true;

    render(<FavouriteShabads />);

    expect(screen.getByRole('status', { name: 'Loading favourite Shabads' })).toBeInTheDocument();
    expect(screen.queryByText(/There is no favourite shabad selected/)).not.toBeInTheDocument();
  });

  it('says the favourites could not load, and tries again on request', () => {
    mockUserLoading = false;
    mockFavouritesError = true;

    render(<FavouriteShabads />);

    expect(screen.getByText(/We couldn.t load your favourite Shabads/)).toBeInTheDocument();
    expect(screen.queryByText(/There is no favourite shabad selected/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(mockRefetchFavourites).toHaveBeenCalledTimes(1);
  });

  it('offers to try again when the shabads themselves fail to load', async () => {
    mockUserLoading = false;
    mockFavourites = [{ shabadId: 1 }];
    mockApiClient.mockResolvedValueOnce(undefined);

    render(<FavouriteShabads />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument(),
    );
    mockApiClient.mockReturnValue(new Promise(() => undefined));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(mockApiClient).toHaveBeenCalledTimes(2);
  });

  it('still says there are none when the list really is empty', () => {
    mockUserLoading = false;

    render(<FavouriteShabads />);

    expect(screen.getByText(/There is no favourite shabad selected/)).toBeInTheDocument();
  });
});
