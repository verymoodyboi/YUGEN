import React from "react";
import supabase from "../../../lib/supabaseClient";
import { FiEye, FiStar } from "react-icons/fi";
import { useFilm } from "../../stream/hooks/useFilmCard";
import { useNavigate } from "react-router-dom";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";

interface PlaylistItemProps {
  pf: any;
  selected: boolean;
  onClick: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const PlaylistItem: React.FC<PlaylistItemProps> = ({
  pf,
  selected,
  onClick,
}) => {
  const film = pf.films || pf;

  const { uploader } = useFilm(undefined, film.uploader_id);

  const posterUrl = film.poster_path
    ? supabase.storage.from("posters").getPublicUrl(film.poster_path).data
        .publicUrl +
      (film.updated_at ? `?v=${new Date(film.updated_at).getTime()}` : "")
    : tempPoster;
  const PFPurl = uploader?.pfp
    ? supabase.storage.from("pfps").getPublicUrl(uploader?.pfp).data.publicUrl +
      (uploader?.updated_at
        ? `?v=${new Date(uploader?.updated_at).getTime()}`
        : "")
    : tempPFP;
  const navigate = useNavigate();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={selected ? "true" : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        // Ignore keys coming from the nested uploader button
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`p-3 sm:p-4 border rounded-lg text-foreground cursor-pointer transition-colors duration-200 ${focusRing} ${
        selected
          ? "border-brand bg-surface-2"
          : "border-border bg-surface hover:border-foreground/30"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <img
          src={posterUrl}
          alt="Film thumbnail"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== tempPoster) {
              img.src = tempPoster;
            }
          }}
          className="w-20 h-28 object-cover rounded-md border border-border flex-shrink-0"
        />

        <div className="flex-1 flex flex-col min-w-0">
          <h3 className="text-base font-medium truncate">{film.film_title}</h3>
          <p className="text-sm text-muted truncate">
            {film.film_genre || "No genre"}
          </p>

          {uploader?.username && (
            <button
              type="button"
              className={`flex items-center gap-1.5 mt-1 w-full sm:w-32 flex-shrink-0 text-left text-muted hover:text-foreground transition-colors rounded-full ${focusRing}`}
              onClick={(e) => {
                e.stopPropagation();
                navigate(
                  `/@?username=${encodeURIComponent(uploader?.username ?? "")}`,
                );
              }}
            >
              <img
                src={PFPurl}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== tempPFP) {
                    img.src = tempPFP;
                  }
                }}
                alt=""
                className="w-5 h-5 rounded-full object-cover flex-shrink-0"
              />

              <span className="text-[11px] truncate" title={uploader.username}>
                {uploader.username.length > 10
                  ? `${uploader.username.slice(0, 10)}...`
                  : uploader.username}
              </span>
            </button>
          )}
        </div>

        <div className="flex sm:flex-col items-start sm:items-end gap-3 sm:gap-2 text-sm text-muted flex-shrink-0 mt-2 sm:mt-0">
          <div className="flex items-center gap-1">
            <FiEye size={16} /> <span>{film.view_count ?? 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <FiStar size={16} /> <span>{film.avg_rating ?? "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaylistItem;
