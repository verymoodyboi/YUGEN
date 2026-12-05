import * as React from "react";
import PlayListCard from "../features/playlist/components/PlaylistCard";
import NewPlaylist from "../features/playlist/components/new-playlist-form";
import { usePlaylist } from "../features/playlist/hooks/usePlaylist";
import Loading from "../components/loading_kickflip";

const PlaylistsPage: React.FC = () => {
  const [isOpenAdd, setIsOpenAdd] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const {
    myPlaylists,
    savedPlaylists,
    loading,
    savedLoading,
    fetchMyPlaylists,
    fetchMySavedPlaylists,
    handleLocalPlaylistUpdate,
    handleLocalPlaylistDelete,
  } = usePlaylist();

  React.useEffect(() => {
    fetchMyPlaylists();
    fetchMySavedPlaylists();
  }, [fetchMyPlaylists, fetchMySavedPlaylists]);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredMyPlaylists = React.useMemo(() => {
    if (!normalizedSearch) return myPlaylists;

    return myPlaylists.filter((p) =>
      p.playlist_name?.toLowerCase().includes(normalizedSearch),
    );
  }, [myPlaylists, normalizedSearch]);

  const filteredSavedPlaylists = React.useMemo(() => {
    if (!normalizedSearch) return savedPlaylists;

    return savedPlaylists.filter((p) =>
      p.playlist_name?.toLowerCase().includes(normalizedSearch),
    );
  }, [savedPlaylists, normalizedSearch]);

  return (
    <>
      <div className="flex flex-col space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            My Playlists
          </h1>
          <p className="text-sm text-muted">Organize your film library</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            className="flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-brand/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setIsOpenAdd(true)}
          >
            + Create a playlist
          </button>

          {/* 🔍 Search */}
          <input
            type="text"
            placeholder="Search playlists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search playlists"
            className="px-3 py-2 rounded-md border border-border bg-background text-foreground placeholder:text-muted text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>

        {/* ===================== */}
        {/* My Playlists */}
        {/* ===================== */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">My Playlists</h2>

          {loading ? (
            <Loading />
          ) : filteredMyPlaylists.length === 0 ? (
            <p className="text-sm text-muted">No playlists found.</p>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {filteredMyPlaylists.map((playlist) => (
                <div
                  key={playlist.playlist_uuid}
                  className="snap-start shrink-0"
                >
                  <PlayListCard
                    playlist={playlist}
                    onLocalChange={handleLocalPlaylistUpdate}
                    onLocalDelete={handleLocalPlaylistDelete}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ===================== */}
        {/* Saved Playlists */}
        {/* ===================== */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">
            Saved Playlists
          </h2>

          {savedLoading ? (
            <Loading />
          ) : filteredSavedPlaylists.length === 0 ? (
            <p className="text-sm text-muted">
              {searchTerm
                ? "No saved playlists match your search."
                : "You haven’t saved any playlists yet."}
            </p>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {filteredSavedPlaylists.map((playlist) => (
                <div
                  key={playlist.playlist_uuid}
                  className="snap-start shrink-0"
                >
                  <PlayListCard playlist={playlist} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Create Playlist Modal */}
      {isOpenAdd && (
        <NewPlaylist
          isOpen={isOpenAdd}
          onClose={() => setIsOpenAdd(false)}
          onCreated={fetchMyPlaylists}
        />
      )}
    </>
  );
};

export default PlaylistsPage;
