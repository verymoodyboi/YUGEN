import React, { createContext, useContext, useState, useCallback } from "react";
import { FiCheckCircle, FiXCircle, FiAlertTriangle } from "react-icons/fi";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "warn";
  exiting?: boolean;
}

const ToastContext = createContext<any>(null);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast["type"]) => {
    const id = Date.now();

    setToasts((prev) => [...prev, { id, message, type, exiting: false }]);

    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
      );
    }, 2800);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toastAPI = {
    success: (msg: string) => addToast(msg, "success"),
    error: (msg: string) => addToast(msg, "error"),
    warn: (msg: string) => addToast(msg, "warn"),
  };

  return (
    <ToastContext.Provider value={toastAPI}>
      {children}

      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 space-y-3 z-[10001]">
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            message={t.message}
            type={t.type}
            exiting={t.exiting}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

const ToastItem = ({
  message,
  type,
  exiting,
}: {
  message: string;
  type: "success" | "error" | "warn";
  exiting?: boolean;
}) => {
  const icon =
    type === "success" ? (
      <FiCheckCircle className="inline-block mr-2 text-brand" />
    ) : type === "error" ? (
      <FiXCircle className="inline-block mr-2 text-red-600 dark:text-red-400" />
    ) : (
      <FiAlertTriangle className="inline-block mr-2 text-amber-600 dark:text-amber-400" />
    );

  return (
    <div
      className={`
    flex items-center px-4 py-2 rounded-lg border border-border
    bg-surface text-foreground text-sm font-medium shadow-lg

    ${
      exiting
        ? "opacity-0 -translate-y-2 scale-95 transition-all duration-300 ease-in"
        : "animate-[toast-enter_0.25s_ease-out]"
    }
  `}
    >
      {icon}
      <span>{message}</span>
    </div>
  );
};
