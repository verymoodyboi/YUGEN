import React from "react";
import GenreCard from "../features/genres/components/genreCard";
import { useGenresWithFilms } from "../features/genres/useGenres";
import Loading from "../components/loading_kickflip";
const GenresPage: React.FC = () => {
  const { genresWithFilms, loading } = useGenresWithFilms();

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Explore Genres
        </h1>
        <p className="text-sm text-muted">
          Discover films by theme, tone, and feel.
        </p>
      </div>
      <div className="min-h-screen flex flex-col gap-10 text-foreground px-4 sm:px-8 py-10">
        {/* Header */}

        {/* Loading & Empty States */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loading />
          </div>
        )}

        {!loading && genresWithFilms.length === 0 && (
          <div className="flex justify-center items-center py-20">
            <p className="text-base text-muted">
              No genres available at this time.
            </p>
          </div>
        )}

        {/* Genre Grid */}
        {!loading && genresWithFilms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {genresWithFilms.map((g) => (
              <GenreCard
                key={g.id || g.name}
                name={g.genre}
                description={g.overview}
                films={g.films}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default GenresPage;
