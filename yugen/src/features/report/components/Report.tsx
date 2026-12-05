import React, { useState } from "react";
import { useFilmReport } from "../hooks/useFilmReport";

interface ReportFormProps {
  film_id: string;
  onSubmitSuccess?: () => void;
  onClose?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldClass = `w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted ${focusRing}`;

const ReportForm: React.FC<ReportFormProps> = ({
  film_id,
  onSubmitSuccess,
  onClose,
}) => {
  const [isSubmit, setIsSubmit] = useState(false);
  const [reportType, setReportType] = useState("");
  const [report, setReport] = useState("");
  const { handleSubmit, loading } = useFilmReport(() => {
    setIsSubmit(true);
    onSubmitSuccess?.();
  });

  const types = [
    "Intellectual Property Violation",
    "Spreading False Information",
    "Spam, Scam, or Fraud",
    "Inappropriate Content",
  ];

  if (isSubmit)
    return (
      <div
        role="status"
        className="flex flex-col items-center text-center gap-2 p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl animate-modal-in"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-12 h-12 text-brand mb-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2l4 -4"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10z"
          />
        </svg>
        <h2 className="text-xl font-semibold tracking-tight">
          Report submitted
        </h2>
        <p className="text-sm text-muted">
          Thank you for your feedback. Our team will review it soon.
        </p>
      </div>
    );

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto">
      <button
        type="button"
        aria-label="Close"
        onClick={() => {
          if (onClose) onClose();
        }}
        className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground text-2xl leading-none rounded-full hover:bg-surface-2 transition-colors ${focusRing}`}
      >
        ×
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(film_id, reportType, report);
        }}
        className="flex flex-col gap-4 w-full p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl"
      >
        <h2 className="text-xl font-semibold tracking-tight text-center">
          Report this film
        </h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="film-report-reason" className="text-sm font-medium">
            Reason
          </label>
          <select
            id="film-report-reason"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            required
            className={fieldClass}
          >
            <option value="">Select a reason</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="film-report-details" className="text-sm font-medium">
            Details
          </label>
          <textarea
            id="film-report-details"
            value={report}
            onChange={(e) => setReport(e.target.value)}
            placeholder="Please describe the issue"
            className={`${fieldClass} min-h-[100px] resize-y`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`mt-1 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`}
        >
          {loading ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </div>
  );
};

export default ReportForm;
