import React from "react";
import { Link } from "react-router-dom";
import "react-image-crop/dist/ReactCrop.css";
import { useSignup } from "../hooks/useSignUp";

// Shared look for the form controls (tokens come from App.css)
const inputClass =
  "w-full rounded-md border border-border bg-background text-foreground placeholder:text-muted px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent";

// const steps = ["Credentials"];

const SignUpForm: React.FC = () => {
  const signup = useSignup();

  const {
    steps,
    activeStep,
    handleNext,
    handleBack,

    email,
    password,
    confirmPassword,

    setPassword,
    setConfirmPassword,

    isRegistering,
    handleSubmit,
    handleEmailChange,
  } = signup;

  const StepPill: React.FC<{
    i: number;
    label: string;
    active: boolean;
    completed: boolean;
  }> = ({ i, label, active, completed }) => (
    <div className="flex items-center gap-3">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
           ${active ? "bg-brand text-brand-foreground" : ""}
           ${completed && !active ? "bg-brand-soft text-brand" : ""}
           ${!active && !completed ? "bg-background text-muted border border-border" : ""}`}
      >
        {i + 1}
      </div>
      <div
        className={`text-sm ${active ? "text-foreground font-medium" : "text-muted"}`}
      >
        {label}
      </div>
    </div>
  );
  return (
    <div className="min-h-screen flex items-center justify-center text-foreground p-6">
      <div
        className="
    w-full max-h-[65vh] max-w-3xl bg-surface border border-border
    rounded-xl shadow-sm p-6 h-[600px] overflow-y-auto hidden-scrollbar
    max-w-[80vw]
  "
      >
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Create your account
          </h1>

          <p className="mt-2 text-xs text-muted">
            By signing up you agree to{" "}
            <Link
              to="/terms"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              our terms and conditions
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between mb-6">
          {steps.map((s, i) => (
            <StepPill
              key={s}
              i={i}
              label={s}
              active={i === activeStep}
              completed={i < activeStep}
            />
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-6"
        >
          {activeStep === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium">Email</label>
                <input
                  value={email}
                  onChange={handleEmailChange}
                  className={inputClass}
                  placeholder="name@example.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                    placeholder="At least 8 characters"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Repeat password"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div>
              {activeStep > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-4 py-2 text-sm font-medium border border-border rounded-md hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Back
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {activeStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 text-sm font-medium bg-brand text-brand-foreground rounded-md hover:bg-brand/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isRegistering}
                  className={`px-5 py-2 text-sm font-medium rounded-md transition-colors ${
                    isRegistering
                      ? "bg-surface-2 text-muted cursor-not-allowed"
                      : "bg-brand text-brand-foreground hover:bg-brand/90"
                  }`}
                >
                  {isRegistering ? "Creating..." : "Create Account"}
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-brand underline underline-offset-2 hover:opacity-80"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUpForm;
