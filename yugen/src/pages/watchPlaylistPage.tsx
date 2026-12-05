// src/pages/WatchPlaylist.tsx
import * as React from "react";
import { useSearchParams } from "react-router-dom";
import Film from "../features/stream/components/film";
import { useAddHistory } from "../features/history/useHistory";
import PlaylistSection from "../features/playlist/components/playlist";
import Thoughts from "../features/thoughts/components/thoughts";
import { useSimilarFilms } from "../features/recommendations/hooks/useSimilarFilms";
import SimilarFilmCard from "../features/recommendations/components/recommendedFilmCard";
import Loading from "../components/loading_kickflip";
import AuthActionGuard from "../components/clickWrapper";

// Underline tabs (tokens come from App.css)
const tabClass = (active: boolean) =>
  `-mb-px border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
    active
      ? "border-brand text-foreground"
      : "border-transparent text-muted hover:text-foreground"
  }`;

const WatchPlaylist: React.FC = () => {
  const [searchParams] = useSearchParams();

  const uuid = searchParams.get("uuid");
  const { films: similarFilms, isLoading } = useSimilarFilms(uuid || undefined);

  const playlistId =
    searchParams.get("list_id") ||
    searchParams.get("playlist_id") ||
    searchParams.get("playlist") ||
    null;

  //console.log(" WatchPlaylist params:", { uuid, playlistId });

  const [activeTab, setActiveTab] = React.useState<
    "thoughts" | "playlist" | "recommended"
  >("thoughts");

  useAddHistory(uuid || undefined);
  const [nextFilmTrigger, setNextFilmTrigger] = React.useState(0);

  return (
    <>
      <div className="flex flex-col gap-6 p-4 min-h-screen text-foreground">
        {uuid ? (
          <>
            {/* Film */}
            <Film filmId={uuid} />

            {/* Tabs */}
            <div
              role="tablist"
              className="flex gap-6 mt-6 border-b border-border"
            >
              <button
                onClick={() => setActiveTab("thoughts")}
                role="tab"
                aria-selected={activeTab === "thoughts"}
                className={tabClass(activeTab === "thoughts")}
              >
                Thoughts
              </button>

              <button
                onClick={() => setActiveTab("playlist")}
                role="tab"
                aria-selected={activeTab === "playlist"}
                className={tabClass(activeTab === "playlist")}
              >
                Playlist
              </button>
              <button
                onClick={() => setActiveTab("recommended")}
                role="tab"
                aria-selected={activeTab === "recommended"}
                className={tabClass(activeTab === "recommended")}
              >
                Recommended
              </button>
            </div>

            {/* Tab content */}
            <div className="mt-4">
              {activeTab === "thoughts" ? (
                <AuthActionGuard>
                  <Thoughts filmId={uuid} />
                </AuthActionGuard>
              ) : activeTab === "playlist" ? (
                <PlaylistSection
                  playlistId={playlistId}
                  currentFilmId={uuid}
                  nextFilmTrigger={nextFilmTrigger}
                />
              ) : (
                <div className="space-y-4">
                  {isLoading ? (
                    <Loading />
                  ) : similarFilms.length > 0 ? (
                    similarFilms.map((film) => (
                      <SimilarFilmCard key={film.film_uuid} film={film} />
                    ))
                  ) : (
                    <p className="text-muted text-sm">
                      No similar films found yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <p className="text-lg text-muted">No film selected</p>
        )}
      </div>
    </>
  );
};

export default WatchPlaylist;
