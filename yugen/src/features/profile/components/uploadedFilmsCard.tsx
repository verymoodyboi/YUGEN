import { useState } from "react";
import { FiStar, FiEdit3, FiImage } from "react-icons/fi";
import { createPortal } from "react-dom";
import EditFilm from "../../editFilm/components/EditFilm";
import { useUpload } from "../../upload/hooks/useUpload";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";
import { useNavigate } from "react-router-dom";

interface UploadFilmCardProps {
  film: any;
  uploadProgress?: number;
}

type Tone = "danger" | "warning" | "info";

// Written out in full so Tailwind can see every class.
const TONE_CARD: Record<Tone, string> = {
  danger: "border-red-500/50 bg-red-500/5",
  warning: "border-amber-500/50 bg-amber-500/5",
  info: "border-emerald-500/50 bg-emerald-500/5",
};

const TONE_TEXT: Record<Tone, string> = {
  danger: "text-red-700 dark:text-red-400",
  warning: "text-amber-700 dark:text-amber-400",
  info: "text-emerald-700 dark:text-emerald-400",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const UploadFilmCard: React.FC<UploadFilmCardProps> = ({ film }) => {
  const [openEdit, setOpenEdit] = useState(false);
  const { uploadProgress } = useUpload();

  const posterUrl = film.poster_path
    ? `https://posters.try-yugen.com/${film.poster_path}`
    : tempPoster;
  const isFlagged = film.is_flagged === true;
  const isUnderReview = ["under_review", "queued"].includes(
    film.moderation_status,
  );
  const isUploading = film.moderation_status === "uploading";
  const isUploadError = film.moderation_status === "upload_error";
  const isQualityControl = film.moderation_status === "quality_control";
  const navigate = useNavigate();

  // Same precedence as before: error, uploading, quality control, flagged, review
  const tone: Tone | null = isUploadError
    ? "danger"
    : isUploading
      ? "info"
      : isQualityControl
        ? "info"
        : isFlagged
          ? "danger"
          : isUnderReview
            ? "warning"
            : null;

  // Only a film with no special state can be opened
  const isNavigable = tone === null;

  const handleClick = () => {
    if (isNavigable) {
      navigate(`/watch?uuid=${encodeURIComponent(film.film_uuid)}`);
    }
  };

  const cardClass = tone
    ? TONE_CARD[tone]
    : "border-border bg-surface hover:border-foreground/30";

  return (
    <div
      onClick={handleClick}
      {...(isNavigable
        ? {
            role: "button",
            tabIndex: 0,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            },
          }
        : {})}
      className={`flex flex-col md:flex-row items-center gap-4 p-3 rounded-lg border text-foreground transition-colors duration-200 ${cardClass} ${
        isNavigable ? `cursor-pointer ${focusRing}` : ""
      }`}
    >
      <div className="relative w-20 h-28 flex flex-col flex-shrink-0">
        {isUploading || !posterUrl ? (
          <div className="w-full h-full flex items-center justify-center bg-surface-2 border border-border rounded-md animate-pulse">
            <FiImage className="text-muted" size={28} />
          </div>
        ) : (
          <img
            src={posterUrl}
            alt={film.film_title}
            className="w-full h-full object-cover rounded-md border border-border"
          />
        )}

        {isUploading && (
          <div
            role="progressbar"
            aria-valuenow={uploadProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-1 w-full h-1.5 bg-surface-2 rounded"
          >
            <div
              className="h-full bg-brand rounded transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <h3 className="text-base font-medium truncate">{film.film_title}</h3>
        <p className="text-sm text-muted">
          Uploaded:{" "}
          {film.release_date
            ? new Date(film.release_date).toLocaleDateString()
            : "N/A"}
        </p>
        <p className="text-sm text-muted">Views: {film.views ?? 0}</p>
        <p className="flex items-center gap-1 text-sm text-muted">
          <FiStar /> {film.avg_rating ?? "N/A"}
        </p>

        {isUploadError && (
          <p className={`text-sm font-medium mt-1 ${TONE_TEXT.danger}`}>
            Upload failed. Please review the error report.
          </p>
        )}

        {isFlagged && (
          <p className={`text-sm font-medium mt-1 ${TONE_TEXT.danger}`}>
            This film was{" "}
            {film.flag_reason ? (
              <>flagged due to {film.flag_reason}</>
            ) : (
              <>flagged by moderators</>
            )}
            . It is currently under review by our team — thank you for your
            patience!
          </p>
        )}
        {isQualityControl && (
          <p className={`text-sm font-medium mt-1 ${TONE_TEXT.info}`}>
            This film has passed automated checks and is currently under manual
            quality control by our moderation team.
          </p>
        )}
        {isUnderReview && (
          <p className={`text-sm font-medium mt-1 ${TONE_TEXT.warning}`}>
            This film is being scanned for inappropriate content. It may take a
            couple of minutes before it is visible to the public.
          </p>
        )}

        {isUploading && (
          <p className={`text-sm font-medium mt-1 ${TONE_TEXT.info}`}>
            Uploading… {uploadProgress}% completed
          </p>
        )}
      </div>

      <button
        type="button"
        className={`ml-2 p-1 rounded-full transition-colors ${focusRing} ${
          isUploadError
            ? "text-red-600 dark:text-red-400 hover:text-red-500"
            : "text-muted hover:text-foreground"
        }`}
        title={isUploadError ? "Open Error Report" : "Edit"}
        aria-label={isUploadError ? "Open error report" : "Edit film"}
        onClick={(e) => {
          e.stopPropagation();
          setOpenEdit(true);
        }}
      >
        <FiEdit3 size={20} />
      </button>

      {openEdit &&
        createPortal(
          <div
            className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="bg-background text-foreground border border-border rounded-lg p-3 w-full h-full overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <EditFilm onDone={() => setOpenEdit(false)} filmInfo={film} />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default UploadFilmCard;
