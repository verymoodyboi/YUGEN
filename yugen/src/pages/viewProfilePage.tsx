import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiYoutube,
  FiInstagram,
  FiLinkedin,
  FiUsers,
  FiVideo,
  FiGlobe,
  FiBell,
  FiBellOff,
} from "react-icons/fi";
import { Send, CheckCircle, Sparkles, UserCheck } from "lucide-react";

import { FiCheck } from "react-icons/fi";

import { usePokes } from "../features/pokes/usePokes";
import FilmCard from "../components/filmCard-2x3";
import PlaylistCard from "../features/playlist/components/PlaylistCard";
import { useViewProfile } from "../features/profile/hooks/useViewProfile";
import Loading from "../components/loading_kickflip";
import { useAuth } from "../contexts/AuthContext";
import { Tooltip } from "@mui/material";
import AuthActionGuard from "../components/clickWrapper";
import ContactInfoGuard from "../features/pokes/components/contactWrapper";
import ReportButton from "../features/profile/components/ReportButton";

// Shared look (tokens come from App.css)
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const tabClass = (active: boolean) =>
  `-mb-px border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
    active
      ? "border-brand text-foreground"
      : "border-transparent text-muted hover:text-foreground"
  }`;

/**
 * Returns true once `active` has been true for `ms` milliseconds.
 * Resets whenever `active` goes back to false, so every new load
 * gets its own timeout window.
 */
const useLoadingTimeout = (active: boolean, ms = 15000) => {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (!active) {
      setTimedOut(false);
      return;
    }
    const t = setTimeout(() => setTimedOut(true), ms);
    return () => clearTimeout(t);
  }, [active, ms]);
  return timedOut;
};

