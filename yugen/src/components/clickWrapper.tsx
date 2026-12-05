import React, { ReactElement, MouseEvent, useState } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

type ClickableElement = ReactElement<{
  onClick?: (event: MouseEvent<any>) => void;
}>;

interface AuthActionGuardProps {
  children: ClickableElement;
}

const AuthActionGuard: React.FC<AuthActionGuardProps> = ({ children }) => {
  const { status } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const handleClick = (event: MouseEvent<any>) => {
    if (status === "signupGoogle") {
      event.preventDefault();
      event.stopPropagation();
      navigate("/googleSignUp");
      return;
    }

    if (status !== "authenticated") {
      event.preventDefault();
      event.stopPropagation();
      setShowModal(true);
      return;
    }

    children.props.onClick?.(event);
  };

  const handleLogin = () => {
    setShowModal(false);
    navigate("/login");
  };

  const handleBack = () => {
    setShowModal(false);
  };

  return (
    <>
      {React.cloneElement(children, { onClick: handleClick })}

      {showModal &&
        ReactDOM.createPortal(
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              className="relative flex flex-col gap-4 p-6 rounded-xl border border-border bg-background text-foreground shadow-xl animate-modal-in w-full max-w-md mx-4"
            >
              <button
                type="button"
                aria-label="Close"
                onClick={handleBack}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground text-2xl leading-none rounded-full hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                ×
              </button>

              <h2 className="text-lg font-semibold tracking-tight text-center">
                Oops, looks like you’re logged out!
              </h2>
              <p className="text-sm text-muted text-center">
                Please log in to continue.
              </p>

              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={handleBack}
                  className="px-4 py-2 rounded-md border border-border bg-background text-foreground text-sm font-medium hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Back
                </button>
                <button
                  onClick={handleLogin}
                  className="px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Login
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default AuthActionGuard;
