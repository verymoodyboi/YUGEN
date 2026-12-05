import * as React from "react";
import PlaylistPlayIcon from "@mui/icons-material/PlaylistPlay";
import AddIcon from "@mui/icons-material/Add";
import { usePlaylist } from "../hooks/usePlaylist";
import { useToast } from "../../../components/toaster";

interface NewPlaylistProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const NewPlaylist: React.FC<NewPlaylistProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const toast = useToast();
  const [playlistName, setPlaylistName] = React.useState("");
  const [isPublic, setIsPublic] = React.useState(false);

  const { creating, handleCreatePlaylist } = usePlaylist();

  const [visible, setVisible] = React.useState(false);
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => setVisible(true), 10);
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;

    const requestClose = () => {
      setVisible(false);
      setTimeout(() => onClose(), 200);
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        requestClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, isOpen]);

  const handleSubmit = async () => {
    if (!playlistName.trim()) {
      toast.warn("Please name the playlist.");
      return;
    }
    try {
      const success = await handleCreatePlaylist(playlistName, isPublic);
      if (success) {
        toast.success("Playlist created!");
        setPlaylistName("");
        setIsPublic(false);

        setVisible(false);
        setTimeout(() => {
          onClose();
          onCreated?.();
        }, 200);
      } else {
        toast.error("Failed to create playlist");
      }
    } catch {
      toast.error("Failed to create playlist");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-playlist-title"
      className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/50 backdrop-blur-sm"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex flex-col gap-5 w-full max-w-sm p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl transition duration-200 ease-out motion-reduce:transition-none ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            setTimeout(() => onClose(), 200);
          }}
          aria-label="Close"
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground text-2xl leading-none rounded-full hover:bg-surface-2 transition-colors ${focusRing}`}
        >
          ×
        </button>

        <div className="flex flex-col items-center gap-2 text-center">
          <PlaylistPlayIcon className="text-brand" style={{ fontSize: 40 }} />
          <h3
            id="new-playlist-title"
            className="text-xl font-semibold tracking-tight"
          >
            Create playlist
          </h3>
        </div>

        <input
          type="text"
          placeholder="Playlist name"
          aria-label="Playlist name"
          value={playlistName}
          onChange={(e) => setPlaylistName(e.target.value)}
          className={`w-full rounded-lg border border-border bg-background text-foreground placeholder:text-muted px-3 py-2 ${focusRing}`}
        />

        <div className="flex items-center gap-2">
          <input
            id="new-playlist-public"
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="w-4 h-4 accent-brand cursor-pointer"
          />
          <label
            htmlFor="new-playlist-public"
            className="text-sm text-foreground cursor-pointer"
          >
            Make this playlist public
          </label>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={creating}
          className={`w-full px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 ${focusRing}`}
        >
          <AddIcon fontSize="small" /> {creating ? "Creating..." : "Create"}
        </button>
      </div>
    </div>
  );
};

export default NewPlaylist;