const AccProfile: React.FC = () => {
  const navigate = useNavigate();
  const { userInfo } = useAuth();
  const { getAccessToken } = useAuth();
  const {
    sent,
    received,
    loading: pokesLoading,
    processing: pokeProcessing,
    getPokeStatus,
    handleSendPoke,
    handleAcceptPoke,
    handleDeletePoke,
  } = usePokes(getAccessToken);
  const [openContactModal, setOpenContactModal] = useState(false);
  const [searchParams] = useSearchParams();
  const username = searchParams.get("username");
  if (username == userInfo?.username) {
    navigate("/profile");
  }
  const paramTab = searchParams.get("tab");
  const initialTab =
    paramTab === "uploads" || paramTab === "info" || paramTab === "library"
      ? paramTab
      : "library";
  const infoRef = useRef<HTMLDivElement | null>(null);

  const scrollToInfo = () =>
    infoRef.current?.scrollIntoView({ behavior: "smooth" });
  const [tab, setTab] = useState<"library" | "info" | "uploads">(initialTab);

  const {
    user,
    loading,
    isSubscribed,
    isNotify,
    films,
    filmsLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    myPlaylists,
    // userChallenges,
    // challengesLoading,
    handleSubscribe,
    handleNotify,
  } = useViewProfile(username);

  // Must stay above the `if (loading) return` early return (hooks order)
  const scrollerTimedOut = useLoadingTimeout(
    filmsLoading || isFetchingNextPage,
  );

  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollRight = target.scrollLeft + target.clientWidth;
    const threshold = target.scrollWidth - 200;
    if (scrollRight >= threshold && hasNextPage) await fetchNextPage();
  };
  const pokeStatus = user?.auth_id
    ? getPokeStatus(user.auth_id)
    : { status: "none", pokeId: null };

  if (loading)
    return (
      <>
        <div className="flex items-center justify-center h-screen text-foreground">
          <Loading />
        </div>
      </>
    );

  return (
    <>
      {/* No p-4 / min-h-screen here: <main> in AppLayout already provides padding */}
      <div className="text-foreground flex flex-col gap-6">
        {/* HEADER (overflow-x-hidden removed: it clipped button glow/hover scale) */}
        <div className="flex flex-col gap-3 w-full max-w-full">
          {/* Avatar + info row */}
          <div className="flex gap-4 items-center min-w-0">
            <img
              src={`https://pfps.try-yugen.com/${user.pfp_path}?t=${Date.now()}`}
              alt="pfp"
              className="w-24 h-24 rounded-full border border-border object-cover flex-shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight break-words">
                @{user?.username}
              </h1>

              <p className="flex items-center gap-2 mt-1 text-muted">
                <>
                  <Tooltip title="Films">
                    <FiVideo />
                  </Tooltip>
                  {user?.films_count}
                </>
                <>
                  {" "}
                  <Tooltip title="Subscribers">
                    <FiUsers />
                  </Tooltip>
                  {user?.sub_count}
                </>
              </p>
              <p className="flex items-center gap-2 text-muted">
                <Tooltip title="Region">
                  <FiGlobe />
                </Tooltip>
                {user?.region || "N/A"}
              </p>
              {/* {user?.academic_status && user.academic_status !== "pending" && (
                <p className="flex items-center gap-2 text-emerald-950">
                  <SchoolIcon fontSize="small" />
                  {user.academic_status}
                </p>
              )} */}

              {/* Social Links */}
              <div className="flex gap-3 mt-2">
                {user?.youtube && (
                  <Tooltip title="YouTube">
                    <FiYoutube
                      className="cursor-pointer text-muted hover:text-foreground transition-colors"
                      onClick={() => window.open(user.youtube, "_blank")}
                    />
                  </Tooltip>
                )}
                {user?.instagram && (
                  <Tooltip title="Instagarm">
                    <FiInstagram
                      className="cursor-pointer text-muted hover:text-foreground transition-colors"
                      onClick={() => window.open(user.instagram, "_blank")}
                    />
                  </Tooltip>
                )}
                {user?.linkedin && (
                  <Tooltip title="LinkedIn">
                    <FiLinkedin
                      className="cursor-pointer text-muted hover:text-foreground transition-colors"
                      onClick={() => window.open(user.linkedin, "_blank")}
                    />
                  </Tooltip>
                )}
              </div>
              {user?.bio && (
                <div className="flex items-center gap-1 cursor-pointer">
                  <p className="text-muted text-sm truncate max-w-[50%]">
                    {user?.bio?.slice(0, 50)}...
                  </p>

                  <button
                    className="text-muted hover:text-foreground underline text-sm flex-shrink-0 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTab("info");
                      setTimeout(scrollToInfo, 150);
                    }}
                  >
                    more
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Actions: one wrapping row (Subscribe / Notify / Report / Poke / Contact) */}
          <div className="flex flex-wrap items-center gap-2">
            <AuthActionGuard>
              <button
                onClick={handleSubscribe}
                className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors flex items-center gap-2 ${FOCUS} ${
                  isSubscribed
                    ? "bg-surface-2 text-foreground border-border hover:bg-border"
                    : "bg-brand text-brand-foreground border-brand hover:bg-brand/90"
                }`}
              >
                {isSubscribed ? (
                  <>
                    <FiCheck />
                    Subscribed
                  </>
                ) : (
                  "Subscribe"
                )}
              </button>
            </AuthActionGuard>

            {isSubscribed && (
              <Tooltip title="Notification">
                <AuthActionGuard>
                  <button
                    onClick={handleNotify}
                    className={`px-3 py-2 rounded-md border border-border bg-background text-foreground hover:bg-surface-2 transition-colors ${FOCUS}`}
                  >
                    {isNotify ? <FiBell /> : <FiBellOff />}
                  </button>
                </AuthActionGuard>
              </Tooltip>
            )}

            <Tooltip title="Report">
              <AuthActionGuard>
                <ReportButton reportedUserId={user.auth_id} />
              </AuthActionGuard>
            </Tooltip>

            {isSubscribed && (
              <Tooltip
                title={
                  pokeStatus.status === "sent"
                    ? "Poke sent — waiting for them"
                    : pokeStatus.status === "received"
                      ? "They poked you — accept to connect"
                      : pokeStatus.status === "accepted"
                        ? "You're connected"
                        : "Send a poke"
                }
              >
                <ContactInfoGuard>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!user?.auth_id) return;

                      switch (pokeStatus.status) {
                        case "none":
                          await handleSendPoke(user.auth_id);
                          break;

                        case "received":
                          if (pokeStatus.pokeId)
                            await handleAcceptPoke(pokeStatus.pokeId);
                          break;

                        case "accepted":
                        case "sent":
                          if (pokeStatus.pokeId)
                            await handleDeletePoke(pokeStatus.pokeId);
                          break;
                      }
                    }}
                    className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors flex items-center gap-2 ${FOCUS} ${
                      pokeStatus.status === "accepted"
                        ? "bg-brand-soft text-brand border-brand"
                        : pokeStatus.status === "received"
                          ? "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/40"
                          : pokeStatus.status === "sent"
                            ? "bg-background text-brand border-brand/50 hover:bg-surface-2"
                            : "bg-background text-foreground border-border hover:bg-surface-2"
                    }`}
                  >
                    {pokeStatus.status === "none" && (
                      <>
                        <Send size={16} />
                        Poke
                      </>
                    )}

                    {pokeStatus.status === "sent" && (
                      <>
                        <CheckCircle size={16} />
                        Sent
                      </>
                    )}

                    {pokeStatus.status === "received" && (
                      <>
                        <Sparkles size={16} />
                        Accept
                      </>
                    )}

                    {pokeStatus.status === "accepted" && (
                      <>
                        <UserCheck size={16} />
                        Matched
                      </>
                    )}
                  </button>
                </ContactInfoGuard>
              </Tooltip>
            )}

            {/* Contact (only when matched) */}
            {isSubscribed && pokeStatus.status === "accepted" && user && (
              <button
                type="button"
                onClick={() => setOpenContactModal(true)}
                className={`px-4 py-2 text-sm font-medium rounded-md bg-brand text-brand-foreground hover:bg-brand/90 transition-colors flex items-center gap-2 ${FOCUS}`}
              >
                <Send size={16} />
                Contact @{user.username}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" className="flex gap-6 border-b border-border">
          <button
            onClick={() => setTab("library")}
            role="tab"
            aria-selected={tab === "library"}
            className={tabClass(tab === "library")}
          >
            Library
          </button>
          <button
            onClick={() => setTab("info")}
            role="tab"
            aria-selected={tab === "info"}
            className={tabClass(tab === "info")}
          >
            Info
          </button>
        </div>

        {/* LIBRARY TAB */}
        {tab === "library" && (
          <div className="flex flex-col gap-6">
            {films.length > 0 ? (
              <div>
                <h2 className="text-xl font-semibold tracking-tight mb-3">
                  Films by @{user?.username}
                </h2>

                <div
                  onScroll={handleScroll}
                  className="flex items-start overflow-x-auto overflow-y-hidden -mx-4 px-4 pt-2 pb-4 gap-3 no-scrollbar"
                >
                  <div className="flex gap-3 flex-nowrap">
                    {filmsLoading && !scrollerTimedOut ? (
                      <Loading />
                    ) : (
                      films.map((film) => (
                        <div key={film.film_uuid} className="flex-shrink-0">
                          <FilmCard film={film} />
                        </div>
                      ))
                    )}

                    {isFetchingNextPage && !scrollerTimedOut && (
                      <div
                        className="flex-shrink-0 flex items-center justify-center 
                  w-46 h-90 rounded-xl"
                      >
                        <Loading />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                {user?.username} hasn’t shared anything yet.
              </p>
            )}

            {myPlaylists.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold tracking-tight mb-3">
                  Playlists by @{user?.username}
                </h2>
                <div className="flex flex-wrap gap-4 justify-center">
                  {myPlaylists.map((pl, idx) => (
                    <PlaylistCard key={idx} playlist={pl} />
                  ))}
                </div>
              </div>
            )}

            <div>
              {/* {challengesLoading ? (
                <CustomLoading />
              ) : (
                <>
                  {userChallenges.length > 0 && (
                    <>
                      <h2 className="text-xl font-semibold tracking-tight mb-3">Challenges</h2>
                      <div className="flex flex-col gap-3">
                        {userChallenges.map((ch: any) => (
                          <div
                            key={ch.challenge_id}
                            onClick={() =>
                              navigate(
                                `/challenge?challenge_id=${encodeURIComponent(
                                  ch.challenge_id
                                )}`
                              )
                            }
                            className="flex items-center gap-4 p-3 bg-emerald-100 border-2 border-emerald-950 rounded-xl cursor-pointer hover:-translate-y-[1px] hover:shadow-[3px_3px_0_0_#064e3b] transition"
                          >
                            <img
                              src={
                                supabase.storage
                                  .from("challenge_covers")
                                  .getPublicUrl(ch.cover_path).data.publicUrl
                              }
                              alt={ch.challenge_name}
                              className="w-28 h-20 object-cover rounded-md border-2 border-emerald-950"
                            />
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold">
                                {ch.challenge_name}
                              </h3>
                              <p className="text-sm">
                                {ch.challenge_discription
                                  ? ch.challenge_discription
                                      .split(" ")
                                      .slice(0, 15)
                                      .join(" ") + "..."
                                  : "No description"}
                              </p>
                              <p className="text-xs mt-1">
                                Films: {ch.film_count ?? 0} | Votes:{" "}
                                {ch.vote_count ?? 0}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )} */}
            </div>
          </div>
        )}

        {/* INFO TAB */}
        {tab === "info" && (
          <div ref={infoRef} className="flex flex-col gap-3 mt-4">
            <h2 className="text-xl font-semibold tracking-tight mb-3">
              More Info
            </h2>
            <Tooltip title="Region">
              <FiGlobe />
            </Tooltip>{" "}
            {user?.region || "N/A"}
            <p>
              <Tooltip title="Subscribers">
                <FiUsers />
              </Tooltip>{" "}
              Subscribers: {user?.sub_count}
            </p>
            <p>
              <Tooltip title="Films">
                <FiVideo />
              </Tooltip>
              Films: {user?.films_count}
            </p>
            {user?.join_date && <p>Joined: {user.join_date}</p>}
            {/* {user?.academic_status && user.academic_status !== "pending" && (
              <p>
                <SchoolIcon fontSize="small" /> {user.academic_status}
              </p>
            )} */}
            <span className="text-sm text-muted">Socials</span>
            <div className="flex items-center gap-3 justify-start max-w-full">
              {user?.youtube && (
                <Tooltip title="YouTube">
                  <a
                    href={user.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                  >
                    <FiYoutube />
                    <span className="truncate text-sm">{user.youtube}</span>
                  </a>
                </Tooltip>
              )}
              {user?.instagram && (
                <Tooltip title="instagram">
                  <a
                    href={user.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                  >
                    <FiInstagram />
                    <span className="truncate text-sm">{user.instagram}</span>
                  </a>
                </Tooltip>
              )}
              {user?.linkedin && (
                <Tooltip title="LinkedIn">
                  <a
                    href={user.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                  >
                    <FiLinkedin />
                    <span className="truncate text-sm">{user.linkedin}</span>
                  </a>
                </Tooltip>
              )}
            </div>
            {user?.bio && (
              <p className="mt-2 border-t border-border pt-2">{user.bio}</p>
            )}
          </div>
        )}
      </div>
      {openContactModal && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="relative w-[90%] max-w-md p-6 rounded-xl border border-border bg-background text-foreground shadow-xl">
            {/* Close */}
            <button
              aria-label="Close"
              onClick={() => setOpenContactModal(false)}
              className="absolute top-3 right-3 text-muted hover:text-foreground transition-colors"
            >
              ✕
            </button>

            <h2 className="text-lg font-semibold tracking-tight mb-3">
              Contact @{user.username} now
            </h2>

            <p className="text-sm mb-4 text-muted">
              You’re matched — reach out and create something together.
            </p>

            <div className="space-y-3 text-sm">
              {user.contact_email && (
                <div className="p-3 border border-border rounded-md bg-surface">
                  <span className="font-semibold">Email:</span>
                  <br />
                  {user.contact_email}
                </div>
              )}

              {user.contact_number && (
                <div className="p-3 border border-border rounded-md bg-surface">
                  <span className="font-semibold">Phone:</span>
                  <br />
                  {user.contact_number}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AccProfile;
