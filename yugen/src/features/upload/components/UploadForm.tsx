import React, { useEffect, useRef, useState } from "react";
import supabase from "../../../lib/supabaseClient";
import "react-toastify/dist/ReactToastify.css";
import FuzzyText from "../../../SmallComponents/FuzzyText";
import TechnicalReportForm from "../../report/components/TechReport";
import { FilePond, registerPlugin } from "react-filepond";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import countries from "../../../Data/countries.json";
import ReactCrop, { makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

import { useUpload } from "../hooks/useUpload";
import { useGenresWithFilms } from "../../genres/useGenres";
import { useToast } from "../../../components/toaster";
import uploading_animation from "../../../YugenAssits/upload-button/Yugen Upload.gif";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import { useAuth } from "../../../contexts/AuthContext";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";

registerPlugin(FilePondPluginFileValidateSize);
registerPlugin(FilePondPluginFileValidateType, FilePondPluginImagePreview);

const steps = ["Upload", "Details", "More details"];

/* -------------------------------------------------------------------------- */
/* Shared styles                                                              */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const labelClass = "block mb-1.5 text-sm font-medium";

const fieldClass = `w-full rounded-lg border border-border bg-background text-foreground placeholder:text-muted px-3 py-2 text-sm ${focusRing}`;

const primaryBtn = `px-5 py-2 rounded-lg bg-brand text-brand-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusRing}`;

const secondaryBtn = `px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-surface-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusRing}`;

const removeBtn = `px-3 py-1 rounded-md border border-red-500/60 text-sm text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer ${focusRing}`;

const listRow =
  "flex items-center justify-between gap-3 bg-surface p-3 rounded-lg border border-border";

const centeredScreen =
  "min-h-screen flex flex-col items-center justify-center p-6";

/* -------------------------------------------------------------------------- */
/* User search dropdown (used for both crew and cast)                         */
/* -------------------------------------------------------------------------- */

interface UserSearchDropdownProps {
  loading: boolean;
  results: any[];
  getPfp: (opt: any) => string;
  onSelect: (opt: any) => void;
}

const UserSearchDropdown: React.FC<UserSearchDropdownProps> = ({
  loading,
  results,
  getPfp,
  onSelect,
}) => (
  <div className="absolute left-0 right-0 mt-1 bg-background text-foreground border border-border rounded-lg shadow-lg max-h-56 overflow-y-auto z-40 p-1">
    {loading ? (
      <div className="p-2 text-center">
        <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin motion-reduce:animate-none mx-auto" />
      </div>
    ) : (
      results.map((opt: any) => (
        <button
          type="button"
          key={opt.username}
          onClick={() => onSelect(opt)}
          className={`w-full px-2 py-2 rounded-md text-left text-sm hover:bg-surface-2 transition-colors cursor-pointer flex items-center gap-2 ${focusRing}`}
        >
          <img
            src={getPfp(opt)}
            alt=""
            className="w-8 h-8 rounded-full object-cover border border-border"
          />
          <span>@{opt.username}</span>
        </button>
      ))
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

const UploadForm: React.FC = () => {
  const { userInfo } = useAuth();
  const [hasStartedUpload, setHasStartedUpload] = useState(false);

  const toast = useToast();
  const {
    filmFile,
    title,
    thesis,
    country,
    genres,
    crewList,
    cast,
    isDone,
    isSubmit,
    uploadProgress,
    errorMsg,
    crewSearchInput,
    crewSearchResults,
    crewLoading,
    actorSearchInput,
    actorSearchResults,
    actorLoading,
    setFilmFile,
    setPosterFile,
    setTitle,
    setThesis,
    setCountry,
    setGenres,
    setCrewList,
    setCast,
    setCrewSearchInput,
    setActorSearchInput,
    setErrorMsg,
    handleSubmit,
    setIsValidFilm,
  } = useUpload();

  const [activeStep, setActiveStep] = useState(0);
  const [crewName, setCrewName] = useState<string>("");
  const [crewPFP, setCrewPFP] = useState<string>("");
  const [crewRole, setCrewRole] = useState<string>("");
  const [actor, setActor] = useState<string>("");
  const [actorPFP, setActorPFP] = useState<string>("");
  const [character, setCharacter] = useState<string>("");

  const MinWidth = 200;
  const MinHeight = 300;
  const aspectRatio = 2 / 3;
  const [croppedFile, setCroppedFile] = useState<any>(null);
  const [crop, setCrop] = useState<any | null>(null);
  const [posterPath, setPosterPath] = useState<string>("");
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const onPFPload = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const { naturalWidth, naturalHeight } = img;

    if (naturalWidth < MinWidth || naturalHeight < MinHeight) {
      toast.warn(`Poster must be at least ${MinWidth}x${MinHeight} pixels`);

      setPosterPath("");
      setCrop(null);
      setIsModalOpen(false);

      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const newCrop = makeAspectCrop(
      { unit: "px", width: MinWidth, height: MinHeight },
      aspectRatio,
      naturalWidth,
      naturalHeight,
    );

    setCrop(newCrop);
  };

  const setCroppedPFP = (
    img: HTMLImageElement,
    canvas: HTMLCanvasElement,
    cropParam: any,
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pxRatio = window.devicePixelRatio || 1;
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    canvas.width = Math.floor(cropParam.width * scaleX * pxRatio);
    canvas.height = Math.floor(cropParam.height * scaleY * pxRatio);
    ctx.scale(pxRatio, pxRatio);
    ctx.imageSmoothingQuality = "high";
    ctx.save();
    ctx.translate(-cropParam.x * scaleX, -cropParam.y * scaleY);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "cropped_poster.png", {
          type: "image/png",
        });
        setPosterFile(file);
        setCroppedFile(file);
      }
    }, "image/png");
    ctx.restore();
  };

  const handleFilmFileChange = (file: File | null) => {
    if (!file) {
      setFilmFile(null);
      setIsValidFilm(false);
      return;
    }

    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      setFilmFile(file);
      setIsValidFilm(true);
    };

    video.onerror = () => {
      toast.error("Invalid video file.");
      setFilmFile(null);
      setIsValidFilm(false);
    };

    video.src = URL.createObjectURL(file);
  };

  const handlePosterFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.warn("Only JPEG or PNG images allowed!");
      return;
    }
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

    const img = new Image();
    img.onload = () => {
      if (img.width < MinWidth || img.height < MinHeight) {
        toast.warn(`Poster must be at least ${MinWidth}x${MinHeight} pixels`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        // Was `toast.console.warn()`, which doesn't exist and threw an error.
        // The old message said 12MB while the limit above is 2MB.
        toast.warn("Poster file size must be under 2MB");
        return;
      }
      const path = URL.createObjectURL(file);
      setPosterFile(file);
      setPosterPath(path);
      setIsModalOpen(true);
    };

    img.src = URL.createObjectURL(file);
  };

  const handleRemoveFile = () => {
    setPosterPath("");
    setCrop(null);
    setCroppedFile(null);
    setIsModalOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    if (imgRef.current && canvasRef.current && crop) {
      setCroppedPFP(imgRef.current, canvasRef.current, crop);
    }
  }, [crop]);

  const handleNext = async () => {
    const valid = validateStep();
    if (!valid) return;

    if (activeStep === steps.length - 1) {
      handleSubmit();
      return;
    }

    setActiveStep((p) => p + 1);
  };

  const handleBack = () => setActiveStep((p) => Math.max(0, p - 1));

  const validateStep = () => {
    const s = activeStep;

    if (s === 0 && (!filmFile || !croppedFile)) {
      toast.warn("Please upload both a film and a poster.");
      return false;
    }

    if (s === 1) {
      if (!title || !thesis || !genres || genres.length === 0) {
        toast.warn("Please fill the title, thesis, and at least one genre");
        return false;
      }

      if (title.length > 100) {
        toast.warn("Title cannot exceed 100 characters");
        return false;
      }
      if (/\r|\n/.test(title)) {
        toast.warn("Title cannot contain line breaks");
        return false;
      }
      if (/[^\p{L}\p{N}\s.,!?'"\-()/]/u.test(title)) {
        toast.warn("Title cannot contain emojis or special characters");
        return false;
      }

      if (thesis.length > 1000) {
        toast.warn("Thesis cannot exceed 1000 characters");
        return false;
      }

      return true;
    }

    if (s === 2 && !country) {
      toast.warn("Please choose a country.");
      return false;
    }

    return true;
  };

  const crewRoles = ["Director", "DP", "Editor", "Producer", "Writer"];

  const { genres: allGenres } = useGenresWithFilms();
  const genreOptions = React.useMemo(
    () =>
      Array.isArray(allGenres)
        ? allGenres.map((g: any) => g.genre || g.name || g.id)
        : [],
    [allGenres],
  );
  const [openReport, setOpenReport] = useState(false);

  // One cache-buster for the session, so avatars don't reload on every render
  const cacheBust = React.useMemo(() => Date.now(), []);
  const crewPfpUrl = (pfp?: string) =>
    pfp ? `https://pfps.try-yugen.com/${pfp}?t=${cacheBust}` : tempPFP;
  const actorPfpUrl = (pfp?: string) =>
    pfp
      ? supabase.storage.from("pfps").getPublicUrl(pfp).data.publicUrl
      : tempPFP;

  /* ----------------------------- Error screen ---------------------------- */

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="max-w-lg w-full text-center rounded-xl border border-border bg-surface p-8 shadow-lg">
          <FuzzyText baseIntensity={0.2}>Unexpected Error</FuzzyText>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className={`${primaryBtn} rounded-full`}
            >
              Try again
            </button>

            <button
              type="button"
              onClick={() => setOpenReport(true)}
              className={`${secondaryBtn} rounded-full`}
            >
              Report issue
            </button>
          </div>

          {openReport && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpenReport(false);
              }}
            >
              <div
                className="rounded-xl max-w-xl w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <TechnicalReportForm
                  onClose={() => setOpenReport(false)}
                  onSubmitSuccess={() => setOpenReport(false)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------------------------- First-time screen ------------------------ */

  if (userInfo?.films_count === 0 && !hasStartedUpload) {
    return (
      <div className={`${centeredScreen} text-center text-foreground`}>
        <img
          src={uploading_animation}
          className="h-[220px] mb-6 rounded-lg"
          alt="Become a filmmaker"
        />

        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2">
          Become a storyteller on Yūgen
        </h2>

        <p className="max-w-md mb-6 text-muted">
          Upload your first film and join a growing community of storytellers,
          artists, and independent creators.
        </p>

        <button
          type="button"
          onClick={() => setHasStartedUpload(true)}
          className={`${primaryBtn} rounded-full px-8 py-3`}
        >
          Upload your first film
        </button>
      </div>
    );
  }

  /* ------------------------------ Done screen ---------------------------- */

  if (isDone) {
    return (
      <div className={`${centeredScreen} text-foreground`}>
        <div
          role="status"
          className="max-w-lg w-full text-center rounded-xl border border-border bg-surface p-8"
        >
          <svg
            className="mx-auto mb-4 w-16 h-16 text-brand"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              d="M9 12l2 2 4-4"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="10" strokeWidth="2" />
          </svg>
          <h2 className="text-xl font-semibold tracking-tight mb-2">
            Thanks for uploading to Yūgen, your film is being prepared for
            release!
          </h2>
          <p className="text-sm text-muted">
            Go back to{" "}
            <a className="text-foreground underline hover:text-brand" href="/">
              home page
            </a>{" "}
            to continue exploring or go to your{" "}
            <a
              className="text-foreground underline hover:text-brand"
              href="/profile?to=uploads"
            >
              profile
            </a>{" "}
            to watch your film!
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------- Uploading screen ------------------------- */

  if (isSubmit) {
    return (
      <div className={`${centeredScreen} text-foreground`}>
        <div className="flex flex-col items-center justify-center text-center">
          <img
            src={uploading_animation}
            className="h-[200px] min-w-[100px] rounded-lg"
            alt="Upload in progress"
          />
          <p className="text-2xl font-semibold tracking-tight mb-2">
            Prepare for take off!
          </p>
        </div>

        <div
          role="progressbar"
          aria-valuenow={uploadProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1 w-full max-w-md h-2 bg-surface-2 rounded"
        >
          <div
            className="h-full bg-brand rounded transition-all"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
        <p className="text-sm text-muted mt-2 text-center">
          Your upload is {uploadProgress}% completed, please do not leave this
          tab before upload is done!
        </p>
      </div>
    );
  }

  /* -------------------------------- Wizard ------------------------------- */

  return (
    <>
      <div className="w-full mx-auto p-6 overflow-y-auto text-foreground">
        {/* Stepper */}
        <ol className="flex items-start justify-between mb-8">
          {steps.map((s, i) => {
            const active = i === activeStep;
            const done = i < activeStep;
            return (
              <li
                key={s}
                aria-current={active ? "step" : undefined}
                className="flex-1 px-2 flex flex-col items-start gap-1.5"
              >
                <div
                  className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium ${
                    done
                      ? "bg-brand text-brand-foreground"
                      : active
                        ? "border-2 border-brand text-brand bg-background"
                        : "border border-border text-muted"
                  }`}
                >
                  {i + 1}
                </div>
                <div
                  className={`text-sm ${
                    active ? "text-foreground font-medium" : "text-muted"
                  }`}
                >
                  {s}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="space-y-6">
          {activeStep === 0 && (
            <div className="space-y-4">
              <span className={labelClass}>Upload a film</span>
              <div className="w-full">
                <FilePond
                  name="File"
                  allowMultiple={false}
                  // maxFileSize="50GB"
                  labelMaxFileSizeExceeded="Max file size is 5GB"
                  acceptedFileTypes={["video/mp4"]}
                  files={filmFile ? [filmFile] : []}
                  onupdatefiles={(fileItems: any[]) => {
                    const file = fileItems[0]?.file || null;
                    if (file) handleFilmFileChange(file);
                    else handleFilmFileChange(null);
                  }}
                  beforeAddFile={(item) => {
                    return new Promise((resolve) => {
                      const file = item.file;
                      const video = document.createElement("video");
                      video.preload = "metadata";
                      video.onloadedmetadata = () => {
                        const height = video.videoHeight;
                        if (height < 1080) {
                          toast.error("Film must be at least 1080p.");
                          resolve(false);
                        } else {
                          resolve(true);
                        }
                      };
                      video.onerror = () => {
                        toast.error("Invalid video file.");
                        resolve(false);
                      };
                      video.src = URL.createObjectURL(file);
                    });
                  }}
                  className="filepond-custom"
                />
              </div>

              <span className={labelClass}>Upload a thumbnail</span>

              <div className="flex flex-col items-center gap-4">
                <label
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium cursor-pointer hover:bg-surface-2 transition-colors focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-background`}
                >
                  Choose poster
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg, image/png"
                    className="sr-only"
                    onChange={handlePosterFileChange}
                  />
                </label>

                {isModalOpen && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Adjust your poster"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setIsModalOpen(false);
                    }}
                  >
                    <div
                      className="bg-background text-foreground rounded-xl p-4 max-w-2xl w-full border border-border shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h3 className="text-lg font-semibold tracking-tight mb-3">
                        Adjust your poster
                      </h3>
                      {posterPath && (
                        <>
                          <div className="max-h-[70vh] overflow-hidden flex justify-center">
                            <ReactCrop
                              crop={crop}
                              keepSelection
                              aspect={2 / 3}
                              minWidth={MinWidth}
                              minHeight={MinHeight}
                              onChange={(pixelCrop) => setCrop(pixelCrop)}
                            >
                              <img
                                ref={imgRef}
                                src={posterPath}
                                alt="Poster preview"
                                onLoad={onPFPload}
                                className="max-h-[70vh] w-auto object-contain rounded-md border border-border"
                              />
                            </ReactCrop>
                          </div>

                          <div className="mt-4 flex gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => setIsModalOpen(false)}
                              className={secondaryBtn}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  imgRef.current &&
                                  canvasRef.current &&
                                  crop
                                ) {
                                  setCroppedPFP(
                                    imgRef.current as HTMLImageElement,
                                    canvasRef.current as HTMLCanvasElement,
                                    crop,
                                  );
                                }
                                setIsModalOpen(false);
                              }}
                              className={primaryBtn}
                            >
                              Save
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {!crop && !posterPath && (
                  <div className="w-48 h-72 bg-surface rounded-md border border-dashed border-border flex items-center justify-center">
                    <div className="text-sm text-muted">No poster selected</div>
                  </div>
                )}

                {crop && (
                  <div className="flex flex-col items-center gap-2">
                    <canvas
                      ref={canvasRef}
                      className="border border-border"
                      style={{ width: 200, height: 300, borderRadius: "6px" }}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className={`${secondaryBtn} !px-3 !py-1`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className={`${secondaryBtn} !px-3 !py-1`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeStep === 1 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="upload-title" className={labelClass}>
                  Film title
                </label>
                <input
                  id="upload-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="upload-thesis" className={labelClass}>
                  Film thesis
                </label>
                <textarea
                  id="upload-thesis"
                  value={thesis}
                  onChange={(e) => setThesis(e.target.value)}
                  rows={4}
                  className={fieldClass}
                />
              </div>

              <div>
                <span className={labelClass}>Genres</span>
                <div className="flex flex-wrap gap-2">
                  {genreOptions.map((g) => {
                    const selected = genres.includes(g);
                    return (
                      <button
                        type="button"
                        key={g}
                        aria-pressed={selected}
                        onClick={() =>
                          setGenres((prev) =>
                            selected
                              ? prev.filter((x) => x !== g)
                              : [...prev, g],
                          )
                        }
                        className={`px-3 py-1 rounded-full border text-sm transition-colors cursor-pointer ${focusRing} ${
                          selected
                            ? "bg-brand text-brand-foreground border-brand"
                            : "border-border text-foreground hover:border-brand hover:text-brand"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="upload-country" className={labelClass}>
                  Country (required)
                </label>
                <select
                  id="upload-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select country...</option>
                  {countries.map((c: any) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Crew */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium mb-2">Crew</h4>
                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mb-3">
                  <select
                    aria-label="Crew role"
                    value={crewRole}
                    onChange={(e) => setCrewRole(e.target.value)}
                    className={`${fieldClass} sm:w-auto`}
                  >
                    <option value="">Select role</option>
                    {crewRoles
                      .filter((role) => !crewList.some((m) => m.role === role))
                      .map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                  </select>

                  <div className="relative flex-1 w-full">
                    <input
                      aria-label="Crew member username"
                      value={crewName}
                      onChange={(e) => {
                        setCrewName(e.target.value);
                        setCrewSearchInput(e.target.value);
                      }}
                      placeholder="Start typing a username..."
                      className={fieldClass}
                    />
                    {crewSearchInput.trim() !== "" && (
                      <UserSearchDropdown
                        loading={crewLoading}
                        results={crewSearchResults}
                        getPfp={(opt) => crewPfpUrl(opt.pfp)}
                        onSelect={(opt) => {
                          setCrewName("@" + opt.username);
                          setCrewPFP(opt.pfp);
                          setCrewSearchInput("");
                        }}
                      />
                    )}
                  </div>

                  <button
                    onClick={() => {
                      if (!crewName || !crewRole) {
                        toast.warn("Please select a role and enter a name.");
                        return;
                      }
                      if (crewList.some((m) => m.role === crewRole)) {
                        toast.warn("Role already added.");
                        return;
                      }
                      setCrewList((prev) => [
                        ...prev,
                        { role: crewRole, name: crewName, pfp: crewPFP },
                      ]);
                      setCrewName("");
                      setCrewRole("");
                      setCrewPFP("");
                    }}
                    type="button"
                    className={`${primaryBtn} w-full sm:w-auto`}
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {crewList.map((member, idx) => (
                    <div key={idx} className={listRow}>
                      <div className="flex items-center gap-3 min-w-0">
                        <strong className="text-sm font-medium">
                          {member.role}:
                        </strong>
                        <div className="flex items-center gap-2 min-w-0">
                          {member.name.includes("@") && (
                            <img
                              src={crewPfpUrl(member.pfp)}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover border border-border"
                            />
                          )}

                          <span className="text-sm truncate">
                            {member.name}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCrewList((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        className={removeBtn}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cast */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium mb-2">Cast (optional)</h4>

                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mb-3">
                  <input
                    aria-label="Character"
                    value={character}
                    onChange={(e) => setCharacter(e.target.value)}
                    placeholder="Character"
                    className={`${fieldClass} sm:w-auto`}
                  />

                  <div className="relative flex-1 w-full">
                    <input
                      aria-label="Actor username"
                      value={actor}
                      onChange={(e) => {
                        setActor(e.target.value);
                        setActorSearchInput(e.target.value);
                      }}
                      placeholder="Start typing a username..."
                      className={fieldClass}
                    />
                    {actorSearchInput.trim() !== "" && (
                      <UserSearchDropdown
                        loading={actorLoading}
                        results={actorSearchResults}
                        getPfp={(opt) => actorPfpUrl(opt.pfp)}
                        onSelect={(opt) => {
                          setActor("@" + opt.username);
                          setActorPFP(opt.pfp);
                          setActorSearchInput("");
                        }}
                      />
                    )}
                  </div>

                  <button
                    onClick={() => {
                      if (!character || !actor) {
                        toast.warn(
                          "Please select a character and enter an actor.",
                        );
                        return;
                      }
                      setCast((prev) => [
                        ...prev,
                        { character, actor, pfp: actorPFP },
                      ]);
                      setCharacter("");
                      setActor("");
                      setActorPFP("");
                    }}
                    className={`${primaryBtn} w-full sm:w-auto`}
                    type="button"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {cast.map((member, idx) => (
                    <div key={idx} className={listRow}>
                      <div className="flex items-center gap-3 min-w-0">
                        <strong className="text-sm font-medium">
                          {member.character}:
                        </strong>
                        <div className="flex items-center gap-2 min-w-0">
                          {member.actor.includes("@") && (
                            <img
                              src={actorPfpUrl(member.pfp)}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover border border-border"
                            />
                          )}
                          <span className="text-sm truncate">
                            {member.actor}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCast((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className={removeBtn}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center gap-4 mt-4">
            <button
              type="button"
              onClick={handleBack}
              disabled={activeStep === 0}
              className={secondaryBtn}
            >
              Back
            </button>
            <div className="flex-1" />
            <button type="button" onClick={handleNext} className={primaryBtn}>
              {activeStep < steps.length - 1 ? "Next" : "Upload"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default UploadForm;
