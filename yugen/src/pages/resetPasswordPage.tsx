import React, { useState } from "react";
import supabase from "../lib/supabaseClient";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/toaster";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const toast = useToast();

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      return toast.warn("Password must be 8+ characters");
    }
    if (newPassword !== confirmPassword) {
      return toast.warn("Passwords must match");
    }

    setIsProcessing(true);
    try {
      await supabase.auth.updateUser({ password: newPassword });
      await supabase.auth.signOut();
      setIsDone(true);
    } catch (err) {
      toast.error("Failed to reset password");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="w-full max-w-md bg-surface border border-border rounded-xl shadow-sm p-8 text-center space-y-6">
          <img
            src="https://iqvsgbsnpqvbddmdixoz.supabase.co/storage/v1/object/public/assets/Kickflip!.gif"
            alt="Yugen Logo"
            className="w-36 h-36 mx-auto"
          />
          <h1 className="text-2xl font-semibold tracking-tight">
            Password Reset Successful!
          </h1>
          <p className="text-sm text-muted">
            You can now log in with your new password and start exploring Yūgen.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2.5 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <div className="w-full max-w-md bg-surface border border-border rounded-xl shadow-sm p-8 space-y-6">
        <img
          src="https://iqvsgbsnpqvbddmdixoz.supabase.co/storage/v1/object/public/assets/Kickflip!.gif"
          alt="Yugen Logo"
          className="w-36 h-36 mx-auto"
        />
        <h1 className="text-2xl font-semibold tracking-tight text-center">
          Reset Password
        </h1>

        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-border bg-background text-foreground placeholder:text-muted rounded-md text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-border bg-background text-foreground placeholder:text-muted rounded-md text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />

        <button
          onClick={handleResetPassword}
          disabled={isProcessing}
          className={`w-full px-6 py-2.5 rounded-md text-sm font-medium transition-colors ${FOCUS_RING} ${
            isProcessing
              ? "bg-surface-2 text-muted cursor-not-allowed"
              : "bg-brand text-brand-foreground hover:bg-brand/90"
          }`}
        >
          {isProcessing ? "Processing..." : "Reset Password"}
        </button>
        <button
          onClick={() => navigate("/")}
          className="w-full px-6 py-2.5 rounded-md border border-border bg-background text-foreground text-sm font-medium hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ResetPassword;
