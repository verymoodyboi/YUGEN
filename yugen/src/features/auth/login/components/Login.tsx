import "../../../../App.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import supabase from "../../../../lib/supabaseClient.ts";
import GoogleIcon from "@mui/icons-material/Google";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import CheckIcon from "@mui/icons-material/Check";
import { useToast } from "../../../../components/toaster.tsx";
import { Transition } from "@headlessui/react";

// Shared look for the form controls (tokens come from App.css)
const inputClass =
  "w-full px-3.5 py-2.5 border border-border bg-background text-foreground placeholder:text-muted rounded-md text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent";
const primaryButtonClass =
  "w-full py-2.5 rounded-md font-medium text-brand-foreground bg-brand hover:bg-brand/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const linkClass =
  "text-brand underline underline-offset-2 hover:opacity-80 transition-opacity";

function LoginForm() {
  const frontEndOrigin = import.meta.env.FRONTEND_ORIGIN;
  const toast = useToast();
  const [openReset, setOpenReset] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleChangePasswordEmail = async () => {
    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return toast.warn("Valid email required");
    }
    setIsDone(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${frontEndOrigin}/reset-password`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    });

    if (error) {
      console.error("Supabase login error:", error);

      if (error.message.includes("Email not confirmed")) {
        return navigate(
          `/pending-email-confirmation?email=${encodeURIComponent(email)}`,
        );
      } else {
        return toast.warn("Invalid email or password!");
      }
    }

    if (data) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.email_confirmed_at) {
        return navigate(
          `/pending-email-confirmation?email=${encodeURIComponent(email)}`,
        );
      }
      navigate("/");
    }
  };

  const handleGoogleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}` },
    });
    if (error) {
      console.error("Google sign in error:", error);
      toast.error(error.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[90vh] text-center p-6 mt-6">
      <form
        onSubmit={handleSubmit}
        className="bg-surface text-foreground rounded-xl shadow-sm p-8 max-w-md w-full border border-border"
      >
        <img
          src="https://iqvsgbsnpqvbddmdixoz.supabase.co/storage/v1/object/public/assets/Kickflip!.gif"
          alt="Yugen Logo"
          className="h-36 w-auto mx-auto mb-6"
        />

        <p className="mb-6 text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link to="/SignUpPage" className={linkClass}>
            Signup
          </Link>{" "}
          or{" "}
          <button
            type="button"
            onClick={async () => {
              const error = await supabase.auth.signOut();
              navigate("/");
            }}
            className={`${linkClass} cursor-pointer`}
          >
            continue as a guest.
          </button>
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${inputClass} mb-4`}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${inputClass} mb-6`}
        />

        <button type="submit" className={`${primaryButtonClass} mb-3`}>
          Login
        </button>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 flex items-center justify-center gap-2 rounded-md font-medium text-foreground border border-border bg-background hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <GoogleIcon fontSize="small" />
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => setOpenReset(true)}
          className="mt-6 text-sm underline underline-offset-2 text-muted hover:text-foreground transition-colors"
        >
          Forgot password?
        </button>
        <p className="mt-4 text-xs text-muted">
          By signing up, you agree to our{" "}
          <a
            href="/yugen-privacy-policy.html"
            className="underline hover:text-foreground transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href="/yugen-terms.html"
            className="underline hover:text-foreground transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Service
          </a>
        </p>
      </form>

      {openReset && (
        <Transition
          show={openReset}
          enter="transition duration-200 ease-out"
          enterFrom="opacity-0 scale-95"
          enterTo="opacity-100 scale-100"
          leave="transition duration-150 ease-in"
          leaveFrom="opacity-100 scale-100"
          leaveTo="opacity-0 scale-95"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setOpenReset(false);
              setIsDone(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="relative flex flex-col gap-4 w-full max-w-md p-6 rounded-xl border border-border bg-background text-foreground shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {isDone ? (
                <>
                  <CheckIcon
                    className="text-brand mx-auto"
                    sx={{ fontSize: 48 }}
                  />
                  <h2 className="text-lg font-semibold tracking-tight text-center">
                    You will be sent an email to reset your password!
                  </h2>
                </>
              ) : (
                <>
                  <VpnKeyIcon
                    className="text-brand mx-auto"
                    sx={{ fontSize: 48 }}
                  />

                  <h2 className="text-lg font-semibold tracking-tight text-center">
                    Please confirm your email to reset your password
                  </h2>

                  <input
                    type="email"
                    placeholder="Email"
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />

                  <button
                    onClick={handleChangePasswordEmail}
                    className={primaryButtonClass}
                  >
                    Finish
                  </button>
                </>
              )}
            </div>
          </div>
        </Transition>
      )}
    </div>
  );
}

export default LoginForm;
