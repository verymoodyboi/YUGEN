import React, { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import "react-toastify/dist/ReactToastify.css";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import YouTubeIcon from "@mui/icons-material/YouTube";
import DeleteIcon from "@mui/icons-material/Delete";

import { useEditProfile } from "../hooks/useEditProfile";
import { ImageCropper } from "../../../util/image-cropping/components/image-cropper";
import { Crop } from "react-image-crop";
import { useToast } from "../../../components/toaster";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";

interface Props {
  onSubmitSuccess?: () => void;
  onCancel?: () => void;
}
interface CountryCode {
  name: string;
  dial_code: string;
  code: string;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldBase = `w-full rounded-lg border bg-background text-foreground placeholder:text-muted px-3 py-2 text-sm ${focusRing}`;
const fieldOk = "border-border";
const fieldErr = "border-red-500 focus-visible:ring-red-500";
const labelClass = "block mb-1.5 text-sm font-medium";

const EditProfile: React.FC<Props> = ({ onSubmitSuccess, onCancel }) => {
  const toast = useToast();
  const { userInfo: user } = useAuth();
  const { handleSubmit, loading } = useEditProfile(onSubmitSuccess);

  const [fname, setfname] = useState("");
  const [lname, setlname] = useState("");
  const [username, setusername] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");

  const [countryCode, setCountryCode] = useState("+965");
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
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [universities, setUniversities] = useState<any[]>([]);
  const [selectedUniversity, setSelectedUniversity] = useState("");

  useEffect(() => {
    // Load universities JSON
    fetch("/world_universities_and_domains.json")
      .then((res) => res.json())
      .then((data) => setUniversities(data))
      .catch((err) => console.error("Failed to load universities:", err));
  }, []);

  const [countries, setCountries] = useState<CountryCode[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[0-9]{6,15}$/;

  const [bio, setbio] = useState("");
  const [gender, setGender] = useState("");
  const [region, setregion] = useState("");

  const [links, setLinks] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState("");
  const [insta, setInsta] = useState("");
  const [YT, setYT] = useState("");
  const [linkedin, setLinkedin] = useState("");

  const [rawPreview, setRawPreview] = useState<string | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // One object URL per cropped file, released when it changes or unmounts
  const croppedUrl = useMemo(
    () => (croppedFile ? URL.createObjectURL(croppedFile) : null),
    [croppedFile],
  );
  useEffect(() => {
    return () => {
      if (croppedUrl) URL.revokeObjectURL(croppedUrl);
    };
  }, [croppedUrl]);

  useEffect(() => {
    if (!user) return;
    setfname(user.f_name || "");
    setlname(user.l_name || "");

    setusername(user.username || "");
    setbio(user.bio || "");
    setGender(user.gender || "");
    setregion(user.region || "");
    const userLinks: string[] = [];
    if (user.instagram) userLinks.push(user.instagram);
    if (user.youtube) userLinks.push(user.youtube);
    if (user.linkedin) userLinks.push(user.linkedin);
    setLinks(userLinks);
    setInsta(user.instagram || "");
    setYT(user.youtube || "");
    setLinkedin(user.linkedin || "");
    setContactEmail(user.contact_email || "");
    setSelectedUniversity(user.university || "");
    if (user.contact_number) {
      const match = user.contact_number.match(/\((\+\d+)\)\s*(\d+)/);

      if (match) {
        setCountryCode(match[1]);
        setContactNumber(match[2]);
      } else {
        setContactNumber(user.contact_number);
      }
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!(file instanceof File)) return;
    setRawPreview(URL.createObjectURL(file));
  };

  const createCroppedFile = (
    image: HTMLImageElement,
    crop: Crop,
  ): Promise<File> => {
    return new Promise((resolve, reject) => {
      if (!crop.width || !crop.height) return reject("Invalid crop");

      const canvas = document.createElement("canvas");
      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;
      canvas.width = crop.width;
      canvas.height = crop.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("No context");

      ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height,
      );

      canvas.toBlob((blob) => {
        if (!blob) return reject("Crop failed");
        const file = new File([blob], "cropped.jpeg", { type: "image/jpeg" });
        resolve(file);
      }, "image/jpeg");
    });
  };

  const confirmCrop = async (img: HTMLImageElement, crop: Crop) => {
    try {
      const cropped = await createCroppedFile(img, crop);
      setCroppedFile(cropped);
      setRawPreview(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to crop image");
    }
  };

  const getPlatform = (url: string) => {
    if (url.includes("instagram.com")) return "instagram";
    if (url.includes("youtube.com")) return "youtube";
    if (url.includes("linkedin.com")) return "linkedin";
    return "other";
  };

  const handleAddLink = () => {
    const trimmed = linkInput.trim();
    if (!trimmed) return;

    const platform = getPlatform(trimmed);
    if (!["instagram", "youtube", "linkedin"].includes(platform)) {
      toast.error("Only Instagram, YouTube, or LinkedIn links allowed.");
      return;
    }

    const filtered = links.filter((l) => getPlatform(l) !== platform);
    setLinks([...filtered, trimmed]);

    if (platform === "instagram") setInsta(trimmed);
    if (platform === "youtube") setYT(trimmed);
    if (platform === "linkedin") setLinkedin(trimmed);

    setLinkInput("");
  };

  const handleRemoveLink = (index: number) => {
    const removed = links[index];
    const platform = getPlatform(removed);
    if (platform === "instagram") setInsta("");
    if (platform === "youtube") setYT("");
    if (platform === "linkedin") setLinkedin("");
    setLinks(links.filter((_, i) => i !== index));
  };

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("Region", region);
    formData.append("Gender", gender);
    formData.append("FName", fname);
    formData.append("LName", lname);
    formData.append("UserName", username.toLowerCase());
    formData.append("Bio", bio);
    formData.append("contactEmail", contactEmail);
    formData.append(
      "contactNumber",
      contactNumber ? `(${countryCode}) ${contactNumber}` : "",
    );

    setEmailError("");
    setPhoneError("");

    let valid = true;

    // Toast the message directly: the state setters above haven't applied yet,
    // so reading emailError/phoneError here would show the previous value.
    if (contactEmail && !emailRegex.test(contactEmail)) {
      setEmailError("Invalid email format");
      valid = false;
      toast.warn("Invalid email format");
    }

    if (contactNumber && !phoneRegex.test(contactNumber)) {
      setPhoneError("Phone must be 6–15 digits");
      valid = false;
      toast.warn("Phone must be 6–15 digits");
    }

    if (!valid) return;
    await handleSubmit(
      formData,
      { Insta: insta, YT, LI: linkedin },
      croppedFile ?? undefined,
    );
  };

  // Cache-bust only when the stored picture changes, not on every render
  const PFPurl = useMemo(
    () =>
      user?.pfp_path
        ? `https://pfps.try-yugen.com/${user.pfp_path}?t=${Date.now()}`
        : tempPFP,
    [user?.pfp_path],
  );

  const universityMatches = useMemo(() => {
    if (!selectedUniversity) return [];
    const search = selectedUniversity.toLowerCase();
    return universities
      .map((u) => {
        const name = u.name.toLowerCase();
        const domainMatch = u.domains?.some((d: string) =>
          d.toLowerCase().includes(search),
        );

        let rank = -1;
        if (name === search) rank = 0;
        else if (name.includes(search)) rank = 1;
        else if (domainMatch) rank = 2;

        return { ...u, rank };
      })
      .filter((u) => u.rank >= 0)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 10);
  }, [universities, selectedUniversity]);

  return (
    <div className="h-[90%] no-scrollbar max-w-3xl mx-auto bg-background text-foreground border border-border overflow-y-auto rounded-xl p-6">
      <h1 className="text-2xl font-semibold tracking-tight mb-5">
        Edit profile
      </h1>

      <form onSubmit={onFormSubmit} className="space-y-6">
        <div>
          <span className={labelClass}>Profile picture</span>
          <div className="p-3 border border-dashed border-border rounded-lg bg-surface">
            <div className="flex items-center gap-3">
              <label
                htmlFor="pfp"
                className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md hover:bg-surface-2 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-background"
              >
                <CloudUploadIcon fontSize="small" />
                Upload
                <input
                  id="pfp"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>

              {croppedUrl ? (
                <img
                  src={croppedUrl}
                  alt="Selected profile picture"
                  className="w-20 h-20 rounded-full border border-border object-cover"
                />
              ) : user?.pfp_path ? (
                <img
                  src={PFPurl}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== tempPFP) {
                      img.src = tempPFP;
                    }
                  }}
                  alt="Current profile picture"
                  className="w-20 h-20 rounded-full border border-border object-cover"
                />
              ) : null}
            </div>

            {rawPreview && (
              <div className="mt-4">
                <ImageCropper
                  src={rawPreview}
                  onCropConfirm={confirmCrop}
                  onCancel={() => setRawPreview(null)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ep-fname" className={labelClass}>
              First name
            </label>
            <input
              id="ep-fname"
              value={fname}
              onChange={(e) => setfname(e.target.value)}
              className={`${fieldBase} ${fieldOk}`}
            />
          </div>
          <div>
            <label htmlFor="ep-lname" className={labelClass}>
              Last name
            </label>
            <input
              id="ep-lname"
              value={lname}
              onChange={(e) => setlname(e.target.value)}
              className={`${fieldBase} ${fieldOk}`}
            />
          </div>
          <div>
            <label htmlFor="ep-username" className={labelClass}>
              Username
            </label>
            <input
              id="ep-username"
              value={username}
              onChange={(e) => setusername(e.target.value.toLowerCase())}
              className={`${fieldBase} ${fieldOk}`}
            />
          </div>
          <div>
            <label htmlFor="ep-region" className={labelClass}>
              Region
            </label>
            <select
              id="ep-region"
              value={region}
              onChange={(e) => setregion(e.target.value)}
              className={`${fieldBase} ${fieldOk}`}
            >
              <option value="">Select region</option>
              {countries.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ep-gender" className={labelClass}>
              Gender
            </label>
            <select
              id="ep-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className={`${fieldBase} ${fieldOk}`}
            >
              {/* Without this, an empty gender showed "Male" but saved "" */}
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="ep-bio" className={labelClass}>
            Bio
          </label>
          <textarea
            id="ep-bio"
            value={bio}
            onChange={(e) => setbio(e.target.value)}
            rows={3}
            className={`${fieldBase} ${fieldOk} resize-none`}
          />
        </div>

        <div>
          <label htmlFor="ep-link" className={labelClass}>
            Social links
          </label>
          <div className="flex gap-2 mb-3">
            <input
              id="ep-link"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              className={`flex-1 min-w-0 ${fieldBase} ${fieldOk}`}
              placeholder="Add Instagram, YouTube, or LinkedIn URL"
            />
            <button
              type="button"
              onClick={handleAddLink}
              className={`px-4 py-2 text-sm font-medium border border-border rounded-lg hover:border-brand hover:text-brand transition-colors ${focusRing}`}
            >
              Add
            </button>
          </div>

          {links.map((link, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between bg-surface border border-border rounded-lg px-3 py-2 mb-2"
            >
              <div className="flex items-center gap-2 min-w-0 text-muted">
                {link.includes("instagram") && <InstagramIcon fontSize="small" />}
                {link.includes("youtube") && <YouTubeIcon fontSize="small" />}
                {link.includes("linkedin") && <LinkedInIcon fontSize="small" />}
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate text-sm text-foreground hover:underline"
                >
                  {link}
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveLink(idx)}
                aria-label={`Remove ${link}`}
                className={`ml-2 p-1 rounded-full text-muted hover:text-red-600 dark:hover:text-red-400 transition-colors ${focusRing}`}
              >
                <DeleteIcon fontSize="small" />
              </button>
            </div>
          ))}
        </div>

        <div>
          <span className={labelClass}>Contact info</span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ep-contact-email" className="text-sm text-muted">
                Contact email
              </label>

              <input
                id="ep-contact-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value.toLowerCase())}
                placeholder="your@email.com"
                aria-invalid={!!emailError}
                className={`${fieldBase} ${emailError ? fieldErr : fieldOk}`}
              />

              {emailError && (
                <span className="text-xs text-red-600 dark:text-red-400">
                  {emailError}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ep-contact-phone" className="text-sm text-muted">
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
                  id="ep-contact-phone"
                  type="tel"
                  inputMode="numeric"
                  value={contactNumber}
                  onChange={(e) =>
                    setContactNumber(e.target.value.replace(/\D/g, ""))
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
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="ep-university" className={labelClass}>
            A student? Select your academic institute
          </label>

          {/* mb-52 reserves room for the dropdown inside the scrolling form */}
          <div className="relative w-full mb-52">
            <input
              id="ep-university"
              type="text"
              placeholder="Type to search your university..."
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              autoComplete="off"
              className={`${fieldBase} ${fieldOk}`}
            />

            {universityMatches.length > 0 && (
              <ul
                role="listbox"
                className="absolute left-0 top-full mt-1 z-20 w-full max-h-48 overflow-y-auto bg-background border border-border rounded-lg shadow-lg"
              >
                {universityMatches.map((u) => (
                  <li
                    key={u.name}
                    role="option"
                    aria-selected={u.name === selectedUniversity}
                    className="px-3 py-2 text-sm hover:bg-surface-2 cursor-pointer"
                    onClick={() => setSelectedUniversity(u.name)}
                  >
                    {u.name} ({u.country})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className={`px-6 py-2 border border-border rounded-full text-sm font-medium hover:bg-surface-2 transition-colors ${focusRing}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 bg-brand text-brand-foreground rounded-full text-sm font-medium hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed ${focusRing}`}
          >
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
