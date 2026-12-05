import { useNavigate } from "react-router-dom";
import { useMemo, useState, Fragment } from "react";
import type { ReactNode } from "react";
import {
  FiFlag,
  FiPlusSquare,
  FiBookmark,
  FiCheckSquare,
  FiEye,
  FiStar,
  FiX,
  FiFilm,
  FiUsers,
  FiChevronDown,
} from "react-icons/fi";
import { Dialog, Transition } from "@headlessui/react";

import VideoPlayer from "./videoPlayer";
import ReportForm from "../../report/components/Report";
import Wrapper from "../../../pages/Wrapper";
import { useAuth } from "../../../contexts/AuthContext";
import { useFilms } from "../hooks/useFilm";
import Loading from "../../../components/loading_kickflip";
import { Tooltip } from "@mui/material";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import AuthActionGuard from "../../../components/clickWrapper";

interface Props {
  filmId: string;
  onEnded?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const iconButton = `p-2 rounded-full text-muted hover:text-foreground hover:bg-surface-2 transition-colors cursor-pointer ${focusRing}`;

/* -------------------------------------------------------------------------- */
/* Accordion section (Thesis / Cast / Crew)                                   */
/* -------------------------------------------------------------------------- */

interface AccordionSectionProps {
  id: string;
  title: string;
  expanded: string | false;
  onToggle: (id: string) => void;
  children: ReactNode;
}

const AccordionSection = ({
  id,
  title,
  expanded,
  onToggle,
  children,
}: AccordionSectionProps) => {
  const open = expanded === id;
  return (
    <div className="border border-border bg-surface rounded-xl">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`film-${id}-panel`}
        onClick={() => onToggle(id)}
        className={`w-full flex items-center justify-between p-3 text-left font-medium rounded-xl hover:bg-surface-2 transition-colors cursor-pointer ${focusRing}`}
      >
        {title}
        <FiChevronDown
          className={`text-muted transition-transform duration-200 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div
          id={`film-${id}-panel`}
          role="region"
          className="px-3 pb-3 text-sm text-foreground"
        >
          {children}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

const Film: React.FC<Props> = ({ filmId, onEnded }) => {
  const navigate = useNavigate();
  const { username, getAccessToken } = useAuth();

  const [expanded, setExpanded] = useState<string | false>(false);

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);

  // merged hook
  const {
    filmData,
    loading,
    watchlisted,
    handleWatchlist,
    myPlaylists,
    listedPlaylists,
    handleAddToPlaylist,
    handleIncrementView,
  } = useFilms({ filmId, getAccessToken });

  // One cache-buster per film, so avatars don't reload on every render
  const cacheBust = useMemo(() => Date.now(), [filmId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-80 text-foreground">
        <Loading />
      </div>
    );
  }

  const castArray = (() => {
    try {
      if (Array.isArray(filmData?.cast)) return filmData.cast;
      if (typeof filmData?.cast === "string") return JSON.parse(filmData.cast);
      return [];
    } catch {
      return [];
    }
  })();

  const crewArray = (() => {
    try {
      if (Array.isArray(filmData?.crew)) return filmData.crew;
      if (typeof filmData?.crew === "string") return JSON.parse(filmData.crew);
      return [];
    } catch {
      return [];
    }
  })();

  const toggleSection = (id: string) =>
    setExpanded((current) => (current === id ? false : id));

  const goToUser = (uname: string) =>
    navigate(
      username === uname ? "/profile" : `/@?username=${encodeURIComponent(uname)}`,
    );

  const memberPfp = (pfp?: string) =>
    pfp ? `https://pfps.try-yugen.com/${pfp}?t=${cacheBust}` : tempPFP;

  return (
    <div className="flex flex-col gap-4 w-full text-foreground">
      {filmData && (
        <>
          {/* Uploader */}
          <div className="flex items-center gap-4 p-2">
            <button
              type="button"
              aria-label={`Open @${filmData?.uploader?.username}'s profile`}
              onClick={() => goToUser(filmData?.uploader?.username)}
              className={`flex-shrink-0 rounded-full cursor-pointer ${focusRing}`}
            >
              <img
                src={
                  filmData?.uploader?.pfp_path
                    ? `https://pfps.try-yugen.com/${filmData?.uploader.pfp_path}?t=${cacheBust}`
                    : tempPFP
                }
                alt=""
                className="w-16 h-16 rounded-full border border-border object-cover"
              />
            </button>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight truncate">
                @{filmData?.uploader?.username}
              </h2>
              <div className="flex items-center gap-4 text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  <FiFilm aria-hidden="true" />
                  {filmData?.uploader?.films_count ?? 0} films
                </span>
                <span className="flex items-center gap-1.5">
                  <FiUsers aria-hidden="true" />
                  {filmData?.uploader?.sub_count ?? 0} subscribers
                </span>
              </div>
            </div>
          </div>

          {filmData?.film_path && (
            <VideoPlayer
              filmPath={filmData.film_path}
              film_uuid={filmData.film_uuid}
              onEnded={onEnded}
              on70={handleIncrementView}
            />
          )}

          {/* Title and stats */}
          <div className="flex justify-between items-start gap-4 p-2">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight break-words">
                {filmData.film_title}
              </h1>
              <p className="text-sm text-muted mt-1">
                {(() => {
                  try {
                    const parsed =
                      typeof filmData.film_genre === "string"
                        ? JSON.parse(filmData.film_genre)
                        : filmData.film_genre;

                    return Array.isArray(parsed)
                      ? parsed.join(", ")
                      : parsed || "No genre";
                  } catch {
                    return filmData.film_genre || "No genre";
                  }
                })()}
                {filmData.release_date && (
                  <>
                    <span className="mx-2">•</span>
                    <span>
                      {new Date(filmData.release_date).toLocaleDateString(
                        "en-GB",
                      )}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5 text-sm text-muted flex-shrink-0">
              <Tooltip title="Views">
                <div className="flex items-center gap-1.5">
                  <FiEye size={18} /> {filmData.view_count ?? 0}
                </div>
              </Tooltip>
              <Tooltip title="Rating">
                <div className="flex items-center gap-1.5">
                  <FiStar size={18} /> {filmData.avg_rating ?? 0}
                  <span className="text-xs text-muted/70">
                    ({filmData.rating_count ?? 0})
                  </span>
                </div>
              </Tooltip>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1 px-1 justify-start">
            <Tooltip title="Report">
              <AuthActionGuard>
                <button
                  type="button"
                  aria-label="Report film"
                  onClick={() => setIsReportOpen(true)}
                  className={iconButton}
                >
                  <FiFlag size={22} />
                </button>
              </AuthActionGuard>
            </Tooltip>

            <Tooltip title="Add to playlist">
              <AuthActionGuard>
                <button
                  type="button"
                  aria-label="Add to playlist"
                  onClick={() => setIsPlaylistOpen(true)}
                  className={iconButton}
                >
                  <FiPlusSquare size={22} />
                </button>
              </AuthActionGuard>
            </Tooltip>
            <Tooltip title="Add to Watchlist">
              <AuthActionGuard>
                <button
                  type="button"
                  aria-label={
                    watchlisted ? "Remove from watchlist" : "Add to watchlist"
                  }
                  aria-pressed={!!watchlisted}
                  onClick={handleWatchlist}
                  className={`${iconButton} ${watchlisted ? "!text-brand" : ""}`}
                >
                  {watchlisted ? (
                    <FiCheckSquare size={22} />
                  ) : (
                    <FiBookmark size={22} />
                  )}
                </button>
              </AuthActionGuard>
            </Tooltip>
          </div>

          {/* Details */}
          <div className="flex flex-col gap-2 w-full">
            <AccordionSection
              id="thesis"
              title="Thesis"
              expanded={expanded}
              onToggle={toggleSection}
            >
              {filmData.thesis && filmData.thesis.trim() !== "" ? (
                <p className="leading-relaxed text-foreground/80">
                  {filmData.thesis}
                </p>
              ) : (
                <p className="text-muted">Not available</p>
              )}
            </AccordionSection>

            <AccordionSection
              id="cast"
              title="Cast"
              expanded={expanded}
              onToggle={toggleSection}
            >
              {castArray.length > 0 ? (
                castArray.map((member: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 border-b border-border py-2 last:border-none"
                  >
                    {member.actor?.includes("@") && (
                      <button
                        type="button"
                        aria-label={`Open ${member.actor}'s profile`}
                        onClick={() =>
                          goToUser(member.actor.replace(/^@/, ""))
                        }
                        className={`flex-shrink-0 rounded-full cursor-pointer ${focusRing}`}
                      >
                        <img
                          src={memberPfp(member?.pfp)}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover border border-border"
                        />
                      </button>
                    )}
                    <span>
                      {member.actor}{" "}
                      <span className="text-muted">as</span> {member.character}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted">Not available</p>
              )}
            </AccordionSection>

            <AccordionSection
              id="crew"
              title="Crew"
              expanded={expanded}
              onToggle={toggleSection}
            >
              {crewArray.length > 0 ? (
                crewArray.map((member: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 border-b border-border py-2 last:border-none"
                  >
                    {member.name?.includes("@") && (
                      <button
                        type="button"
                        aria-label={`Open ${member.name}'s profile`}
                        onClick={() => goToUser(member.name.replace(/^@/, ""))}
                        className={`flex-shrink-0 rounded-full cursor-pointer ${focusRing}`}
                      >
                        <img
                          src={memberPfp(member?.pfp)}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover border border-border"
                        />
                      </button>
                    )}
                    <span>
                      <span className="text-muted">{member.role}:</span>{" "}
                      {member.name}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted">Not available</p>
              )}
            </AccordionSection>
          </div>

          {/* Report dialog */}
          <Transition show={isReportOpen} as={Fragment}>
            <Dialog
              onClose={() => setIsReportOpen(false)}
              className="relative z-50"
            >
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                {/* relative: ReportForm's own close button positions against this */}
                <Dialog.Panel className="relative rounded-xl max-w-md w-full">
                  <Wrapper>
                    <ReportForm
                      film_id={filmData.film_uuid}
                      onSubmitSuccess={() =>
                        setTimeout(() => setIsReportOpen(false), 2000)
                      }
                      onClose={() => {
                        setIsReportOpen(false);
                      }}
                    />
                  </Wrapper>
                </Dialog.Panel>
              </div>
            </Dialog>
          </Transition>

          {/* Playlist dialog */}
          <Transition show={isPlaylistOpen}>
            <Dialog
              onClose={() => setIsPlaylistOpen(false)}
              className="relative z-50"
            >
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <Dialog.Panel className="relative w-full max-w-md p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setIsPlaylistOpen(false)}
                    aria-label="Close"
                    className={`absolute top-3 right-3 p-1 rounded-full text-muted hover:text-foreground hover:bg-surface-2 transition-colors ${focusRing}`}
                  >
                    <FiX size={20} />
                  </button>

                  <Dialog.Title className="text-xl font-semibold tracking-tight mb-4">
                    Add to playlist
                  </Dialog.Title>

                  <div className="flex flex-col gap-2 max-h-64 overflow-y-auto p-1">
                    {myPlaylists.length === 0 && (
                      <p className="text-sm text-muted py-2">
                        You don't have any playlists yet.
                      </p>
                    )}
                    {myPlaylists.map((pl) => {
                      const listed = !!listedPlaylists[pl.playlist_uuid];
                      return (
                        <button
                          type="button"
                          key={pl.playlist_uuid}
                          aria-pressed={listed}
                          onClick={() => handleAddToPlaylist(pl.playlist_uuid)}
                          className={`flex items-center gap-2 p-3 text-left text-sm border rounded-lg hover:bg-surface-2 transition-colors cursor-pointer ${focusRing} ${
                            listed ? "border-brand" : "border-border"
                          }`}
                        >
                          {listed ? (
                            <FiCheckSquare className="text-brand flex-shrink-0" />
                          ) : (
                            <FiPlusSquare className="text-muted flex-shrink-0" />
                          )}
                          <span className="truncate">{pl.playlist_name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPlaylistOpen(false)}
                    className={`mt-5 w-full px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition ${focusRing}`}
                  >
                    Done
                  </button>
                </Dialog.Panel>
              </div>
            </Dialog>
          </Transition>
        </>
      )}
    </div>
  );
};

export default Film;
