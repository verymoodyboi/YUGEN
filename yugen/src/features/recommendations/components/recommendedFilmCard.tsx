import React from "react";
import { FiStar, FiEye } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { useFilm } from "../../stream/hooks/useFilmCard";
import { startScroll, resetScroll } from "../../stream/util/textScroll";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";

interface SimilarFilmCardProps {
  film: any;
  selected?: boolean;
  onClick?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const SimilarFilmCard: React.FC<SimilarFilmCardProps> = ({
  film,
  selected,
  onClick,
}) => {
  const navigate = useNavigate();
  const posterUrl = film.poster_path
    ? `https://posters.try-yugen.com/${film.poster_path}`
    : tempPoster;

  const titleContainerRef = React.useRef<HTMLDivElement | null>(null);
  const titleTextRef = React.useRef<HTMLSpanElement | null>(null);
  const genreContainerRef = React.useRef<HTMLDivElement | null>(null);
  const genreTextRef = React.useRef<HTMLSpanElement | null>(null);

  const isMobile = React.useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 768px)").matches;
  }, []);

  React.useEffect(() => {
    if (isMobile) {
      startScroll(
        titleTextRef.current,
        titleContainerRef.current,
        genreTextRef.current,
        genreContainerRef.current,
      );
    }

    return () => {
      resetScroll(titleTextRef.current, genreTextRef.current);
    };
  }, [isMobile]);

  const { uploader } = useFilm(film.film_uuid, film.uploader_id);

  // Cache-bust only when the avatar changes, not on every render
  const PFPurl = React.useMemo(
    () =>
      uploader?.pfp
        ? `https://pfps.try-yugen.com/${uploader.pfp}?t=${Date.now()}`
        : tempPFP,
    [uploader?.pfp],
  );

  const handleClick = () => {
    if (onClick) onClick();
    else navigate(`/watch?uuid=${film.film_uuid}`);
  };

  const genresText = (() => {
    try {
      const genres =
        typeof film.film_genre === "string"
          ? JSON.parse(film.film_genre)
          : film.film_genre;
      return Array.isArray(genres) && genres.length > 0
        ? genres.join(", ")
        : "No genre";
    } catch {
      return "No genre";
    }
  })();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={selected ? "true" : undefined}
      onClick={handleClick}
      onKeyDown={(e) => {
        // Ignore keys coming from the nested uploader button
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      onMouseEnter={() => {
        if (!isMobile) {
          startScroll(
            titleTextRef.current,
            titleContainerRef.current,
            genreTextRef.current,
            genreContainerRef.current,
          );
        }
      }}
      onMouseLeave={() => {
        if (!isMobile) {
          resetScroll(titleTextRef.current, genreTextRef.current);
        }
      }}
      className={`p-3 sm:p-4 border rounded-lg text-foreground cursor-pointer transition-colors duration-200 ${focusRing} ${
        selected
          ? "border-brand bg-surface-2"
          : "border-border bg-surface hover:border-foreground/30"
      }`}
    >
      <div className="flex items-start gap-4">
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

        <div className="flex-1 min-w-0 flex flex-col">
          <div
            ref={titleContainerRef}
            className="overflow-hidden whitespace-nowrap max-w-[140px] sm:max-w-[200px]"
          >
            <span
              ref={titleTextRef}
              className="inline-block font-medium text-sm"
            >
              {film.film_title}
            </span>
          </div>

          <div
            ref={genreContainerRef}
            className="overflow-hidden whitespace-nowrap max-w-[140px] sm:max-w-[200px]"
          >
            <span
              ref={genreTextRef}
              className="inline-block text-sm text-muted"
            >
              {genresText}
            </span>
          </div>

          <div className="flex items-center gap-4 mt-1 text-xs text-muted">
            <div className="flex items-center gap-1">
              <FiEye size={14} />
              <span>{film.view_count ?? 0}</span>
            </div>

            <div className="flex items-center gap-1">
              <FiStar size={14} />
              <span>{film.avg_rating ?? "N/A"}</span>
            </div>
          </div>

          {uploader?.username ? (
            <button
              type="button"
              className={`flex items-center gap-1.5 mt-2 w-32 text-left text-muted hover:text-foreground transition-colors rounded-full ${focusRing}`}
              onClick={(e) => {
                e.stopPropagation();
                navigate(
                  `/@?username=${encodeURIComponent(uploader.username ?? "")}`,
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

              <span className="text-[11px] truncate">{uploader.username}</span>
            </button>
          ) : (
            <div className="text-xs text-muted/70 mt-2">
              Loading uploader...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimilarFilmCard;
