// src/features/thought/components/Thoughts.tsx
import React, { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Dialog } from "@mui/material";
import {
  FiThumbsUp,
  FiThumbsDown,
  FiMessageSquare,
  FiTrash,
} from "react-icons/fi";
import { useToast } from "../../../components/toaster";
import ReplyForm from "./ReplyForm";
import { useThoughts } from "../hooks/useThoughts";
import { useReply } from "../hooks/useReply";
import { FiFlag, FiCheck } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import AuthActionGuard from "../../../components/clickWrapper";

interface ThoughtsProps {
  filmId: any;
  refreshKey?: number;
}

/* -------------------------------------------------------------------------- */
/* Shared styles and small components                                         */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const actionBase = `flex items-center gap-1 px-2 py-1 rounded-full text-muted hover:text-foreground hover:bg-surface-2 transition-colors cursor-pointer ${focusRing}`;
const actionActive = `flex items-center gap-1 px-2 py-1 rounded-full bg-brand text-brand-foreground hover:opacity-90 transition cursor-pointer ${focusRing}`;
const actionDanger = `flex items-center gap-1 px-2 py-1 rounded-full text-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer ${focusRing}`;
const actionFlagged =
  "flex items-center gap-1 px-2 py-1 rounded-full text-red-600 dark:text-red-400 cursor-not-allowed";

const fieldClass = `w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted ${focusRing}`;
const secondaryBtn = `px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-surface-2 transition-colors ${focusRing}`;
const primaryBtn = `px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition ${focusRing}`;
const dangerBtn = `px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors ${focusRing}`;

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: string;
}

// Interactive when onChange is given, otherwise a read-only display
const StarRating: React.FC<StarRatingProps> = ({
  value,
  onChange,
  size = "text-lg",
}) => (
  <div
    className="flex items-center gap-0.5"
    role={onChange ? "group" : "img"}
    aria-label={onChange ? "Your rating" : `Rating: ${value} out of 10`}
  >
    {[...Array(10)].map((_, i) => {
      const cls = `${size} leading-none ${
        value > i ? "text-brand" : "text-foreground/20"
      }`;
      return onChange ? (
        <button
          type="button"
          key={i}
          onClick={() => onChange(i + 1)}
          aria-label={`Rate ${i + 1} out of 10`}
          aria-pressed={value === i + 1}
          className={`${cls} rounded cursor-pointer ${focusRing}`}
        >
          ★
        </button>
      ) : (
        <span key={i} aria-hidden="true" className={cls}>
          ★
        </span>
      );
    })}
  </div>
);

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  onClose,
  children,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-sm p-6 rounded-xl border border-border bg-background text-foreground shadow-2xl"
    >
      <h3 className="text-lg font-semibold tracking-tight mb-4">{title}</h3>
      {children}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

