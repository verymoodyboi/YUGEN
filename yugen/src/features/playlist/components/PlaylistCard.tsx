import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../../../lib/supabaseClient";
import { useAuth } from "../../../contexts/AuthContext";
import { usePlaylistCard } from "../hooks/usePlaylistCard";
import LocalMoviesIcon from "@mui/icons-material/LocalMovies";
import PlaylistPlayIcon from "@mui/icons-material/PlaylistPlay";
import VideocamIcon from "@mui/icons-material/Videocam";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import BookmarkAddIcon from "@mui/icons-material/BookmarkAdd";
import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";

import { useToast } from "../../../components/toaster";
import AuthActionGuard from "../../../components/clickWrapper";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const PlaylistCard = ({ playlist, onLocalChange, onLocalDelete }: any) => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  const {
    isPublic,
    handleTogglePublic,
    handleDeletePlaylist,
    handleUpdateName,
    isSaved,
    handleToggleSaved,
  } = usePlaylistCard(playlist);

  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(playlist.playlist_name);

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [animatePopup, setAnimatePopup] = useState(false);

  const ownsPlaylist = userInfo?.username === playlist?.creator?.username;

  // Copy before sorting so we never mutate the prop
  const posters = [...(playlist.playlist_films || [])]
    .sort((a: any, b: any) => a.film_index - b.film_index)
    .slice(0, 3);
  const toast = useToast();
  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest(".ignore-click")) return;
    if (!playlist.playlist_films?.length) {
      return toast.warn("This playlist is empty!");
    }
    navigate(
      `/watchplaylist?uuid=${playlist.playlist_films?.[0]?.films?.film_uuid}&list_id=${playlist.playlist_uuid}`,
      { state: { playlist } },
    );
  };

  const handleNameSave = () => {
    handleUpdateName(newName);
    onLocalChange?.(playlist.playlist_uuid, { playlist_name: newName });
    setIsEditingName(false);
  };

  const openConfirmDelete = () => {
    setShowConfirmDelete(true);
    setTimeout(() => setAnimatePopup(true), 10);
  };

  const closeConfirmDelete = () => {
    setAnimatePopup(false);
    setTimeout(() => setShowConfirmDelete(false), 200);
  };

  // Close the delete confirmation with Escape
  useEffect(() => {
    if (!showConfirmDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConfirmDelete();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showConfirmDelete]);

  return (
    <>
      <div
        onClick={handleCardClick}
        className="rounded-xl w-60 bg-surface text-foreground border border-border overflow-hidden cursor-pointer transition-colors duration-200 hover:border-foreground/30 mt-2 ml-2"
      >
        <div className="flex w-full aspect-[6/3] border-b border-border">
          {posters.length > 0 ? (
            posters.map((pf: any, idx: number) => (
              <div key={idx} className="flex-1 overflow-hidden">
                <img
                  src={
                    pf.films?.poster_path
                      ? supabase.storage
                          .from("posters")
                          .getPublicUrl(pf.films?.poster_path).data.publicUrl +
                        (pf.updated_at
                          ? `?v=${new Date(pf.updated_at).getTime()}`
                          : "")
                      : tempPoster
                  }
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== tempPoster) {
                      img.src = tempPoster;
                    }
                  }}
                  alt={pf.films?.film_title || "Film poster"}
                  className="w-full h-full object-cover"
                />
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center w-full bg-surface-2">
              <PlaylistPlayIcon className="text-6xl text-muted" />
            </div>
          )}
          {posters.length > 0 &&
            Array.from({ length: Math.max(0, 3 - posters.length) }).map(
              (_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex-1 flex items-center justify-center bg-surface-2"
                >
                  <LocalMoviesIcon className="text-4xl text-muted/70" />
                </div>
              ),
            )}
        </div>

        <div className="p-3 flex justify-between items-start">
          <div className="text-left flex flex-col gap-1 max-w-[140px]">
            <div className="flex items-center gap-1 min-w-0">
              <PlaylistPlayIcon
                fontSize="small"
                className="shrink-0 text-muted"
              />

              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    className={`border border-border bg-background text-foreground rounded px-1 py-0.5 text-sm w-28 ${focusRing}`}
                    value={newName}
                    aria-label="Playlist name"
                    onChange={(e) => setNewName(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <button
                    type="button"
                    aria-label="Save name"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNameSave();
                    }}
                    className={`text-brand rounded-full ${focusRing}`}
                  >
                    <CheckIcon fontSize="small" />
                  </button>
                </div>
              ) : (
                <>
                  <span
                    className="block min-w-0 overflow-hidden whitespace-nowrap text-ellipsis text-sm font-medium"
                    title={playlist.playlist_name}
                  >
                    {playlist.playlist_name}
                  </span>

                  {ownsPlaylist && (
                    <button
                      type="button"
                      aria-label="Rename playlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditingName(true);
                      }}
                      className={`shrink-0 text-muted hover:text-foreground transition-colors rounded-full ${focusRing}`}
                    >
                      <EditIcon fontSize="small" />
                    </button>
                  )}
                </>
              )}
            </div>

            <p
              className="text-xs text-muted hover:text-foreground transition-colors overflow-hidden whitespace-nowrap text-ellipsis cursor-pointer"
              title={playlist.creator?.username}
              onClick={(e) => {
                e.stopPropagation();
                navigate(
                  `/@?username=${encodeURIComponent(
                    playlist.creator?.username,
                  )}`,
                );
              }}
            >
              by @{playlist.creator?.username || ""}
            </p>
          </div>

          <div className="text-center text-muted">
            <VideocamIcon />
            <p className="text-xs">{playlist.film_count ?? "N/A"}</p>
          </div>
        </div>

        <div className="ignore-click flex items-center justify-between border-t border-border h-16 px-3">
          <div className="flex items-center gap-2 text-muted">
            {isPublic ? (
              <>
                <VisibilityIcon fontSize="small" />
                <span className="text-xs">Public</span>
              </>
            ) : (
              <>
                <VisibilityOffIcon fontSize="small" />
                <span className="text-xs">Private</span>
              </>
            )}
          </div>

          {ownsPlaylist ? (
            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  aria-label="Make playlist public"
                  checked={isPublic || false}
                  onChange={handleTogglePublic}
                />
                <div className="w-10 h-5 rounded-full bg-foreground/20 peer-checked:bg-brand transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:h-4 after:w-4 after:rounded-full after:transition-all peer-checked:after:translate-x-5" />
              </label>

              <button
                type="button"
                aria-label="Delete playlist"
                onClick={(e) => {
                  e.stopPropagation();
                  openConfirmDelete();
                }}
                className={`p-1.5 rounded-full text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors ${focusRing}`}
              >
                <DeleteIcon fontSize="small" />
              </button>
            </div>
          ) : (
            <AuthActionGuard>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleSaved();
                }}
                className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-colors ${focusRing} ${
                  isSaved
                    ? "border-brand text-brand"
                    : "border-border text-foreground hover:border-brand hover:text-brand"
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkAddedIcon fontSize="small" /> Unsave
                  </>
                ) : (
                  <>
                    <BookmarkAddIcon fontSize="small" /> Save
                  </>
                )}
              </button>
            </AuthActionGuard>
          )}
        </div>
      </div>

      {showConfirmDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-playlist-title"
          onClick={(e) => {
            e.stopPropagation();
            closeConfirmDelete();
          }}
          className={`fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${
            animatePopup ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex flex-col items-center text-center p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl w-full max-w-sm transition duration-200 motion-reduce:transition-none ${
              animatePopup ? "scale-100" : "scale-95"
            }`}
          >
            <h2
              id="delete-playlist-title"
              className="text-xl font-semibold tracking-tight mb-2"
            >
              Delete playlist?
            </h2>
            <p className="text-sm text-muted mb-5">
              <span className="font-medium text-foreground">
                {playlist.playlist_name}
              </span>{" "}
              will be permanently deleted. This can't be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeConfirmDelete}
                className={`px-5 py-2 rounded-full border border-border text-sm font-medium hover:bg-surface-2 transition-colors ${focusRing}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeletePlaylist();
                  onLocalDelete?.(playlist.playlist_uuid);
                  closeConfirmDelete();
                }}
                className={`px-5 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors ${focusRing}`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PlaylistCard;
