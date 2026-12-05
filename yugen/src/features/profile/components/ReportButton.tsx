import React, { useState, useRef, useEffect } from "react";
import { FiFlag } from "react-icons/fi";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useSubmitReport } from "../hooks/useSubmitReport";
import { REPORT_REASONS } from "../reportService";
import { useAuth } from "../../../contexts/AuthContext";

interface ReportButtonProps {
  reportedUserId: string;
  label?: string;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldClass = `w-full border border-border rounded-lg bg-background text-foreground placeholder:text-muted px-3 py-2 text-sm ${focusRing}`;

const ReportButton: React.FC<ReportButtonProps> = ({
  reportedUserId,
  label = "Report account",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [validationError, setValidationError] = useState<string>("");
  const [isSubmit, setIsSubmit] = useState(false);
  const { userInfo } = useAuth();
  const { submitReport, isSubmitting } = useSubmitReport();

  const formRef = useRef<HTMLDivElement>(null);

  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    if (isOpen) {
      setAnimate(false);
      setTimeout(() => setAnimate(true), 10);
    }
  }, [isOpen]);

  const closeModal = () => {
    setIsOpen(false);
    setSelectedReason("");
    setMessage("");
    setValidationError("");
    setIsSubmit(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        closeModal();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      setValidationError("Please select a reason.");
      return;
    }
    setValidationError("");

    try {
      await submitReport({
        reported_by: userInfo.auth_id,
        reported: reportedUserId,
        reason: selectedReason,
        report: message,
      });
      setIsSubmit(true);
    } catch {
      setValidationError("Something went wrong. Please try again.");
    }
  };

  const panelMotion = `transition duration-200 ease-out motion-reduce:transition-none ${
    animate ? "opacity-100 scale-100" : "opacity-0 scale-95"
  }`;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={label}
        title={label}
        className={`flex items-center justify-center p-2.5 rounded-full border border-border text-muted hover:text-foreground hover:border-foreground/30 transition-colors cursor-pointer ${focusRing}`}
      >
        <FiFlag />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        >
          {isSubmit ? (
            <div
              ref={formRef}
              className={`flex flex-col items-center justify-center text-center gap-2 p-6 w-full max-w-sm rounded-xl border border-border bg-background text-foreground shadow-2xl ${panelMotion}`}
            >
              <CheckCircleOutlineIcon
                className="text-brand"
                sx={{ fontSize: 56 }}
              />
              <h2
                id="report-title"
                className="text-xl font-semibold tracking-tight mt-2"
              >
                Report submitted
              </h2>
              <p className="text-sm text-muted mb-3">
                Thank you for helping keep the community safe. Our team will
                review the report.
              </p>
              <button
                type="button"
                onClick={closeModal}
                className={`px-6 py-2 rounded-full bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition ${focusRing}`}
              >
                Done
              </button>
            </div>
          ) : (
            <div ref={formRef} className={`w-full max-w-md ${panelMotion}`}>
              <form
                onSubmit={handleFormSubmit}
                className="relative flex flex-col gap-4 p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl w-full"
              >
                <h2
                  id="report-title"
                  className="text-xl font-semibold tracking-tight text-center mb-1"
                >
                  Report account
                </h2>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="report-reason" className="text-sm font-medium">
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={selectedReason}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    required
                    className={fieldClass}
                  >
                    <option value="">Select a reason...</option>
                    {REPORT_REASONS.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="report-details"
                    className="text-sm font-medium"
                  >
                    Details
                  </label>
                  <textarea
                    id="report-details"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us more about what happened..."
                    rows={4}
                    className={`${fieldClass} resize-none`}
                  />
                </div>

                {validationError && (
                  <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                    {validationError}
                  </p>
                )}

                <div className="flex gap-3 mt-1">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSubmitting}
                    className={`flex-1 border border-border rounded-full py-2 text-sm font-medium hover:bg-surface-2 transition-colors disabled:opacity-50 ${focusRing}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex-1 bg-brand text-brand-foreground rounded-full py-2 text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`}
                  >
                    {isSubmitting ? "Submitting..." : "Submit report"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ReportButton;
