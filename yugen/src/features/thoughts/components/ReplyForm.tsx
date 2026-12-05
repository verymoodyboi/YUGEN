import React, { useState, useRef, useEffect } from "react";
import { useReply } from "../hooks/useReply";

interface TargetReply {
  comment_id: number;
  commentor: string;
  onSubmitSuccess?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const ReplyForm: React.FC<TargetReply> = ({
  comment_id,
  commentor,
  onSubmitSuccess,
}) => {
  const { submitReply } = useReply(onSubmitSuccess);

  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        onSubmitSuccess?.();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onSubmitSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmitting(true);
    try {
      await submitReply(comment_id, comment);
      setComment("");
    } finally {
      // Always re-enable the button, even if the request throws
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={formRef} className="w-full max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl"
      >
        <label htmlFor="reply-comment" className="text-base">
          Reply to <span className="font-semibold">@{commentor}</span>
        </label>

        <textarea
          id="reply-comment"
          name="Comment"
          placeholder={`@${commentor} `}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className={`w-full min-h-[80px] px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted resize-y ${focusRing}`}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className={`px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`}
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default ReplyForm;