const Thoughts: React.FC<ThoughtsProps> = ({ filmId, refreshKey }) => {
  const {
    thoughts,
    userInfo,
    activeIcon,
    handleAdd,
    handleVote,
    handleDelete,
    fetchThoughts,
    refresh,
    setActiveIcon,
    handleFlagThought,
    flaggedItems,
  } = useThoughts(filmId, refreshKey);
  const toast = useToast();
  const navigate = useNavigate();
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagTargetId, setFlagTargetId] = useState<number | null>(null);
  const [flagTargetType, setFlagTargetType] = useState<
    "thought" | "reply" | null
  >(null);
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagTargetReply, setFlagTargetReply] = useState<number | null>(null);
  const [flagReason, setFlagReason] = useState<string>("spam");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");
  const {
    handleVote: replyVote,
    handleDelete: replyDelete,
    activeIcon: replyActive,
    handleFlagReply,
    activeFlags: replyFlags,
  } = useReply(() => fetchThoughts(), activeIcon, setActiveIcon);

  const [newRating, setNewRating] = useState<number | null>(null);
  const [newComment, setNewComment] = useState("");
  const [open, setOpen] = useState(false);
  const [replyToID, setReplyToID] = useState<number>(0);
  const [replyToUsername, setReplyToUsername] = useState<string>("");

  const [repliesVisible, setRepliesVisible] = useState<{
    [key: number]: boolean;
  }>({});
  const [replyDisplayCount, setReplyDisplayCount] = useState<{
    [key: number]: number;
  }>({});

  // One cache-buster per fetch, so avatars don't reload on every render
  const cacheBust = useMemo(() => Date.now(), [thoughts]);

  // Escape closes whichever small dialog is open
  useEffect(() => {
    if (!flagModalOpen && !flagOpen && !confirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setFlagModalOpen(false);
      setFlagOpen(false);
      setConfirmOpen(false);
      setConfirmAction(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [flagModalOpen, flagOpen, confirmOpen]);

  const userThought = Array.isArray(thoughts)
    ? thoughts.find((t: any) => t?.user?.username === userInfo?.username)
    : null;
  const hasUserThought = !!userThought;
  const sortedThoughts = userThought
    ? [userThought, ...thoughts.filter((t: any) => t.id !== userThought.id)]
    : thoughts;
  const toggleReplies = (thoughtId: number) => {
    setRepliesVisible((prev) => {
      const isVisible = !prev[thoughtId];
      if (isVisible && !replyDisplayCount[thoughtId]) {
        setReplyDisplayCount((c) => ({ ...c, [thoughtId]: 2 }));
      }
      return { ...prev, [thoughtId]: isVisible };
    });
  };

  const onShareThought = async () => {
    const success = await handleAdd(newRating, newComment.trim() || null);
    if (success) {
      setNewRating(null);
      setNewComment("");
    }
  };

  const pfpUrl = (path: unknown) =>
    path && typeof path === "string"
      ? `https://pfps.try-yugen.com/${path}?t=${cacheBust}`
      : tempPFP;

  return (
    <div className="w-full max-w-3xl mx-auto border border-border rounded-xl bg-surface text-foreground p-4 mt-6">
      <h2 className="text-xl font-semibold tracking-tight mb-4">Thoughts</h2>

      {/* New thought */}
      <div className="mb-6">
        <div
          className={`mb-2 ${hasUserThought ? "cursor-not-allowed opacity-60" : ""}`}
        >
          {hasUserThought ? (
            <StarRating value={userThought?.rating ?? 0} size="text-xl" />
          ) : (
            <StarRating
              value={newRating ?? 0}
              onChange={setNewRating}
              size="text-xl"
            />
          )}
        </div>
        <textarea
          className={fieldClass}
          aria-label="Your thoughts"
          placeholder="Share your thoughts about this film (optional)"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={3}
        />
        <AuthActionGuard>
          <button
            type="button"
            onClick={hasUserThought ? undefined : onShareThought}
            disabled={hasUserThought}
            className={`mt-2 ${
              hasUserThought
                ? "px-4 py-2 rounded-lg bg-surface-2 text-muted text-sm cursor-not-allowed"
                : primaryBtn
            }`}
          >
            {hasUserThought
              ? "You already shared your thoughts here"
              : "Share thought"}
          </button>
        </AuthActionGuard>
      </div>

      {!Array.isArray(thoughts) || thoughts.length === 0 ? (
        <p className="text-sm text-muted">No thoughts yet. Be the first!</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sortedThoughts.map((thought: any) => {
            const isUser = thought?.user?.username === userInfo?.username;
            const tid = thought?.id;
            const user = thought?.user ?? {};

            return (
              <div
                key={tid}
                className={`p-4 border rounded-lg bg-background text-foreground ${
                  isUser ? "border-brand" : "border-border"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/@?username=${encodeURIComponent(user?.username)}`,
                      )
                    }
                    className={`flex items-center gap-3 min-w-0 rounded-full cursor-pointer ${focusRing}`}
                  >
                    <img
                      src={pfpUrl(user?.pfp_path)}
                      alt=""
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== tempPFP) {
                          img.src = tempPFP;
                        }
                      }}
                      className="w-8 h-8 rounded-full border border-border object-cover flex-shrink-0"
                    />
                    <span className="font-medium text-sm truncate">
                      @{user?.username ?? "unknown"}
                    </span>
                  </button>
                  <span className="ml-auto text-xs text-muted">
                    {thought?.created_at
                      ? new Date(thought.created_at).toLocaleDateString()
                      : ""}
                  </span>
                </div>

                <div className="mb-2">
                  <StarRating value={thought?.rating ?? 0} />
                </div>

                {thought?.comment && (
                  <p className="mb-2 text-sm leading-relaxed">
                    {thought.comment}
                  </p>
                )}

                <div className="flex items-center gap-1 text-sm">
                  <AuthActionGuard>
                    <button
                      type="button"
                      aria-label="Upvote"
                      aria-pressed={!!activeIcon[`thought-up-${tid}`]}
                      onClick={() =>
                        handleVote(
                          "upvote",
                          { thoughtId: tid },
                          `thought-up-${tid}`,
                        )
                      }
                      className={
                        activeIcon[`thought-up-${tid}`]
                          ? actionActive
                          : actionBase
                      }
                    >
                      <FiThumbsUp /> {thought?.upvotes ?? 0}
                    </button>
                  </AuthActionGuard>
                  <AuthActionGuard>
                    <button
                      type="button"
                      aria-label="Downvote"
                      aria-pressed={!!activeIcon[`thought-down-${tid}`]}
                      onClick={() =>
                        handleVote(
                          "downvote",
                          { thoughtId: tid },
                          `thought-down-${tid}`,
                        )
                      }
                      className={
                        activeIcon[`thought-down-${tid}`]
                          ? actionActive
                          : actionBase
                      }
                    >
                      <FiThumbsDown /> {thought?.downvotes ?? 0}
                    </button>
                  </AuthActionGuard>
                  <AuthActionGuard>
                    <button
                      type="button"
                      aria-label="Reply"
                      onClick={() => {
                        setReplyToID(tid);
                        setReplyToUsername(user?.username ?? "");
                        setOpen(true);
                      }}
                      className={actionBase}
                    >
                      <FiMessageSquare /> Reply
                    </button>
                  </AuthActionGuard>
                  {user?.username && user?.username === userInfo?.username && (
                    <button
                      type="button"
                      aria-label="Delete thought"
                      onClick={() => {
                        setConfirmMessage(
                          "Are you sure you want to delete this thought? This action cannot be undone.",
                        );
                        setConfirmAction(() => () => handleDelete(tid));
                        setConfirmOpen(true);
                      }}
                      className={actionDanger}
                    >
                      <FiTrash />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  )}
                  {user?.username && user?.username !== userInfo?.username && (
                    <AuthActionGuard>
                      <button
                        type="button"
                        aria-label={
                          flaggedItems[`thought-${tid}`]
                            ? "Already flagged"
                            : "Flag thought"
                        }
                        disabled={flaggedItems[`thought-${tid}`]}
                        onClick={() => {
                          setFlagTargetId(tid);
                          setFlagTargetType("thought");
                          setFlagModalOpen(true);
                        }}
                        className={
                          flaggedItems[`thought-${tid}`]
                            ? actionFlagged
                            : actionDanger
                        }
                      >
                        {flaggedItems[`thought-${tid}`] ? (
                          <>
                            <FiFlag />
                            <FiCheck />
                          </>
                        ) : (
                          <>
                            <FiFlag />
                            <span className="hidden sm:inline">Flag</span>
                          </>
                        )}
                      </button>
                    </AuthActionGuard>
                  )}
                </div>

                <button
                  type="button"
                  aria-expanded={!!repliesVisible[tid]}
                  onClick={() => toggleReplies(tid)}
                  className={`mt-2 text-sm text-muted hover:text-foreground transition-colors rounded cursor-pointer ${focusRing}`}
                >
                  {repliesVisible[tid]
                    ? "Hide replies"
                    : `Show replies (${
                        Array.isArray(thought?.replies)
                          ? thought.replies.length
                          : 0
                      })`}
                </button>

                {repliesVisible[tid] && (
                  <div className="mt-2 ml-2 sm:ml-4 pl-3 border-l border-border flex flex-col gap-2">
                    {Array.isArray(thought?.replies) &&
                      thought.replies
                        .slice(0, replyDisplayCount[tid] || 2)
                        .map((reply: any) => {
                          const rid = reply?.id;
                          const rUser = reply?.user ?? {};

                          return (
                            <div
                              key={rid}
                              className="p-3 border border-border rounded-md bg-surface"
                            >
                              <div className="flex items-center gap-2">
                                <img
                                  src={pfpUrl(rUser?.pfp_path)}
                                  onError={(e) => {
                                    const img = e.currentTarget;
                                    if (img.src !== tempPFP) {
                                      img.src = tempPFP;
                                    }
                                  }}
                                  alt=""
                                  className="w-6 h-6 rounded-full border border-border object-cover"
                                />
                                <span className="font-medium text-sm">
                                  @{rUser?.username ?? "unknown"}
                                </span>
                                <span className="ml-auto text-xs text-muted">
                                  {reply?.created_at
                                    ? new Date(
                                        reply.created_at,
                                      ).toLocaleDateString()
                                    : ""}
                                </span>
                              </div>

                              <p className="mt-1 text-sm leading-relaxed">
                                {reply?.comment}
                              </p>

                              <div className="flex items-center gap-1 text-sm mt-1">
                                <button
                                  type="button"
                                  aria-label="Upvote reply"
                                  aria-pressed={
                                    !!replyActive[`reply-up-${rid}`]
                                  }
                                  onClick={() =>
                                    replyVote(
                                      "upvote",
                                      { replyId: rid },
                                      `reply-up-${rid}`,
                                    )
                                  }
                                  className={
                                    replyActive[`reply-up-${rid}`]
                                      ? actionActive
                                      : actionBase
                                  }
                                >
                                  <FiThumbsUp /> {reply?.upvotes ?? 0}
                                </button>

                                <button
                                  type="button"
                                  aria-label="Downvote reply"
                                  aria-pressed={
                                    !!replyActive[`reply-down-${rid}`]
                                  }
                                  onClick={() =>
                                    replyVote(
                                      "downvote",
                                      { replyId: rid },
                                      `reply-down-${rid}`,
                                    )
                                  }
                                  className={
                                    replyActive[`reply-down-${rid}`]
                                      ? actionActive
                                      : actionBase
                                  }
                                >
                                  <FiThumbsDown /> {reply?.downvotes ?? 0}
                                </button>

                                {rUser?.username &&
                                  rUser?.username === userInfo?.username && (
                                    <button
                                      type="button"
                                      aria-label="Delete reply"
                                      onClick={() => {
                                        setConfirmMessage(
                                          "Are you sure you want to delete this reply? This action cannot be undone.",
                                        );
                                        setConfirmAction(
                                          () => () => replyDelete(rid),
                                        );
                                        setConfirmOpen(true);
                                      }}
                                      className={actionDanger}
                                    >
                                      <FiTrash />
                                      <span className="hidden sm:inline">
                                        Delete
                                      </span>
                                    </button>
                                  )}
                                {rUser?.username &&
                                  rUser?.username !== userInfo?.username && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFlagTargetReply(rid);
                                        setFlagReason("spam");
                                        setFlagOpen(true);
                                      }}
                                      disabled={
                                        replyFlags[`reply-flag-${rid}`] === true
                                      }
                                      className={
                                        replyFlags[`reply-flag-${rid}`]
                                          ? actionFlagged
                                          : actionDanger
                                      }
                                      aria-label={
                                        replyFlags[`reply-flag-${rid}`]
                                          ? "Already flagged"
                                          : "Flag reply"
                                      }
                                      title={
                                        replyFlags[`reply-flag-${rid}`]
                                          ? "Already flagged"
                                          : "Flag"
                                      }
                                    >
                                      <FiFlag />
                                      <span className="hidden sm:inline">
                                        Flag
                                      </span>
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })}

                    {Array.isArray(thought?.replies) &&
                      thought.replies.length >
                        (replyDisplayCount[tid] || 2) && (
                        <button
                          type="button"
                          onClick={() =>
                            setReplyDisplayCount((prev) => ({
                              ...prev,
                              [tid]: (prev[tid] || 2) + 5,
                            }))
                          }
                          className={`self-start mt-1 text-sm text-muted hover:text-foreground transition-colors rounded cursor-pointer ${focusRing}`}
                        >
                          Show more replies
                        </button>
                      )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reply form (MUI dialog, as before) */}
      <Dialog
        fullScreen
        open={open}
        onClose={() => setOpen(false)}
        sx={{
          "& .MuiDialog-container": {
            backgroundColor: "transparent",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
          "& .MuiPaper-root": {
            backgroundColor: "transparent",
            boxShadow: "none",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
        }}
      >
        <div className="w-[80vw] h-[80vh] flex justify-center items-center relative">
          <ReplyForm
            comment_id={replyToID}
            commentor={replyToUsername}
            onSubmitSuccess={() => {
              refresh();
              setOpen(false);
              fetchThoughts();
            }}
          />
        </div>
      </Dialog>

      {/* Flag a thought */}
      {flagModalOpen && (
        <ModalShell
          title="Report this content"
          onClose={() => setFlagModalOpen(false)}
        >
          <div className="flex flex-col gap-1.5 mb-5">
            <label
              htmlFor="flag-thought-reason"
              className="text-sm font-medium"
            >
              Choose a reason
            </label>
            <select
              id="flag-thought-reason"
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              className={fieldClass}
            >
              <option value="">Select reason</option>
              <option value="spam">Spam or misleading</option>
              <option value="hate">Hate speech or harassment</option>
              <option value="explicit">Explicit or violent content</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFlagModalOpen(false)}
              className={secondaryBtn}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!flagReason) return toast.warn("Please select a reason");
                await handleFlagThought(flagTargetId!, flagReason);
                setFlagModalOpen(false);
                setFlagReason("");
              }}
              className={primaryBtn}
            >
              Submit
            </button>
          </div>
        </ModalShell>
      )}

      {/* Flag a reply */}
      {flagOpen && (
        <ModalShell title="Flag reply" onClose={() => setFlagOpen(false)}>
          <p className="text-sm text-muted mb-4">
            Why are you flagging this reply?
          </p>
          <select
            aria-label="Reason for flagging"
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
            className={`${fieldClass} mb-5`}
          >
            <option value="spam">Spam</option>
            <option value="harassment">Harassment / hate</option>
            <option value="explicit">Explicit content</option>
            <option value="other">Other</option>
          </select>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFlagOpen(false)}
              className={secondaryBtn}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!flagTargetReply) return;
                try {
                  await handleFlagReply(flagTargetReply, flagReason);
                  setFlagOpen(false);
                } catch (err) {
                  console.error("Flag modal error:", err);
                }
              }}
              className={primaryBtn}
            >
              Submit flag
            </button>
          </div>
        </ModalShell>
      )}

      {/* Confirm deletion */}
      {confirmOpen && (
        <ModalShell
          title="Confirm deletion"
          onClose={() => {
            setConfirmOpen(false);
            setConfirmAction(null);
          }}
        >
          <p className="text-sm text-muted mb-6">{confirmMessage}</p>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setConfirmAction(null);
              }}
              className={secondaryBtn}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                confirmAction?.();
                setConfirmOpen(false);
                setConfirmAction(null);
              }}
              className={dangerBtn}
            >
              Delete
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  );
};

export default Thoughts;
