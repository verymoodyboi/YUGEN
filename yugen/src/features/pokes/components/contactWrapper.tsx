import React, { ReactElement, MouseEvent, useState, useEffect } from "react";
import ReactDOM from "react-dom";
import { Mail, Phone } from "lucide-react";
import { api } from "../../../lib/api";
import { useToast } from "../../../components/toaster";

type ClickableElement = ReactElement<{
  onClick?: (event: MouseEvent<any>) => void;
}>;

interface ContactInfoGuardProps {
  children: ClickableElement;
}

interface CountryCode {
  name: string;
  dial_code: string;
  code: string;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[0-9]{6,15}$/;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldBase =
  "p-2 rounded-lg border bg-background text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const fieldOk = "border-border focus-visible:ring-brand";
const fieldErr = "border-red-500 focus-visible:ring-red-500";

const ContactInfoGuard: React.FC<ContactInfoGuardProps> = ({ children }) => {
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+965");

  const [countries, setCountries] = useState<CountryCode[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);

  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Load country codes
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const res = await fetch(
          "https://assets.try-yugen.com/CountryCodes.json",
        );
        const data = await res.json();
        setCountries(data);
      } catch {
        toast.error("Failed to load country codes");
      } finally {
        setLoadingCountries(false);
      }
    };

    loadCountries();
  }, [toast]);

  // Close with Escape
  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowModal(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showModal]);

  const checkContactInfo = async () => {
    const res = await api.get("/profile/contact");
    return res.data;
  };

  const saveContactInfo = async () => {
    await api.post("/profile/contact", {
      contactEmail: email || null,
      contactNumber: phone ? `(${countryCode}) ${phone}` : null,
    });
  };

  const validate = () => {
    let valid = true;

    setEmailError("");
    setPhoneError("");

    if (!email && !phone) {
      toast.warn("Add at least email or WhatsApp");
      return false;
    }

    if (email && !emailRegex.test(email)) {
      setEmailError("Invalid email format");
      valid = false;
    }

    if (phone && !phoneRegex.test(phone)) {
      setPhoneError("Phone must be 6–15 digits");
      valid = false;
    }

    return valid;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);

    try {
      await saveContactInfo();
      toast.success("Contact info saved successfully");
      setShowModal(false);
    } catch {
      toast.error("Failed to save contact info");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {React.cloneElement(children, {
        onClick: async (event: MouseEvent<any>) => {
          if (checking) return;

          setChecking(true);

          try {
            const data = await checkContactInfo();

            const hasEmail = !!data.contact_email;
            const hasPhone = !!data.contact_number;

            if (!hasEmail && !hasPhone) {
              event.preventDefault();
              event.stopPropagation();
              setShowModal(true);
              return;
            }

            children.props.onClick?.(event);
          } catch {
            toast.error("Unable to verify contact info");
          } finally {
            setChecking(false);
          }
        },
      })}

      {showModal &&
        ReactDOM.createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-info-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation();
              setShowModal(false);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md bg-background text-foreground sm:border border-border rounded-none sm:rounded-xl sm:shadow-2xl"
            >
              {/* Close */}
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close"
                className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground text-2xl leading-none rounded-full hover:bg-surface-2 transition-colors ${focusRing}`}
              >
                ×
              </button>

              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                <div className="text-center">
                  <h2
                    id="contact-info-title"
                    className="text-xl font-semibold tracking-tight mb-1"
                  >
                    Add contact info
                  </h2>
                  <p className="text-muted text-sm">
                    Add contact details so collaborators can reach you.
                  </p>
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-sm font-medium flex items-center gap-2"
                  >
                    <Mail size={16} className="text-muted" />
                    Email
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    aria-invalid={!!emailError}
                    className={`w-full ${fieldBase} ${emailError ? fieldErr : fieldOk}`}
                  />

                  {emailError && (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      {emailError}
                    </span>
                  )}
                </div>

                {/* WhatsApp */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-phone"
                    className="text-sm font-medium flex items-center gap-2"
                  >
                    <Phone size={16} className="text-muted" />
                    WhatsApp
                  </label>

                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      disabled={loadingCountries}
                      className={`max-w-[120px] ${fieldBase} ${fieldOk} disabled:opacity-50`}
                    >
                      {countries.map((c) => (
                        <option key={c.code} value={c.dial_code}>
                          {c.dial_code}
                        </option>
                      ))}
                    </select>

                    <input
                      id="contact-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="51579287"
                      aria-invalid={!!phoneError}
                      className={`flex-1 min-w-0 ${fieldBase} ${phoneError ? fieldErr : fieldOk}`}
                    />
                  </div>

                  {phoneError && (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      {phoneError}
                    </span>
                  )}

                  <div className="text-xs text-muted">
                    Format: ({countryCode}) {phone || "XXXXXXXX"}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 border-t border-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className={`px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-surface-2 transition-colors ${focusRing}`}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className={`px-4 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition ${focusRing}`}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default ContactInfoGuard;
