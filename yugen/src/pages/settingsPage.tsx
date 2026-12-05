// src/pages/SettingsPage.tsx
import { useState } from "react";
import supabase from "../lib/supabaseClient";
import "react-toastify/dist/ReactToastify.css";
import EditProfile from "../features/profile/components/editProfile";
import { useSearchParams } from "react-router-dom";
import LockIcon from "@mui/icons-material/Lock";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import { useToast } from "../components/toaster";
import { useDeleteAccount } from "../features/auth/delete/useDeleteAccount";
const SettingsPage: React.FC = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get("to");
  const initialTab =
    paramTab === "password" || paramTab === "profile" ? paramTab : "profile";

  const [selectedTab, setSelectedTab] = useState(initialTab);
  const { handleDeleteAccount, isDeleting } = useDeleteAccount();
  const tabGroups = [
    {
      groupLabel: "Account",
      tabs: [{ key: "profile", label: "Edit profile", icon: <EditIcon /> }],
    },
    {
      groupLabel: "Security",
      tabs: [
        { key: "password", label: "Change Password", icon: <LockIcon /> },
        { key: "delete", label: "Delete Account", icon: <DeleteIcon /> },
      ],
    },
  ];

  // Password reset
  const [isDone, setIsDone] = useState(false);
  const [email, setEmail] = useState("");
  const [openDelete, setopenDelete] = useState(false);

  const handleChangePasswordEmail = async () => {
    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email))
      return toast.warn("Valid email required");

    setIsDone(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/reset-password",
    });
    toast.info("Reset password email sent");
  };

  const renderContent = () => {
    switch (selectedTab) {
      case "password":
        return (
          <div className="flex flex-col items-center gap-4 p-6 text-center">
            {isDone ? (
              <>
                <CheckIcon className="text-brand" style={{ fontSize: 48 }} />
                <p className="text-lg font-medium text-foreground">
                  You’ll receive an email to reset your password.
                </p>
                <button
                  className="px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={() => {
                    setIsDone(false);
                    setEmail("");
                  }}
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <VpnKeyIcon className="text-brand" style={{ fontSize: 48 }} />
                <p className="text-base text-foreground">
                  Confirm your email to reset your password.
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3.5 py-2.5 border border-border bg-background text-foreground placeholder:text-muted rounded-md text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                />
                <button
                  className="px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={handleChangePasswordEmail}
                >
                  Finish
                </button>
              </>
            )}
          </div>
        );

      case "profile":
        return <EditProfile />;

      case "delete":
        return (
          <div className="flex flex-col items-center justify-center gap-6 p-6">
            <div className="flex flex-col items-center justify-center gap-2 p-6">
              <h2 className="text-2xl font-semibold tracking-tight text-red-600 dark:text-red-400">
                Delete Account
              </h2>
              <div className="text-sm text-muted">
                Note that this action is irreversible
              </div>
            </div>
            <button
              onClick={() => {
                setopenDelete(true);
              }}
              className="px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Delete account
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <div className="h-full flex flex-col text-foreground">
        <h2 className="text-2xl font-semibold tracking-tight mb-6">Settings</h2>

        <div className="flex flex-1 gap-6 overflow-hidden">
          <div className="w-[200px] flex-shrink-0 border-r border-border pr-2">
            {tabGroups.map((group, idx) => (
              <div key={group.groupLabel} className="mb-3">
                <p className="text-xs font-medium text-muted mb-1 px-3">
                  {group.groupLabel}
                </p>
                {group.tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setSelectedTab(tab.key)}
                    className={`flex items-center gap-2 w-full px-3 py-2 rounded-md mb-1 text-sm font-medium transition-colors ${
                      selectedTab === tab.key
                        ? "bg-brand-soft text-brand"
                        : "text-foreground hover:bg-surface-2"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
                {idx < tabGroups.length - 1 && (
                  <hr className="my-2 border-border" />
                )}
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">{renderContent()}</div>
        </div>
      </div>
      {openDelete && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center "
          onClick={(e) => {
            if (e.target === e.currentTarget) setopenDelete(false);
          }}
        >
          <div
            className="flex flex-col gap-4 p-6 rounded-xl border border-border bg-background text-foreground shadow-xl animate-modal-in items-center mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-red-600 dark:text-red-400">
              WARNING!
            </h2>
            <div className="text-sm text-muted">
              DELETED ACCOUNTS ARE NOT RECOVERABLE.
            </div>
            <button
              onClick={handleDeleteAccount}
              disabled={isDeleting}
              className="w-full py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete Account"}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SettingsPage;
