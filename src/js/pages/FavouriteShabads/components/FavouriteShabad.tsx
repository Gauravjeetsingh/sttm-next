import React, { useState, useEffect } from 'react'

import { buildApiUrl } from '@sttm/banidb';
import { apiClient } from '@/util/api-client';
import { isKeyExists } from '@/util';

import { useFavourite } from '@/hooks';
import SearchResult from '@/components/Search/SearchResults/SearchResult';
import SearchResultsSkeleton from '@/components/Search/SearchResults/SearchResultsSkeleton';
import { useGetUser } from '@/hooks';

import { IUser } from '@/types/user'
import convertApiDataToFavoriteShabad from '../utils/convert-api-data-to-favorite-shabad';
import getFormattedShabads from '@/pages/FavouriteShabads/utils/getFormattedFavShabads';
import FavouriteBaniCard, { FavouriteBani } from './FavouriteBaniCard';

const FavouriteShabads = () => {
  const { isLoading: isUserLoading } = useGetUser<IUser>()
  const {
    favourites,
    isFavouritesLoading,
    isFavouritesError,
    refetchFavourites,
    removeFavouriteBani,
  } = useFavourite();
  // A favourite is either a shabad (shabadId) or a whole bani (baniId). The
  // list comes back from the DB newest-first; we render it in that same order,
  // each entry as its own card type (bani or shabad).
  const shabadFavourites = favourites.filter((f) => f.shabadId != null);
  const baniFavourites = favourites.filter((f) => f.baniId != null);
  // Re-fetch when the set of ids changes, not just its size: removing one
  // favourite and adding another keeps the length the same.
  const shabadIdsKey = shabadFavourites.map((f) => f.shabadId).join(',')
  const baniIdsKey = baniFavourites.map((f) => f.baniId).join(',')
  const [shabadsLoading, setShabadsLoading] = useState(true)
  const [banisLoading, setBanisLoading] = useState(true)
  const [shabadsFailed, setShabadsFailed] = useState(false)
  // Bumped by "Try again" so the effects below run again.
  const [attempt, setAttempt] = useState(0)
  const [shabadsListing, setShabadsListing] = useState<ReturnType<typeof convertApiDataToFavoriteShabad>[]>([])
  const [banisListing, setBanisListing] = useState<FavouriteBani[]>([])

  useEffect(() => {
    if (!shabadIdsKey) {
      setShabadsListing([])
      setShabadsFailed(false)
      setShabadsLoading(false);
      return
    }
    // Ignore a response that arrives after the list has changed again.
    let current = true
    setShabadsLoading(true)
    setShabadsFailed(false)
    const url = encodeURI(buildApiUrl({ API_URL: process.env.API_URL, id: shabadIdsKey as unknown as number }));

    apiClient(url)
      .then(data => {
        if (!current) return
        // apiClient resolves to undefined when the request fails.
        if (!data) {
          setShabadsFailed(true)
          return
        }
        let shabadsArray: ReturnType<typeof convertApiDataToFavoriteShabad>[] = []
        if (isKeyExists(data, 'shabadIds')) {
          // Multiple ids: shabads come back in a `shabads` array.
          shabadsArray = getFormattedShabads(data.shabads, shabadFavourites)
            .map(convertApiDataToFavoriteShabad)
        } else {
          // Single id: the shabad is at the top level (no `shabads` array).
          const [formatted] = getFormattedShabads([data], shabadFavourites)
          shabadsArray.push(convertApiDataToFavoriteShabad(formatted))
        }
        setShabadsListing(shabadsArray)
      })
      .catch(() => {
        if (current) setShabadsFailed(true)
      })
      .finally(() => {
        if (current) setShabadsLoading(false);
      })
    return () => {
      current = false
    }
  }, [shabadIdsKey, attempt])

  // Bani favourites: fetch each bani for its name (both encodings + english),
  // which the card renders exactly like a favourite shabad.
  useEffect(() => {
    if (!baniIdsKey) {
      setBanisListing([])
      setBanisLoading(false)
      return
    }
    let current = true
    setBanisLoading(true)
    Promise.all(
      baniFavourites.map((f) =>
        fetch(`${process.env.BANIS_API_URL}/${f.baniId}`)
          .then((r) => r.json())
          .then((data) => ({
            baniId: f.baniId as number,
            gurmukhi: data?.baniInfo?.gurmukhi ?? '',
            unicode: data?.baniInfo?.unicode ?? '',
            english: data?.baniInfo?.english ?? '',
          })),
      ),
    )
      .then((results) => {
        if (current) setBanisListing(results)
      })
      .catch(() => {
        if (current) setBanisListing([])
      })
      .finally(() => {
        if (current) setBanisLoading(false)
      })
    return () => {
      current = false
    }
  }, [baniIdsKey, attempt])

  // Until the favourites themselves have arrived, an empty list means "not
  // loaded yet", not "none": showing the empty message then is what made
  // people refresh until the list turned up.
  if (isUserLoading || isFavouritesLoading) {
    return <SearchResultsSkeleton label="Loading favourite Shabads" />
  }

  if (isFavouritesError || shabadsFailed) {
    return (
      <div className="favourite-shabads">
        <h2 className="favourite-shabads-heading">Favourite Shabads</h2>
        <div className="favourite-shabads-list">
          <p className="favourite-shabads-no-select">
            We couldn&apos;t load your favourite Shabads.{' '}
            <button
              type="button"
              className="favourite-shabads-retry"
              onClick={() => {
                if (isFavouritesError) refetchFavourites()
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </button>
          </p>
        </div>
      </div>
    )
  }

  // Look up prepared card data by id so we can render `favourites` in DB order.
  const baniById = new Map(banisListing.map((b) => [b.baniId, b]))
  const shabadById = new Map(shabadsListing.map((s) => [s.shabadId, s]))
  const isDataLoading = shabadsLoading || banisLoading
  const hasAny = shabadsListing.length > 0 || banisListing.length > 0

  return (
    <div className="favourite-shabads">
      <h2 className="favourite-shabads-heading">Favourite Shabads</h2>

      <div className='favourite-shabads-list'>
        {isDataLoading ? (
          <SearchResultsSkeleton label="Loading favourite Shabads" />
        ) : hasAny ? (
          <ul className="search-results-display">
            {favourites.map((fav) => {
              if (fav.baniId != null) {
                const bani = baniById.get(fav.baniId)
                return bani ? (
                  <FavouriteBaniCard
                    key={`bani-${fav.baniId}`}
                    bani={bani}
                    onRemove={(baniId) => removeFavouriteBani.mutate(baniId)}
                  />
                ) : null
              }
              const shabad = shabadById.get(fav.shabadId ?? undefined)
              // No search context on the favourites page — q/type/source omit
              // cleanly from the shabad link (NaN/'' are filtered out).
              return shabad ? (
                <SearchResult key={`shabad-${fav.shabadId}`} shabad={shabad} q="" type={NaN} source="" />
              ) : null
            })}
          </ul>
        ) : (
          <p className="favourite-shabads-no-select"> There is no favourite shabad selected. Add some shabads to your list of favourite shabads. </p>
        )}
      </div>
    </div>
  )
}

export default FavouriteShabads
