import React, { useState, useRef, useEffect } from "react";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useTechnicalReport } from "../hooks/useTechReport";

interface Props {
  onSubmitSuccess?: () => void;
  onClose?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldClass = `w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted ${focusRing}`;

const TechnicalReportForm: React.FC<Props> = ({ onSubmitSuccess }) => {
  const [isSubmit, setIsSubmit] = useState(false);
  const [reportType, setReportType] = useState("");
  const [report, setReport] = useState("");

  const { handleSubmit, loading } = useTechnicalReport(() => {
    setIsSubmit(true);
    onSubmitSuccess?.();
  });

  const types = [
    "Video Playback",
    "Content Missing",
    "Audio not syncing or missing",
    "App/website freezing",
    "Autherization & Accounts",
    "Other",
  ];

  const formRef = useRef<HTMLDivElement>(null);

  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    setTimeout(() => setAnimate(true), 10);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        onSubmitSuccess?.();
      }
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [onSubmitSuccess]);

  const motion = `transition duration-200 ease-out motion-reduce:transition-none ${
    animate ? "opacity-100 scale-100" : "opacity-0 scale-95"
  }`;

  if (isSubmit)
    return (
      <div
        ref={formRef}
        role="status"
        className={`flex flex-col items-center justify-center text-center gap-2 p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl ${motion}`}
      >
        <CheckCircleOutlineIcon className="text-brand" sx={{ fontSize: 56 }} />
        <h2 className="text-xl font-semibold tracking-tight mt-2">
          Request submitted
        </h2>
        <p className="text-sm text-muted">
          Thank you for your feedback. Our technical team will review the issue
          and get back to you.
        </p>
      </div>
    );

  return (
    <div ref={formRef} className={motion}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(reportType, report);
        }}
        className="relative flex flex-col gap-4 p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl"
      >
        <h2 className="text-xl font-semibold tracking-tight text-center">
          Submit a support ticket
        </h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="tech-report-type" className="text-sm font-medium">
            Issue type
          </label>
          <select
            id="tech-report-type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            required
            className={fieldClass}
          >
            <option value="">Select issue type...</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="tech-report-details" className="text-sm font-medium">
            Details
          </label>
          <textarea
            id="tech-report-details"
            value={report}
            onChange={(e) => setReport(e.target.value)}
            placeholder="Describe the issue..."
            rows={4}
            className={`${fieldClass} resize-none`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`mt-1 bg-brand text-brand-foreground rounded-full py-2 text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`}
        >
          {loading ? "Submitting..." : "Submit ticket"}
        </button>
      </form>
    </div>
  );
};

export default TechnicalReportForm;
