import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiStar, FiEye } from "react-icons/fi";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";

interface FilmThumb {
  poster_path: string;
  film_uuid?: string;
  film_title?: string;
  avg_rating?: number;
  view_count?: number;
}

interface GenreCardProps {
  name: string;
  description?: string;
  films?: FilmThumb[];
}

const POSTER_BASE = "https://posters.try-yugen.com/";
const THUMB_COUNT = 3;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const GenreCard: React.FC<GenreCardProps> = ({
  name,
  description,
  films = [],
}) => {
  const navigate = useNavigate();

  const mainPoster = films[0]?.poster_path
    ? `${POSTER_BASE}${films[0].poster_path}`
    : tempPoster;

  const thumbs: (FilmThumb | null)[] = [
    ...films.slice(0, THUMB_COUNT),
    ...Array<null>(Math.max(0, THUMB_COUNT - films.length)).fill(null),
  ];

  return (
    <div className="relative bg-surface text-foreground rounded-xl overflow-hidden border border-border transition-colors duration-200 hover:border-foreground/30">
      {/* Faded poster backdrop. The gradient keeps text readable in both themes
          because it fades into the card's own surface colour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url(${mainPoster})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/40"
      />

      <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight mb-1">
            {name || "Untitled Genre"}
          </h3>
          {description && (
            <p className="text-sm text-muted max-w-3xl">{description}</p>
          )}
        </div>

        <div className="flex gap-3">
          {thumbs.map((f, idx) =>
            f ? (
              <button
                key={f.film_uuid ?? idx}
                type="button"
                onClick={() => navigate(`/watch?uuid=${f.film_uuid}`)}
                aria-label={`Watch ${f.film_title || "film"}`}
                className={`group relative flex-1 min-w-0 max-w-32 aspect-[2/3] rounded-md overflow-hidden border border-border bg-surface-2 cursor-pointer ${focusRing}`}
              >
                <img
                  src={
                    f.poster_path
                      ? `${POSTER_BASE}${f.poster_path}`
                      : tempPoster
                  }
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />

                {/* Always dark, since it sits on a poster in either theme */}
                <span className="absolute inset-0 flex flex-col justify-end p-2 text-left bg-black/75 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 motion-reduce:transition-none">
                  <span className="text-white text-sm font-medium truncate">
                    {f.film_title || "Untitled"}
                  </span>
                  <span className="flex items-center justify-between text-white/70 text-xs mt-1">
                    <span className="flex items-center gap-1">
                      <FiStar className="text-emerald-400" />
                      {f.avg_rating ?? "—"}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiEye />
                      {f.view_count ?? 0}
                    </span>
                  </span>
                </span>
              </button>
            ) : (
              <div
                key={`empty-${idx}`}
                aria-hidden="true"
                className="flex-1 min-w-0 max-w-32 aspect-[2/3] rounded-md bg-surface-2 border border-border"
              />
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate(`/genre?genre=${encodeURIComponent(name)}`)}
          className={`self-start flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-foreground text-xs font-medium hover:border-brand hover:text-brand transition-colors cursor-pointer ${focusRing}`}
        >
          Explore {name}
          <FiArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default GenreCard;
