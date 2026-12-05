// src/pages/WatchlistPage.tsx
import * as React from "react";

import { useMyWatchlist } from "../features/watchlist/hooks/useGetMyWatchlist";
import FilmScrollRowDynamic from "../layouts/filmcard-scroll-h-dynamic";
import Loading from "../components/loading_kickflip";
const WatchlistPage: React.FC = () => {
  const { watchlist, loading } = useMyWatchlist();

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">My Watchlist</h1>
        <p className="text-sm text-muted">
          Save it, and watch it when the time is right
        </p>
      </div>
      <>
        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-border" />
          <span className="px-4 text-sm font-medium text-muted">
            Don’t forget about them!
          </span>
          <div className="flex-grow border-t border-border" />
        </div>{" "}
        {loading ? (
          <Loading />
        ) : watchlist.length === 0 ? (
          <p className="text-sm text-muted">No films in your watchlist yet.</p>
        ) : (
          <FilmScrollRowDynamic films={watchlist.map((item) => item.films)} />
        )}
      </>
    </>
  );
};

export default WatchlistPage;
