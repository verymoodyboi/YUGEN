// src/pages/HistoryPage.tsx
import * as React from "react";
import dayjs from "dayjs";
import FilmScrollRowDynamic from "../layouts/filmcard-scroll-h-dynamic";
import { useHistory } from "../features/history/useHistory";
import Loading from "../components/loading_kickflip";
const HistoryPage: React.FC = () => {
  const { history, loading, error } = useHistory();

  // Group history by date
  const groupedHistory = history.reduce((acc: Record<string, any[]>, item) => {
    const dateKey = dayjs(item.watched_at).format("YYYY-MM-DD");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(item);
    return acc;
  }, {});

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Watch History</h1>
        <p className="text-sm text-muted">
          Revisit the unforgettable stories you watched
        </p>
      </div>{" "}
      <div className="flex flex-col pt-4">
        {" "}
        {loading && <Loading />}
        {error && (
          <p className="text-red-600 dark:text-red-400">
            Failed to load history.
          </p>
        )}
        {!loading && history.length === 0 && (
          <p className="text-sm text-muted">No films in your history yet.</p>
        )}
        {!loading && history.length > 0 && (
          <div className="flex flex-col gap-10">
            {Object.entries(groupedHistory).map(([date, films]) => (
              <div key={date}>
                {/* Date divider */}
                <div className="flex items-center my-4">
                  <div className="flex-grow border-t border-border" />
                  <span className="px-4 text-sm font-medium text-muted">
                    {dayjs(date).format("MMMM D, YYYY")}
                  </span>
                  <div className="flex-grow border-t border-border" />
                </div>

                {/* Film scroll row */}
                <FilmScrollRowDynamic
                  films={films.map((h: any) => h.films)}
                  title=""
                  description=""
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default HistoryPage;
