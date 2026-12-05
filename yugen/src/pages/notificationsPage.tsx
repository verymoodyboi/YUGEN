// src/pages/NotificationsPage.tsx
import * as React from "react";
import { useNavigate } from "react-router-dom";

import { useNotifications } from "../features/notifications/useNotifications";
import Loading from "../components/loading_kickflip";
import tempPoster from "../YugenAssits/Cover_Placeholder.png";
import tempPFP from "../YugenAssits/Avatar_Placeholder.png";

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, notificationsLoading, handleFetchNotifications } =
    useNotifications();

  React.useEffect(() => {
    handleFetchNotifications();
  }, []);

  // Helper to format relative time (same as original)
  const formatRelativeTime = (dateString: string) => {
    const now = new Date();
    const posted = new Date(dateString);
    const diffMs = now.getTime() - posted.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };

  return (
    <>
      <div className="flex flex-col h-full w-full text-foreground">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 mb-4">
          <h1 className="text-2xl font-semibold tracking-tight">
            Notifications
          </h1>
          <p className="text-sm text-muted">
            Catch up on the latest stories from your favourite storytellers
          </p>
        </div>

        {/* Notifications List */}
        {notificationsLoading ? (
          <Loading />
        ) : notifications.length === 0 ? (
          <p className="text-sm text-muted">No notifications yet.</p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((film) => (
              <li
                key={film.film_uuid}
                onClick={() => navigate(`/watch?uuid=${film.film_uuid}`)}
                className="flex items-start gap-4 p-4 rounded-xl border border-border bg-surface hover:bg-surface-2 cursor-pointer transition-colors"
              >
                {/* Poster */}
                <img
                  src={
                    film.poster_path
                      ? `https://posters.try-yugen.com/${film.poster_path}`
                      : tempPoster
                  }
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== tempPoster) {
                      img.src = tempPoster;
                    }
                  }}
                  alt={film.film_title}
                  className="w-20 rounded-md aspect-[2/3] object-cover border border-border"
                />

                {/* Info */}
                <div className="flex justify-between flex-1">
                  {/* Film info */}
                  <div>
                    <h3 className="text-base font-semibold">
                      {film.film_title}
                    </h3>
                    <p className="text-muted text-sm">
                      {Array.isArray(film.film_genre) &&
                      film.film_genre.length > 0
                        ? film.film_genre
                            .map((g: any) =>
                              g === "docuentry"
                                ? "Documentary"
                                : g.charAt(0).toUpperCase() + g.slice(1),
                            )
                            .join(", ")
                        : "No genre"}
                    </p>

                    <p className="text-muted text-sm">
                      {formatRelativeTime(film.release_date)}
                    </p>
                  </div>

                  {/* Uploader info */}
                  <div className="flex flex-col items-center text-center">
                    <img
                      src={
                        film.uploader_pfp
                          ? `https://pfps.try-yugen.com/${film?.uploader_pfp}?t=${Date.now()}`
                          : tempPFP
                      }
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== tempPFP) {
                          img.src = tempPFP;
                        }
                      }}
                      alt={film.uploader_username}
                      className="w-12 h-12 rounded-full border border-border object-cover mb-1"
                    />
                    <p className="text-foreground text-sm">
                      {film.uploader_fname} {film.uploader_lname}
                    </p>
                    <p className="text-muted text-xs">
                      @{film.uploader_username}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default NotificationsPage;
