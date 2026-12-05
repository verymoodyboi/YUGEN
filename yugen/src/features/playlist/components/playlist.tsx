import { useNavigate } from "react-router-dom";
import { FiShuffle } from "react-icons/fi";
import { useAuth } from "../../../contexts/AuthContext";
import { usePlaylist } from "../hooks/useWatchPlaylist";
import PlaylistItem from "./playlistFilmCard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const PlaylistSection = ({
  playlistId,
  currentFilmId,
  nextFilmTrigger,
}: {
  playlistId?: string | null;
  currentFilmId?: string | null;
  nextFilmTrigger: any;
}) => {
  const { getAccessToken } = useAuth();
  const navigate = useNavigate();

  const { playlist, films, loading } = usePlaylist(
    playlistId,
    currentFilmId,
    getAccessToken,
  );

  const handleShufflePlay = () => {
    if (!films.length) return;

    if (films.length === 1) {
      const onlyFilm = films[0]?.films?.film_uuid;
      if (onlyFilm)
        navigate(`/watchplaylist?uuid=${onlyFilm}&playlist=${playlistId}`);
      return;
    }

    let pickedFilm;
    let safety = 0;

    do {
      const randomIndex = Math.floor(Math.random() * films.length);
      pickedFilm = films[randomIndex]?.films?.film_uuid;
      safety++;
    } while (pickedFilm === currentFilmId && safety < 10);

    if (pickedFilm) {
      navigate(`/watchplaylist?uuid=${pickedFilm}&playlist=${playlistId}`);
    }
  };

  if (loading)
    return (
      <div className="text-muted text-sm animate-pulse">Loading playlist...</div>
    );

  if (!playlist)
    return (
      <div className="text-muted text-sm">
        Playlist not found or failed to load.
      </div>
    );

  return (
    <div className="w-full max-w-3xl mx-auto border border-border rounded-xl bg-surface text-foreground p-4 mt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight truncate">
            {playlist.playlist_name || "Untitled Playlist"}
          </h2>
          <p className="text-muted text-sm">
            by{" "}
            <span className="hover:text-foreground hover:underline cursor-pointer transition-colors">
              @{playlist.users?.username || "unknown"}
            </span>{" "}
            • {playlist.film_count ?? films.length} films
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleShufflePlay}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border border-border text-foreground text-sm font-medium hover:border-brand hover:text-brand transition-colors cursor-pointer ${focusRing}`}
          >
            <FiShuffle /> Shuffle
          </button>
        </div>
      </div>

      {/* p-1 leaves room for focus rings so overflow doesn't clip them */}
      <div className="flex flex-col gap-3 max-h-[70vh] overflow-y-auto p-1">
        {films.length > 0 ? (
          films.map((pf, i) => {
            const isActive = pf.films?.film_uuid === currentFilmId;
            return (
              <PlaylistItem
                key={pf.films?.film_uuid || i}
                pf={pf}
                selected={!!isActive}
                onClick={() =>
                  navigate(
                    `/watchplaylist?uuid=${pf.films.film_uuid}&playlist=${playlistId}`,
                  )
                }
              />
            );
          })
        ) : (
          <p className="text-muted text-sm text-center py-4">
            No films in this playlist.
          </p>
        )}
      </div>
    </div>
  );
};

export default PlaylistSection;
