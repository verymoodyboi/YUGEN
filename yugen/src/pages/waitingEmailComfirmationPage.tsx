import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import supabase from "../lib/supabaseClient";
import { useToast } from "../components/toaster";

function WaitingConfirmation() {
  const [searchParams] = useSearchParams();

  const emailFromQuery = searchParams.get("email");
  const [email, setEmail] = useState(emailFromQuery || "");
  const [sending, setSending] = useState(false);

  const toast = useToast();

  const handleResendEmail = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      toast.error("Please enter your email address");
      return;
    }

    if (sending) return;

    setSending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
      });

      if (error) throw error;

      toast.success("Verification email resent! Check your inbox.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to resend verification email.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center  p-6">
      <div className="flex flex-col items-center text-center gap-4 bg-surface text-foreground border border-border rounded-xl shadow-sm p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto hidden-scrollbar">
        <img
          src="https://assets.try-yugen.com/Kickflip!.gif"
          alt="Yugen Logo"
          className="h-36 w-auto mb-4"
        />

        <h1 className="text-2xl font-semibold tracking-tight">
          Check your inbox!
        </h1>

        <p className="text-base text-muted">
          We’ve sent you a confirmation email
        </p>

        {emailFromQuery && (
          <p className="text-lg font-medium text-foreground break-all">
            at {emailFromQuery}
          </p>
        )}

        <p className="text-sm text-muted mt-2">
          Click the link in the email to confirm your account.
        </p>

        <p className="text-sm text-muted mt-4">
          Didn’t receive it? Check your spam folder.
        </p>

        {/* Show input ONLY if email was not provided in the URL */}
        {!emailFromQuery && (
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-border bg-background text-foreground placeholder:text-muted rounded-md text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent mt-4"
          />
        )}

        <button
          onClick={handleResendEmail}
          disabled={sending}
          className={`mt-6 px-6 py-2.5 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background ${sending ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {sending ? "Sending..." : "Resend Confirmation Email"}
        </button>
      </div>
    </div>
  );
}

export default WaitingConfirmation;
