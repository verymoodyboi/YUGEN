import React, { useState, useRef, useEffect, Fragment } from "react";
import { useMyProfile } from "../features/profile/hooks/useMyProfile";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import FilmCard from "../components/filmCard-2x3";
import PlaylistCard from "../features/playlist/components/PlaylistCard";
import { Dialog, Transition } from "@headlessui/react";
import UploadFilmCard from "../features/profile/components/uploadedFilmsCard";
import { useSearchParams } from "react-router-dom";
import upload_button_static from "../YugenAssits/upload-button/upload_button.png";
import upload_button_gif from "../YugenAssits/upload-button/upload_button.gif";
import tempPFP from "../YugenAssits/Avatar_Placeholder.png";
import EditProfile from "../features/profile/components/editProfile";
import {
  FiYoutube,
  FiInstagram,
  FiLinkedin,
  FiEdit3,
  FiUsers,
  FiVideo,
  FiGlobe,
  FiCalendar,
} from "react-icons/fi";
import Loading from "../components/loading_kickflip";
import { Tooltip } from "@mui/material";

// Shared look (tokens come from App.css)
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const tabClass = (active: boolean) =>
  `-mb-px border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
    active
      ? "border-brand text-foreground"
      : "border-transparent text-muted hover:text-foreground"
  }`;

