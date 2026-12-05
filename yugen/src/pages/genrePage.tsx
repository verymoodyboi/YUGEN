import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { useFilmsByGenre } from "../features/recommendations/hooks/useFilmsByGenre";
import { useGenresWithFilms } from "../features/genres/useGenres";
import FilmCard from "../components/filmCard-2x3";
import { FiStar, FiEye } from "react-icons/fi";
import Loading from "../components/loading_kickflip";
const GenrePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const genreName = searchParams.get("genre") || undefined;

  const { films, loading, hasMore, fetchNextPage } = useFilmsByGenre(genreName);
  const { genres } = useGenresWithFilms();

  const genreInfo = React.useMemo(
    () => genres?.find((g) => g.genre === genreName),
    [genres, genreName],
  );

  const mainPoster =
    films.length > 0
      ? `https://posters.try-yugen.com/${films[0].poster_path}`
      : undefined;

  const topFilm = films[0];

  React.useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 400
      ) {
        if (hasMore && !loading) fetchNextPage();
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, loading, fetchNextPage]);

  return (
    <>
      <div className="flex flex-col space-y-10 text-foreground">
        {/* === HERO SECTION === */}
        <div className=" w-full rounded-xl overflow-hidden border border-border bg-zinc-950">
          {/* Background Poster (faded) */}
          {mainPoster && (
            <>
              <div
                className=" inset-0 bg-cover bg-center opacity-70"
                style={{ backgroundImage: `url(${mainPoster})` }}
              />
              <div className=" inset-0 bg-gradient-to-r from-zinc-950/80 via-zinc-950/50 to-transparent" />
            </>
          )}

          {/* Foreground Content */}
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 p-6 md:p-10">
            {/* === Left Main Poster (with hover overlay) === */}
            <div className="relative w-[240px] aspect-[2/3] rounded-xl overflow-hidden border border-white/10 flex-shrink-0 group cursor-pointer bg-black">
              {mainPoster && (
                <>
                  <img
                    src={mainPoster}
                    alt={`${genreName} Poster`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                    <h4 className="text-white text-sm font-medium truncate">
                      {topFilm?.film_title || "Untitled"}
                    </h4>
                    <div className="flex items-center justify-between text-white/80 text-xs mt-1">
                      <span className="flex items-center gap-1">
                        <FiStar className="text-yellow-400" />{" "}
                        {topFilm?.avg_rating ?? "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiEye /> {topFilm?.view_count ?? 0}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* === Genre Info Right === */}
            <div className="flex flex-col justify-center gap-4 max-w-3xl text-white">
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
                {genreName}
              </h1>
              <p className="text-sm md:text-base text-white/80 leading-relaxed">
                {genreInfo?.overview ||
                  "Explore captivating stories and unforgettable moments in this genre."}
              </p>
            </div>
          </div>
        </div>

        {/* === FILMS GRID === */}
        <section className="flex flex-col space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">
            Top {genreName} Films
          </h2>

          {loading && films.length === 0 && <Loading />}

          {!loading && films.length === 0 && (
            <p className="text-sm text-muted">No films found in this genre.</p>
          )}

          {/* Film Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {films.map((film) => (
              <FilmCard key={film.film_uuid} film={film} />
            ))}
          </div>

          {hasMore && (
            <div className="text-center py-4 text-sm text-muted animate-pulse">
              That’s it for now!
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default GenrePage;
