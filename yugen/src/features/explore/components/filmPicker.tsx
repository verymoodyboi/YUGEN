import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLayoutEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { FiPlay, FiRefreshCw, FiStar } from "react-icons/fi";
import { useRandomFilm } from "../hooks/useRandomFilm";
import { useNavigate } from "react-router-dom";
import { useFilm } from "../../stream/hooks/useFilmCard";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";

const SLOT_W = 180;
const SLOT_H = 270;
const SLOT_GAP = 24;
const SLOT_TOTAL = SLOT_W + SLOT_GAP;

// Shared look for buttons (tokens come from App.css)
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const secondaryBtn = `flex items-center gap-2 px-5 py-2.5 rounded-md border border-border bg-background text-foreground text-sm font-medium hover:bg-surface-2 transition-colors ${FOCUS}`;

const FilmPicker: React.FC<any> = () => {
  const navigate = useNavigate();
  const { films, loading, error, refetch } = useRandomFilm();
  const controls = useAnimation();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [isRolling, setIsRolling] = useState(false);
  const [selectedGlobalIndex, setSelectedGlobalIndex] = useState<number | null>(
    null,
  );
  const [disabledRoll, setDisabledRoll] = useState(false);
  const [hoveringCenter, setHoveringCenter] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const visibleFilms = useMemo(() => {
    if (!films?.length) return [];
    const repeats = 10;
    return Array.from({ length: films.length * repeats }, (_, i) => ({
      ...films[i % films.length],
      uniqueId: `${films[i % films.length].film_uuid}-${i}`,
    }));
  }, [films]);

  const computeDistanceForGlobalIndex = (globalIndex: number) => {
    return globalIndex * SLOT_TOTAL - (containerWidth / 2 - SLOT_W / 2);
  };

  useEffect(() => {
    const onResize = () =>
      setContainerWidth(containerRef.current?.clientWidth ?? 0);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useLayoutEffect(() => {
    if (!containerRef.current || films.length === 0) return;

    const width = containerRef.current.clientWidth;
    setContainerWidth(width);

    const startX = -(0 * SLOT_TOTAL - (width / 2 - SLOT_W / 2)) - 12;

    controls.set({ x: startX });
  }, [films, controls]);

  const roll = async () => {
    if (isRolling || disabledRoll || !films.length || containerWidth === 0)
      return;

    setIsRolling(true);
    setHoveringCenter(false);
    setShowModal(false);

    const baseCount = films.length;
    const targetIndex = Math.floor(Math.random() * baseCount);
    const loops = 3;
    const globalIndex = loops * baseCount + targetIndex;
    const distance = computeDistanceForGlobalIndex(globalIndex);

    if (isNaN(distance)) {
      console.warn("Invalid distance");
      setIsRolling(false);
      return;
    }

    await controls.start({
      x: -distance - 12,
      transition: { duration: 2.6, ease: [0.22, 1, 0.36, 1] },
    });

    setSelectedGlobalIndex(globalIndex);
    setIsRolling(false);
    setDisabledRoll(true);
  };

  const reset = async () => {
    setShowModal(false);
    setHoveringCenter(false);
    setSelectedGlobalIndex(null);
    setDisabledRoll(false);
    setIsRolling(false);

    await controls.start({
      x: -computeDistanceForGlobalIndex(0) - 12,
      transition: { duration: 0.45 },
    });
    await refetch();
  };

  const selectedFilm =
    selectedGlobalIndex !== null && visibleFilms.length > 0
      ? visibleFilms[selectedGlobalIndex % visibleFilms.length]
      : null;
  const { uploader } = useFilm(
    selectedFilm?.film_uuid,
    selectedFilm?.uploader_id,
  );
  const hasSelectedFilm = selectedFilm !== null;

  return (
    <div className="min-h-screen text-foreground py-12 relative z-10">
      {/* The reel is a film strip, so it stays dark in both themes. Its colors
          are fixed on purpose and don't follow the tokens. */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-xl border border-border bg-zinc-950 shadow-lg h-[342px]"
      >
        <div className="absolute left-0 top-0 h-full w-[60px] bg-zinc-900 border-r border-white/10 z-100 flex flex-col justify-between py-3 px-3 z-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`l-${i}`}
              className="w-5 h-4 bg-zinc-700 rounded-sm mx-auto"
            />
          ))}
        </div>
        <div className="absolute right-0 z-100 top-0 h-full w-[60px] bg-zinc-900 border-l border-white/10 flex flex-col justify-between py-3 px-3 z-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`r-${i}`}
              className="w-5 h-4 bg-zinc-700 rounded-sm mx-auto"
            />
          ))}
        </div>
        <div className="absolute left-0 top-0 h-full w-[160px] bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 h-full w-[160px] bg-gradient-to-l from-zinc-950 via-zinc-950/90 to-transparent z-20 pointer-events-none" />

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none w-[180px] h-[270px] border-2 border-emerald-400 rounded-md" />

        <motion.div
          key="question-mark"
          initial={{ opacity: 0.7 }}
          animate={{ opacity: selectedGlobalIndex === null ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-[180px] h-[270px] border border-white/20 rounded-md bg-white/10 pointer-events-none"
        >
          <span className="text-7xl text-white/80 select-none">?</span>
        </motion.div>

        <motion.div
          animate={controls}
          initial={{ x: 0 }}
          className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center z-20"
          style={{ height: SLOT_H, willChange: "transform" }}
        >
          {visibleFilms.map((film, idx) => {
            const isCenter =
              selectedGlobalIndex !== null && idx === selectedGlobalIndex;
            const filter = isRolling
              ? "brightness(70%) saturate(0.9)"
              : selectedGlobalIndex === null
                ? "brightness(45%)"
                : isCenter
                  ? "none"
                  : "brightness(25%) grayscale(60%) blur(0.6px)";

            const posterUrl = film.poster_path
              ? `https://posters.try-yugen.com/${film.poster_path}`
              : tempPoster;

            return (
              <div
                key={film.uniqueId}
                className="flex-none"
                style={{ width: SLOT_TOTAL }}
              >
                <div className="relative mx-auto w-[180px] h-[270px] rounded-md overflow-hidden border border-white/10 bg-black transition-all duration-500 ease-out">
                  <img
                    src={posterUrl}
                    alt={film.film_title}
                    className="w-full h-full object-cover transition-all duration-500"
                    style={{ filter }}
                    draggable={false}
                  />

                  {isCenter && hoveringCenter && !isRolling && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="absolute inset-0 bg-black/85 text-white flex flex-col items-center justify-center px-3 text-center"
                    >
                      <h3 className="text-lg font-semibold mb-1">
                        {film.film_title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm mb-1">
                        <FiStar /> <span>{film.avg_rating}</span>
                      </div>
                      <div className="text-xs text-white/70">
                        {film.country} • {film.film_duration}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>

        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
          style={{ width: SLOT_W, height: SLOT_H }}
          onMouseEnter={() => setHoveringCenter(true)}
          onMouseLeave={() => setHoveringCenter(false)}
          onClick={() => selectedFilm && setShowModal(true)}
        />
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => roll()}
          disabled={isRolling || disabledRoll}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium transition-colors ${FOCUS} ${
            isRolling || disabledRoll
              ? "bg-surface-2 text-muted cursor-not-allowed"
              : "bg-brand text-brand-foreground hover:bg-brand/90"
          }`}
        >
          <FiPlay />
          Roll film
        </button>

        <button onClick={() => reset()} className={secondaryBtn}>
          <FiRefreshCw /> Reset
        </button>
      </div>

      {showModal && selectedFilm && (
        <div className="fixed inset-0 z-10000 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28 }}
            className="relative z-50 max-w-4xl w-full mx-6"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={selectedFilm.film_title}
              className="bg-background text-foreground rounded-xl p-6 border border-border shadow-2xl max-h-[90vh] hidden-scrollbar overflow-y-auto"
            >
              <button
                onClick={(e) => {
                  setShowModal(false);
                }}
                aria-label="Close"
                className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground text-2xl leading-none rounded-full hover:bg-surface-2 transition-colors ${FOCUS}`}
              >
                ×
              </button>
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-shrink-0 rounded-md overflow-hidden border border-border w-[288px] h-[432px]">
                  <img
                    src={
                      selectedFilm.poster_path
                        ? `https://posters.try-yugen.com/${selectedFilm.poster_path}`
                        : tempPoster
                    }
                    alt={selectedFilm.film_title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold tracking-tight mb-2">
                    {selectedFilm.film_title}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-muted mb-3">
                    <span>{selectedFilm.country}</span>
                    <span>• {selectedFilm.film_duration}</span>
                    <span className="flex items-center gap-1">
                      <FiStar /> {selectedFilm.avg_rating}
                    </span>
                    <span>
                      • {new Date(selectedFilm.release_date).getFullYear()}
                      <>{() => {}}</>
                    </span>
                  </div>
                  <p className="mb-3 text-sm text-foreground/80">
                    {selectedFilm.thesis}
                  </p>
                  {hasSelectedFilm && uploader.username && (
                    <div
                      className="hover:opacity-80 transition-opacity flex items-center gap-1 w-[50%] cursor-pointer mb-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          `/@?username=${encodeURIComponent(
                            uploader?.username ?? "",
                          )}`,
                        );
                      }}
                    >
                      {uploader.pfp ? (
                        <img
                          src={
                            uploader.pfp
                              ? `https://pfps.try-yugen.com/${uploader.pfp}?t=${Date.now()}`
                              : tempPFP
                          }
                          alt="User avatar"
                          className="w-5 h-5 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-surface-2" />
                      )}

                      <span className="text-[11px]">
                        {uploader.username && uploader.username.length > 9
                          ? `${uploader.username.slice(0, 9)}...`
                          : uploader.username}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedFilm.film_genre?.map((g: string) => (
                      <span
                        key={g}
                        className="px-2.5 py-0.5 rounded-full border border-border text-xs text-muted"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        navigate(
                          `/watch?uuid=${encodeURIComponent(
                            selectedFilm.film_uuid,
                          )}`,
                        );
                      }}
                      className={`px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors ${FOCUS}`}
                    >
                      Watch film
                    </button>
                    <button
                      onClick={() => setShowModal(false)}
                      className={`px-4 py-2 rounded-md border border-border bg-background text-foreground text-sm font-medium hover:bg-surface-2 transition-colors ${FOCUS}`}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
export default FilmPicker;
