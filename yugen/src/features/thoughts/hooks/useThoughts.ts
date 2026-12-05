import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { useToast } from "../../../components/toaster";
import { api } from "../../../lib/api";
import * as svc from "../services";

// Read a { key: true } map from localStorage without ever throwing.
const readStored = (key: string): Record<string, boolean> => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    localStorage.removeItem(key);
    return {};
  }
};

// The server may send voted ids as an object keyed by id, or as an array of
// ids / rows. Handle both so we never mistake array indexes for ids.
const voteIds = (votes: unknown): string[] => {
  if (Array.isArray(votes)) {
    return votes
      .map((v: any) =>
        v && typeof v === "object"
          ? (v.thought_id ?? v.thoughtId ?? v.reply_id ?? v.replyId ?? v.id)
          : v,
      )
      .filter((v) => v !== null && v !== undefined)
      .map(String);
  }
  if (votes && typeof votes === "object") return Object.keys(votes);
  return [];
};

// Add whatever the server reports as voted, then read our own votes straight
// from the vote rows the payload carries.
//
// GET /thoughts/:filmId has no auth middleware on the server, so req.user is
// undefined there and the upvotes/downvotes/upvoteReplies/downvoteReplies maps
// always come back empty. The thought_votes / reply_votes rows are still
// included for every thought, so we find our own row by user id instead.
const mergeVotes = (
  prev: Record<string, boolean>,
  data: any,
  userId?: string,
) => {
  const next = { ...prev };
  const add = (votes: unknown, prefix: string) => {
    for (const id of voteIds(votes)) next[`${prefix}-${id}`] = true;
  };
  add(data.upvotes, "thought-up");
  add(data.downvotes, "thought-down");
  add(data.upvoteReplies, "reply-up");
  add(data.downvoteReplies, "reply-down");

  if (userId) {
    const mine = (rows: any) =>
      Array.isArray(rows)
        ? rows.find((v: any) => String(v?.user_id) === String(userId))
        : undefined;

    // Where the DB has our row, it wins over whatever was cached.
    const mark = (row: any, base: string, id: unknown) => {
      if (row?.vote_type === "up") {
        next[`${base}-up-${id}`] = true;
        next[`${base}-down-${id}`] = false;
      } else if (row?.vote_type === "down") {
        next[`${base}-down-${id}`] = true;
        next[`${base}-up-${id}`] = false;
      }
    };

    for (const t of data.thoughts ?? []) {
      mark(mine(t.thought_votes), "thought", t.id);
      for (const r of t.replies ?? []) {
        mark(mine(r.reply_votes), "reply", r.id);
      }
    }
  }

  return next;
};