const UserProfile: React.FC = () => {
  const { userInfo: user, getAccessToken } = useAuth();
  const navigate = useNavigate();
  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollRight = target.scrollLeft + target.clientWidth;
    const threshold = target.scrollWidth - 200;
    if (scrollRight >= threshold && hasNextPage) {
      await fetchNextPage();
    }
  };
  const [searchParams] = useSearchParams();

  const paramTab = searchParams.get("to");

  const initialTab =
    paramTab === "uploads" || paramTab === "info" || paramTab === "library"
      ? paramTab
      : "library";

  const [value, setValue] = useState<"library" | "info" | "uploads">(
    initialTab,
  );

  const [openEdit, setOpenEdit] = useState(false);
  const infoRef = useRef<HTMLDivElement | null>(null);

  const scrollToInfo = () =>
    infoRef.current?.scrollIntoView({ behavior: "smooth" });

  // === Fetch Films (unchanged logic) ===
  const {
    fetchNextPage,
    hasNextPage,
    isLoading,
    isError,
    isFetchingNextPage,
    films,
    myPlaylists,
    handleLocalPlaylistDelete,
    handleLocalPlaylistUpdate,
    myUploads,
    hasNextUploadsPage,
    uploadsLoading,
    uploadsError,
  } = useMyProfile(user?.auth_id, getAccessToken);

  const [isHover, setIsHover] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.src = upload_button_gif;
  }, []);
  if (!user)
    return (
      <>
        <div className="flex items-center justify-center h-screen text-foreground">
          <Loading />
        </div>
      </>
    );
  const PFPurl = user?.pfp_path
    ? `https://pfps.try-yugen.com/${user.pfp_path}?t=${Date.now()}`
    : tempPFP;
  return (
    <>
      {/* No p-4 / min-h-screen here: <main> in AppLayout already provides padding */}
      <div className="text-foreground flex flex-col gap-6">
        {/* HEADER */}
        <div className="flex flex-wrap gap-2 items-start justify-between w-full max-w-full overflow-x-hidden">
          {/* Profile Info */}
          <div className="flex gap-4 items-center">
            <img
              src={PFPurl}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src !== tempPFP) {
                  img.src = tempPFP;
                }
              }}
              alt="pfp"
              className="w-24 h-24 rounded-full border border-border object-cover"
            />

            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                @{user?.username}
              </h1>
              <p className="flex items-center gap-2 mt-1 text-muted">
                <Tooltip title="Films">
                  <FiVideo />
                </Tooltip>
                {user?.films_count}{" "}
                <Tooltip title="Subscrbiers">
                  <FiUsers />
                </Tooltip>{" "}
                {user?.sub_count}
              </p>
              <p className="flex items-center gap-2 text-muted">
                <Tooltip title="Region">
                  <FiGlobe />
                </Tooltip>{" "}
                {user?.region || "N/A"}
              </p>

              {/* Social Links */}
              <div className="flex gap-3 mt-2">
                {user?.youtube && (
                  <Tooltip title="Youtube">
                    <FiYoutube
                      className="cursor-pointer text-muted hover:text-foreground transition-colors"
                      onClick={() => window.open(user.youtube, "_blank")}
                    />
                  </Tooltip>
                )}
                {user?.instagram && (
                  <Tooltip title="Instagram">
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

              {/* Bio Preview */}
              {user?.bio && (
                <div className="flex items-center gap-1">
                  <p className="text-muted text-sm truncate max-w-[50%]">
                    {user?.bio?.slice(0, 50)}...
                  </p>
                  <Tooltip title="View more details">
                    <button
                      className="text-muted hover:text-foreground underline text-sm flex-shrink-0 cursor-pointer"
                      onClick={() => {
                        setValue("info");
                        setTimeout(scrollToInfo, 150);
                      }}
                    >
                      more
                    </button>
                  </Tooltip>
                </div>
              )}

              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={() => setOpenEdit(true)}
                  className={`px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors flex items-center gap-2 ${FOCUS}`}
                >
                  <FiEdit3 className="inline" />
                  Edit Profile
                </button>

                {/* Mobile upload button */}
                <div className="md:hidden">
                  <Tooltip title="Upload">
                    <img
                      src={isHover ? upload_button_gif : upload_button_static}
                      onClick={() => navigate("/UploadFilmPage")}
                      onMouseEnter={() => setIsHover(true)}
                      onMouseLeave={() => setIsHover(false)}
                      className="h-12 w-12 cursor-pointer rounded-lg transition-transform duration-300 ease-in-out"
                      alt="upload_button"
                    />
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop upload button */}
          <div className="hidden md:block">
            <Tooltip title="Upload">
              <img
                src={isHover ? upload_button_gif : upload_button_static}
                onClick={() => navigate("/UploadFilmPage")}
                onMouseEnter={() => setIsHover(true)}
                onMouseLeave={() => setIsHover(false)}
                className="h-[150px] min-w-[75px] cursor-pointer rounded-lg transition-transform duration-300 ease-in-out"
                alt="upload_button"
              />
            </Tooltip>
          </div>
        </div>

        <div role="tablist" className="flex gap-6 border-b border-border">
          <button
            onClick={() => setValue("library")}
            role="tab"
            aria-selected={value === "library"}
            className={tabClass(value === "library")}
          >
            Library
          </button>
          <button
            onClick={() => setValue("info")}
            role="tab"
            aria-selected={value === "info"}
            className={tabClass(value === "info")}
          >
            Info
          </button>
          <button
            onClick={() => setValue("uploads")}
            role="tab"
            aria-selected={value === "uploads"}
            className={tabClass(value === "uploads")}
          >
            Uploads
          </button>
        </div>

        {/* TAB CONTENT */}
        {value === "library" && (
          <div className="flex flex-col gap-6">
            {films.length > 0 ? (
              <div
                onScroll={handleScroll}
                className="flex overflow-x-auto -mx-4 px-4 pt-2 pb-4 gap-3 no-scrollbar"
              >
                <div className="flex gap-3 flex-nowrap">
                  {isLoading ? (
                    <Loading />
                  ) : isError ? (
                    <p className="text-red-600 dark:text-red-400">
                      Failed to load films
                    </p>
                  ) : (
                    films.map((film) => (
                      <div key={film.film_uuid} className="flex-shrink-0">
                        <FilmCard film={film} />
                      </div>
                    ))
                  )}
                  {isFetchingNextPage && (
                    <div
                      className="flex-shrink-0 flex items-center justify-center 
                  w-46 h-90 
                  rounded-xl"
                    >
                      <></>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Start sharing to see your work here.
              </p>
            )}

            {myPlaylists.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold tracking-tight mb-3">
                  Playlists by @{user?.username}
                </h2>
                <div className="flex flex-wrap gap-4 justify-center">
                  {myPlaylists.map((pl: any, idx: number) => (
                    <PlaylistCard
                      key={idx}
                      playlist={pl}
                      onLocalChange={handleLocalPlaylistUpdate}
                      onLocalDelete={handleLocalPlaylistDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              {/* <h2 className="text-xl font-semibold tracking-tight mb-3">Challenges</h2>
              {userChallengesLoading ? (
                <CustomLoading />
              ) : userChallengesError ? (
                <p className="text-red-600 dark:text-red-400">Failed to load challenges</p>
              ) : (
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
              )} */}
            </div>
          </div>
        )}

        {value === "info" && (
          <div ref={infoRef} className="flex flex-col gap-3 mt-4">
            <h2 className="text-xl font-semibold tracking-tight mb-3">
              More Info
            </h2>
            <p>
              <FiGlobe /> {user?.region || "N/A"}
            </p>
            <p>
              <FiUsers /> Subscribers: {user?.sub_count}
            </p>
            <p>
              <FiVideo /> Films: {user?.films_count}
            </p>
            <p>
              <FiCalendar /> Joined: {user?.join_date || "N/A"}
            </p>
            {/* {user?.academic_status && (
              <p>
                <SchoolIcon fontSize="small" /> {user.academic_status}
              </p>
            )} */}
            <span className="text-sm text-muted">Socials</span>
            <div className="flex items-center gap-3 justify-start max-w-full">
              {user?.youtube && (
                <a
                  href={user.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                >
                  <FiYoutube />
                  <span className="truncate text-sm">{user.youtube}</span>
                </a>
              )}
              {user?.instagram && (
                <a
                  href={user.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                >
                  <FiInstagram />
                  <span className="truncate text-sm">{user.instagram}</span>
                </a>
              )}
              {user?.linkedin && (
                <a
                  href={user.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 max-w-[280px] truncate text-brand hover:underline"
                >
                  <FiLinkedin />
                  <span className="truncate text-sm">{user.linkedin}</span>
                </a>
              )}
            </div>
            {user?.bio && (
              <p className="mt-2 border-t border-border pt-2">{user.bio}</p>
            )}
          </div>
        )}
        {value === "uploads" && (
          <div
            onScroll={handleScroll}
            className="flex flex-col gap-4 mt-4 max-h-[70vh] overflow-y-auto pr-2 no-scrollbar"
          >
            <h2 className="text-xl font-semibold tracking-tight mb-3">
              Your Uploads
            </h2>

            {uploadsLoading ? (
              <Loading />
            ) : uploadsError ? (
              <p className="text-red-600 dark:text-red-400">
                Failed to load uploads
              </p>
            ) : myUploads.length > 0 ? (
              <>
                {myUploads.map((film) => (
                  <UploadFilmCard key={film.film_uuid} film={film} />
                ))}
                {hasNextUploadsPage && (
                  <div className="text-center text-muted animate-pulse py-2">
                    <Loading />
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">
                You haven’t uploaded any films yet.
              </p>
            )}
          </div>
        )}

        {/* Edit modal */}
        <Transition show={openEdit} as={Fragment}>
          <Dialog onClose={() => setOpenEdit(false)} className="relative z-50">
            <div className="fixed h-[100vh] inset-0 bg-black/50 flex items-center justify-center">
              <EditProfile
                onSubmitSuccess={() => setOpenEdit(false)}
                onCancel={() => setOpenEdit(false)}
              />
            </div>
          </Dialog>
        </Transition>
      </div>
    </>
  );
};

export default UserProfile;
