// src/pages/PokesPage.tsx
import React, { useEffect, useState } from "react";
import { usePokes } from "../features/pokes/usePokes";
import { useAuth } from "../contexts/AuthContext";
import Loading from "../components/loading_kickflip";
import tempPFP from "../YugenAssits/Avatar_Placeholder.png";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Eye,
  Send,
  Sparkles,
  XCircle,
  Users,
  GraduationCap,
  Inbox,
  Mail,
  Handshake,
} from "lucide-react";

// Underline tabs (tokens come from App.css)
const tabClass = (active: boolean) =>
  `-mb-px border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
    active
      ? "border-brand text-foreground"
      : "border-transparent text-muted hover:text-foreground"
  }`;

const PokesPage: React.FC = () => {
  const { getAccessToken } = useAuth();
  const navigate = useNavigate();
  const {
    sent,
    received,
    loading,
    processing,
    loadPokes,
    handleAcceptPoke,
    handleDeletePoke,
    handleRejectPoke,
  } = usePokes(getAccessToken);

  const [activeTab, setActiveTab] = useState<
    "all" | "sent" | "received" | "accepted"
  >("all");

  useEffect(() => {
    loadPokes().catch(console.error);
  }, [loadPokes]);

  const filteredPokes = () => {
    switch (activeTab) {
      case "sent":
        return sent.map((p) => ({ ...p, type: "sent" as const }));
      case "received":
        return received.map((p) => ({ ...p, type: "received" as const }));
      case "accepted":
        return [
          ...sent
            .filter((p) => p.accepted)
            .map((p) => ({ ...p, type: "sent" as const })),
          ...received
            .filter((p) => p.accepted)
            .map((p) => ({ ...p, type: "received" as const })),
        ];
      default:
        return [
          ...sent.map((p) => ({ ...p, type: "sent" as const })),
          ...received.map((p) => ({ ...p, type: "received" as const })),
        ];
    }
  };
  const pokesToShow = filteredPokes();
  const getPokeState = (poke: any, type: "sent" | "received") => {
    if (poke.accepted) {
      return {
        label: "Matched",
        icon: CheckCircle,
        card: "bg-brand-soft border-brand/40",
        badge: "bg-brand text-brand-foreground",
      };
    }

    if (poke.is_rejected) {
      return {
        label: "Declined",
        icon: XCircle,
        card: "bg-red-50 border-red-200 dark:bg-red-500/10 dark:border-red-500/30",
        badge: "bg-red-600 text-white",
      };
    }

    if (type === "sent") {
      return {
        label: "Sent",
        icon: Send,
        card: "bg-surface border-border",
        badge: "bg-surface-2 text-foreground",
      };
    }

    if (!poke.seen) {
      return {
        label: "New",
        icon: Sparkles,
        card: "bg-amber-50 border-amber-300 dark:bg-amber-400/10 dark:border-amber-400/30",
        badge: "bg-amber-400 text-amber-950",
      };
    }

    return {
      label: "",
      icon: Eye,
      card: "bg-surface border-border",
      badge: "",
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-foreground">
        <Loading />
      </div>
    );
  }
  const EmptyState = ({ tab }: { tab: string }) => {
    let Icon = Inbox;
    let title = "Nothing here yet";
    let subtitle = "Start by poking someone.";

    if (tab === "sent") {
      Icon = Send;
      title = "No pokes sent";
      subtitle = "Find someone interesting and send a poke.";
    }

    if (tab === "received") {
      Icon = Mail;
      title = "No pokes received";
      subtitle = "When someone pokes you, it’ll show up here.";
    }

    if (tab === "accepted") {
      Icon = Handshake;
      title = "No matches yet";
      subtitle = "Accept a poke to start collaborating.";
    }

    return (
      <div className="flex flex-col items-center justify-center py-24 text-center text-muted">
        <Icon size={48} className="mb-4 opacity-60" />

        <div className="text-lg font-semibold text-foreground mb-1">
          {title}
        </div>

        <div className="text-sm">{subtitle}</div>
      </div>
    );
  };
  return (
    <div className="min-h-screen p-4 text-foreground">
      <h1 className="text-2xl font-semibold tracking-tight mb-4">Pokes</h1>

      {/* Tabs */}
      <div role="tablist" className="flex gap-6 mb-4 border-b border-border">
        {(["all", "sent", "received", "accepted"] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setActiveTab(tab)}
            role="tab"
            aria-selected={activeTab === tab}
            className={tabClass(activeTab === tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        {pokesToShow.length == 0 ? (
          <EmptyState tab={activeTab} />
        ) : (
          pokesToShow.map((poke: any) => {
            const type = poke.type;
            const user = type === "sent" ? poke.receiver : poke.sender;

            const sameRegion =
              poke.sender?.region &&
              poke.receiver?.region &&
              poke.sender.region === poke.receiver.region;

            const sameUniversity =
              poke.sender?.university &&
              poke.receiver?.university &&
              poke.sender.university === poke.receiver.university;

            const isMatched = sameRegion || sameUniversity;

            const state = getPokeState(poke, type);
            const Icon = state?.icon;

            return (
              <div
                key={poke.id}
                className={`p-4 border rounded-lg transition-colors duration-200 ${state?.card} ${isMatched ? "ring-1 ring-brand" : ""}`}
              >
                {/* Header */}
                <div
                  className="flex items-center gap-3 mb-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(
                      `/@?username=${encodeURIComponent(user?.username)}`,
                    );
                  }}
                >
                  <img
                    src={
                      user?.pfp_path
                        ? `https://pfps.try-yugen.com/${user.pfp_path}?t=${Date.now()}`
                        : tempPFP
                    }
                    alt={user?.username || "user"}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== tempPFP) img.src = tempPFP;
                    }}
                    className="w-10 h-10 rounded-full border border-border object-cover"
                  />

                  <span className="font-medium">@{user?.username}</span>

                  <span className="ml-auto text-sm text-muted">
                    {new Date(poke.created_at).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {/* Status Row */}
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4" />

                  {state?.label && (
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full font-medium ${state.badge}`}
                    >
                      {state.label}
                    </span>
                  )}

                  <span className="text-xs text-muted">
                    {type === "sent"
                      ? `You poked @${user?.username}`
                      : `@${user?.username} poked you`}
                  </span>
                </div>

                {/* Collaboration Message */}
                {isMatched && (
                  <div className="text-sm text-foreground/80 mb-2 flex items-start gap-2">
                    {sameUniversity ? (
                      <>
                        <GraduationCap size={16} className="mt-[2px]" />
                        <span>
                          You and <b>@{user?.username}</b> go to{" "}
                          <b>{user?.university}</b>. Reach out and create
                          something together.
                        </span>
                      </>
                    ) : (
                      <>
                        <Users size={16} className="mt-[2px]" />
                        <span>
                          You and <b>@{user?.username}</b> are both from{" "}
                          <b>{user?.region}</b>. Contact and collaborate with a
                          local fellow artist!
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-2">
                  {type === "received" &&
                    !poke.accepted &&
                    !poke.is_rejected && (
                      <>
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => handleAcceptPoke(poke.id)}
                          className="px-3 py-1 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          Accept
                        </button>

                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => handleRejectPoke(poke.id)}
                          className="px-3 py-1 rounded-md border border-red-300 text-red-600 text-sm font-medium hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          Reject
                        </button>
                      </>
                    )}

                  {type === "sent" && !poke.accepted && !poke.is_rejected && (
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDeletePoke(poke.id)}
                      className="px-3 py-1 rounded-md border border-red-300 text-red-600 text-sm font-medium hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default PokesPage;