export const useThoughts = (filmId: number, refreshKey?: number) => {
    const toast = useToast();

  const { getAccessToken, userInfo } = useAuth();
  const userId = userInfo?.auth_id;
  const [thoughts, setThoughts] = useState<any[]>([]);
  // Start from what is cached so highlights are there on the very first render.
  // (Loading in an effect raced the save effect below: the save wrote `{}` over
  // the stored votes, and under React StrictMode the second effect pass then
  // read that `{}` back, so highlights vanished on every reload.)
  const [activeIcon, setActiveIcon] = useState<{ [key: string]: boolean }>(() =>
    readStored("thoughtVotes"),
  );
  const [flaggedItems, setFlaggedItems] = useState<{ [key: string]: boolean }>(
    () => readStored("thoughtFlags"),
  );

  useEffect(() => {
    localStorage.setItem("thoughtVotes", JSON.stringify(activeIcon));
  }, [activeIcon]);

  useEffect(() => {
    localStorage.setItem("thoughtFlags", JSON.stringify(flaggedItems));
  }, [flaggedItems]);

  // --- Fetch thoughts ---
  const fetchThoughts = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const data = await svc.getThoughts(filmId, token);

      let fetchedThoughts = data.thoughts || [];

      // ✅ Hide flagged thoughts for this user
      const hiddenIds = Object.keys(flaggedItems)
        .filter((key) => key.startsWith("thought-") && flaggedItems[key])
        .map((key) => parseInt(key.replace("thought-", ""), 10));

      if (hiddenIds.length > 0) {
        fetchedThoughts = fetchedThoughts.filter(
          (t: any) => !hiddenIds.includes(t.id)
        );
      }

      setThoughts(fetchedThoughts);

      // ✅ Highlights: cached ones + what the server / vote rows say we voted on
      setActiveIcon((prev) => mergeVotes(prev, data, userId));
    } catch (error) {
      console.error("Error fetching thoughts:", error);
      toast.error("Failed to load thoughts");
    }
    // userId: refetch once auth resolves after a reload
  }, [filmId, getAccessToken, flaggedItems, userId]);

  useEffect(() => {
    fetchThoughts();
  }, [fetchThoughts, refreshKey]);

 const handleAdd = async (rating: number | null, comment: string | null): Promise<boolean> => {
  if (!rating || rating <= 0) {
    toast.warn("Please add a rating before submitting your thought");
    return false;
  }

 if (!comment || comment == "") {
    toast.warn("Please add a comment before submitting your thought");
    return false;
  }


  try {
    const token = await getAccessToken();
    await api.post(
      "/thoughts/add",
      { film_uuid: filmId, rating, comment },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    toast.success("Thought shared successfully!");
    await fetchThoughts();
    return true;
  } catch {
    toast.error("Failed to share thought");
    return false;
  }
};


  const handleVote = async (
    type: "upvote" | "downvote",
    payload: any,
    key: string
  ) => {
    try {
      const token = await getAccessToken();
      await api.post(`/thoughts/${type}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setActiveIcon((prev) => {
        const newState = { ...prev };
        const isUp = key.includes("-up-");
        const isDown = key.includes("-down-");

        if (isUp) {
          const thoughtKeyUp = key;
          const thoughtKeyDown = key.replace("-up-", "-down-");
          const wasActive = !!prev[thoughtKeyUp];
          newState[thoughtKeyUp] = !wasActive;
          if (!wasActive) newState[thoughtKeyDown] = false;
        } else if (isDown) {
          const thoughtKeyDown = key;
          const thoughtKeyUp = key.replace("-down-", "-up-");
          const wasActive = !!prev[thoughtKeyDown];
          newState[thoughtKeyDown] = !wasActive;
          if (!wasActive) newState[thoughtKeyUp] = false;
        }

        localStorage.setItem("thoughtVotes", JSON.stringify(newState));
        return newState;
      });

      await fetchThoughts();
    } catch (err) {
      console.error("Vote failed", err);
      toast.error("Vote failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const token = await getAccessToken();
      await api.post(
        "/thoughts/delete",
        { id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Thought deleted");
      await fetchThoughts();
    } catch {
      toast.error("Delete failed");
    }
  };

  // --- Flag a thought ---
  const handleFlagThought = async (thoughtId: number, reason: string) => {
    try {
      const token = await getAccessToken();
      await svc.flagThought(thoughtId.toString(), reason, token);

      // ✅ Mark as flagged locally and hide immediately
      setFlaggedItems((prev) => {
        const next = { ...prev, [`thought-${thoughtId}`]: true };
        localStorage.setItem("thoughtFlags", JSON.stringify(next));
        return next;
      });

      setThoughts((prev) => prev.filter((t) => t.id !== thoughtId));
      toast.success("Flag submitted and hidden!");
    } catch (err: any) {
      console.error("Flag failed:", err);
      if (err?.response?.data?.error === "Already flagged")
        toast.warn("You already flagged this comment");
      else toast.error("Failed to flag comment");
    }
  };

  const refresh = async () => {
    await fetchThoughts();
  };

  return {
    thoughts,
    userInfo,
    activeIcon,
    handleAdd,
    handleVote,
    handleDelete,
    fetchThoughts,
    refresh,
    setActiveIcon,
    flaggedItems,
    handleFlagThought,
    setFlaggedItems,
  };
};