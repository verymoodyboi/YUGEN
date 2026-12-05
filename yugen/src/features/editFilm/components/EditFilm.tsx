import React, { useState, useEffect, useRef } from "react";

import ReactPlayer from "react-player";
import { useToast } from "../../../components/toaster";
import "react-toastify/dist/ReactToastify.css";
import countries from "../../../Data/countries.json";
import { registerPlugin } from "react-filepond";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import ErrorImg from "../../../YugenAssits/Icons/ErrorImg.png";
import ReactCrop, { makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import supabase from "../../../lib/supabaseClient";
import { useAuth } from "../../../contexts/AuthContext";
import DeleteIcon from "@mui/icons-material/Delete";
import useEditFilmApi from "../../../features/editFilm/hooks/useEditFilm";
import { useGenresWithFilms } from "../../../features/genres/useGenres";
import { useUpload } from "../../../features/upload/hooks/useUpload";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";

registerPlugin(FilePondPluginFileValidateType, FilePondPluginImagePreview);

const crewRoles = ["Director", "DP", "Editor", "Producer", "Writer"];

// Shared look for controls (tokens come from App.css)
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";
const inputClass =
  "w-full rounded-md border border-border bg-background text-foreground placeholder:text-muted px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent";
const labelClass = "block mb-2 text-sm font-medium";
const primaryBtn = `px-4 py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS}`;
const secondaryBtn = `px-4 py-2 rounded-md border border-border bg-background text-foreground text-sm font-medium hover:bg-surface-2 transition-colors ${FOCUS}`;
const dangerBtn = `px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors ${FOCUS}`;
const removeBtn = `px-3 py-1 rounded-md border border-red-300 text-red-600 text-sm hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10 transition-colors ${FOCUS}`;
const dropdownClass =
  "absolute left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg max-h-56 overflow-y-auto z-40";
const dropdownItemClass =
  "px-3 py-2 text-sm cursor-pointer hover:bg-surface-2 flex items-center gap-2";
const memberRowClass =
  "flex items-center justify-between bg-surface p-3 rounded-md border border-border text-sm";

interface EditFilmProps {
  filmInfo: any;
  onDone?: () => void;
}

const EditFilm: React.FC<EditFilmProps> = ({ filmInfo, onDone }) => {
  const toast = useToast();
  const { userInfo } = useAuth();
  const { genres: allGenres } = useGenresWithFilms();
  const genreOptions = React.useMemo(
    () =>
      Array.isArray(allGenres)
        ? allGenres.map((g: any) => g.genre || g.name || g.id)
        : [],
    [allGenres],
  );

  const { isSaving, setIsSaving, submitEdit, deleteFilmByUuid } =
    useEditFilmApi();
  const {
    crewList,
    cast,

    crewSearchInput,
    crewSearchResults,
    crewLoading,
    actorSearchInput,
    actorSearchResults,
    actorLoading,

    setCrewList,
    setCast,
    setCrewSearchInput,
    setActorSearchInput,
  } = useUpload();

  const [openDelete, setOpenDelete] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteFilmByUuid(filmInfo.film_uuid);
      toast.success("Film Deleted successfully!");
      if (onDone) onDone();
    } catch (error: any) {
      toast.error("Failed to Delete film: " + (error.message || error));
    } finally {
      setIsSaving(false);
      setOpenDelete(false);
    }
  };

  const [crewPFP, setCrewPFP] = useState<string>("");
  const [actorPFP, setActorPFP] = useState<string>("");

  const MinWidth = 200;
  const MinHeight = 300;
  const aspectRatio = 2 / 3;

  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(
    null,
  );
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(
    null,
  );

  const [crop, setCrop] = useState<any>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (originalPreviewUrl) URL.revokeObjectURL(originalPreviewUrl);
      if (croppedPreviewUrl) URL.revokeObjectURL(croppedPreviewUrl);
    };
  }, [originalPreviewUrl, croppedPreviewUrl]);

  const onPFPload = (e: any) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth < MinWidth || naturalHeight < MinHeight) {
      toast.warn("Image must be at least 200x300 pixels");
      setOriginalPreviewUrl(ErrorImg);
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

  const applyCropAndSetFile = async (imgEl: HTMLImageElement, cropArg: any) => {
    if (!imgEl || !cropArg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pxRatio = window.devicePixelRatio || 1;
    const scaleX = imgEl.naturalWidth / imgEl.width;
    const scaleY = imgEl.naturalHeight / imgEl.height;
    const sx = Math.round(cropArg.x * scaleX);
    const sy = Math.round(cropArg.y * scaleY);
    const sw = Math.round(cropArg.width * scaleX);
    const sh = Math.round(cropArg.height * scaleY);

    canvas.width = Math.floor(sw * pxRatio);
    canvas.height = Math.floor(sh * pxRatio);

    ctx.setTransform(pxRatio, 0, 0, pxRatio, 0, 0);
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);

    return new Promise<File | null>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const file = new File([blob], "poster_cropped.png", {
            type: "image/png",
          });
          if (croppedPreviewUrl) {
            try {
              URL.revokeObjectURL(croppedPreviewUrl);
            } catch {}
          }
          const url = URL.createObjectURL(file);
          setCroppedFile(file);
          setCroppedPreviewUrl(url);
          resolve(file);
        },
        "image/png",
        0.95,
      );
    });
  };

  const handleOk = async () => {
    if (imgRef.current && crop && canvasRef.current) {
      await applyCropAndSetFile(imgRef.current, crop);
    }
  };

  const handleCancel = async () => {
    if (imgRef.current && crop && canvasRef.current) {
      await applyCropAndSetFile(imgRef.current, crop);
    }
    setIsModalOpen(false);
  };

  useEffect(() => {
    const apply = async () => {
      if (imgRef.current && crop && canvasRef.current) {
        await applyCropAndSetFile(imgRef.current, crop);
      }
    };
    apply();
  }, [crop]);

  const [title, setTitle] = useState(
    filmInfo.film_title || filmInfo.title || "",
  );
  const [thesis, setThesis] = useState(filmInfo.thesis || "");
  const [genres, setGenres] = useState<string[]>(
    Array.isArray(filmInfo.film_genre)
      ? filmInfo.film_genre
      : typeof filmInfo.film_genre === "string"
        ? filmInfo.film_genre.split(",").map((g: any) => g.trim())
        : [],
  );
  const [country, setCountry] = useState(filmInfo.country || "");

  const [crewName, setCrewName] = useState("");
  const [crewRole, setCrewRole] = useState("");
  const [actor, setActor] = useState("");
  const [character, setCharacter] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !thesis || !genres || genres.length === 0) {
      toast.warn("Please fill the title, thesis, and at least one genre.");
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
    if (/[^\p{L}\p{N}\s.,!?'"-]/u.test(title)) {
      toast.warn("Title cannot contain emojis or special characters");
      return false;
    }

    if (thesis.length > 1000) {
      toast.warn("Thesis cannot exceed 1000 characters");
      return false;
    }
    if (/\r|\n/.test(thesis)) {
      toast.warn("Thesis cannot contain line breaks");
      return false;
    }
    if (/[^\p{L}\p{N}\s.,!?'"-]/u.test(thesis)) {
      toast.warn("Thesis cannot contain emojis or special characters");
      return false;
    }

    setIsSaving(true);

    try {
      const formData = new FormData();
      formData.append("id", filmInfo.id);
      formData.append("Title", title);
      formData.append("Thesis", thesis);
      formData.append("Film_id", filmInfo.film_uuid);
      formData.append("Genres", genres.join(", "));
      formData.append("Country", country);
      formData.append("Crew", JSON.stringify(crewList));
      formData.append("Cast", JSON.stringify(cast));
      formData.append("uplouderUsername", userInfo.username);

      if (croppedFile) formData.append("Poster", croppedFile);
      else if (posterFile) formData.append("Poster", posterFile);

      await submitEdit(formData);

      toast.success("Film updated successfully!");
    } catch (error: any) {
      toast.error("Failed to update film: " + (error.message || error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-screen h-screen overflow-auto bg-background text-foreground p-6">
      <div className="max-w-[1200px] mx-auto rounded-2xl p-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0">
              <div>
                <label className={labelClass}>Genres</label>
                <div className="flex flex-wrap gap-2">
                  {genreOptions.map((g) => {
                    const selected = genres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setGenres((prev) =>
                            prev.includes(g)
                              ? prev.filter((x) => x !== g)
                              : [...prev, g],
                          )
                        }
                        className={`px-3 py-1 rounded-md border text-sm transition-colors ${FOCUS} ${
                          selected
                            ? "bg-brand-soft text-brand border-brand"
                            : "bg-background text-foreground border-border hover:bg-surface-2"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <label className={labelClass}>Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {isModalOpen && (
                <div
                  className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                  onClick={() => setIsModalOpen(false)}
                >
                  <div
                    className="bg-background text-foreground border border-border shadow-xl rounded-xl w-full max-w-2xl p-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h3 className="text-lg font-semibold tracking-tight mb-3">
                      Adjust your poster
                    </h3>
                    {originalPreviewUrl && (
                      <>
                        <div className="w-full">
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
                              src={originalPreviewUrl}
                              onLoad={onPFPload}
                              className="max-w-full"
                            />
                          </ReactCrop>
                        </div>

                        <div className="mt-4 flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={handleOk}
                            className={primaryBtn}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={handleCancel}
                            className={secondaryBtn}
                          >
                            Close
                          </button>
                        </div>

                        <canvas ref={canvasRef} style={{ display: "none" }} />
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-border">
                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mb-3">
                  <select
                    value={crewRole}
                    onChange={(e) => setCrewRole(e.target.value)}
                    className={`${inputClass} sm:w-auto`}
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
                      value={crewName}
                      onChange={(e) => {
                        setCrewName(e.target.value);
                        setCrewSearchInput(e.target.value);
                      }}
                      placeholder="Start typing a username..."
                      className={inputClass}
                    />
                    {crewSearchInput.trim() !== "" && (
                      <div className={dropdownClass}>
                        {crewLoading ? (
                          <div className="p-2 text-center">
                            <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto" />
                          </div>
                        ) : (
                          crewSearchResults.map((opt: any) => (
                            <div
                              key={opt.username}
                              onClick={() => {
                                setCrewName("@" + opt.username);
                                setCrewPFP(opt.pfp || tempPFP);
                                setCrewSearchInput("");
                              }}
                              className={dropdownItemClass}
                            >
                              <img
                                src={
                                  opt.pfp
                                    ? `https://pfps.try-yugen.com/${opt.pfp}?t=${Date.now()}`
                                    : tempPFP
                                }
                                alt={opt.username}
                                className="w-8 h-8 rounded-full object-cover border border-border"
                              />
                              <span>@{opt.username}</span>
                            </div>
                          ))
                        )}
                      </div>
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
                    <div key={idx} className={memberRowClass}>
                      <div className="flex items-center gap-3">
                        <strong className="font-medium">{member.role}:</strong>
                        <div className="flex items-center gap-2">
                          {member.name.includes("@") && (
                            <img
                              src={
                                member.pfp
                                  ? `https://pfps.try-yugen.com/${member.pfp}?t=${Date.now()}`
                                  : tempPFP
                              }
                              alt={member.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          )}

                          <span>{member.name}</span>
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

              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium mb-2">
                  Cast info (optional)
                </h4>

                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mb-3">
                  <input
                    value={character}
                    onChange={(e) => setCharacter(e.target.value)}
                    placeholder="Character"
                    className={`${inputClass} sm:w-auto`}
                  />

                  <div className="relative flex-1 w-full">
                    <input
                      value={actor}
                      onChange={(e) => {
                        setActor(e.target.value);
                        setActorSearchInput(e.target.value);
                      }}
                      placeholder="Start typing a username..."
                      className={inputClass}
                    />
                    {actorSearchInput.trim() !== "" && (
                      <div className={dropdownClass}>
                        {actorLoading ? (
                          <div className="p-2 text-center">
                            <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto" />
                          </div>
                        ) : (
                          actorSearchResults.map((opt: any) => (
                            <div
                              key={opt.username}
                              onClick={() => {
                                setActor("@" + opt.username);
                                setActorPFP(opt.pfp || tempPFP);
                                setActorSearchInput("");
                              }}
                              className={dropdownItemClass}
                            >
                              <img
                                src={
                                  opt.pfp
                                    ? supabase.storage
                                        .from("pfps")
                                        .getPublicUrl(opt.pfp).data.publicUrl
                                    : tempPFP
                                }
                                alt={opt.username}
                                className="w-8 h-8 rounded-full object-cover border border-border"
                              />
                              <span>@{opt.username}</span>
                            </div>
                          ))
                        )}
                      </div>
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
                    <div key={idx} className={memberRowClass}>
                      <div className="flex items-center gap-3">
                        <strong className="font-medium">
                          {member.character}:
                        </strong>
                        <div className="flex items-center gap-2">
                          {member.actor.includes("@") && (
                            <img
                              src={
                                member.pfp
                                  ? supabase.storage
                                      .from("pfps")
                                      .getPublicUrl(member.pfp).data.publicUrl
                                  : tempPFP
                              }
                              alt={member.actor}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          )}
                          <span>{member.actor}</span>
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

            <div className="w-full lg:w-[400px] flex-shrink-0">
              <div className="w-full bg-black border border-border rounded-md overflow-hidden">
                <ReactPlayer
                  url={`https://cdn.try-yugen.com/${filmInfo.film_path}`}
                  controls
                  width="100%"
                  height="225px"
                />
              </div>

              <div className="mt-4">
                <label className={labelClass}>Film Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="mt-4">
                <label className={labelClass}>Film Thesis</label>
                <textarea
                  value={thesis}
                  onChange={(e) => setThesis(e.target.value)}
                  rows={6}
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={isSaving} className={primaryBtn}>
              {isSaving ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (onDone) onDone();
              }}
              className={secondaryBtn}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => setOpenDelete(true)}
              className={`${dangerBtn} flex items-center gap-2`}
            >
              <DeleteIcon fontSize="small" />
              Delete film
            </button>
          </div>
        </form>
      </div>

      {openDelete && (
        <div
          className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setOpenDelete(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-background text-foreground rounded-xl w-full max-w-lg p-6 border border-border shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center gap-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-12 h-12 text-red-600 dark:text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>

              <h3 className="text-lg font-semibold tracking-tight">Warning!</h3>
              <p className="text-center text-sm text-muted">
                By confirming the film will be permanently deleted. This action
                is irreversible.
              </p>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setOpenDelete(false)}
                  className={`${secondaryBtn} flex-1`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleDelete();
                  }}
                  className={`${dangerBtn} flex-1`}
                >
                  Delete film
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditFilm;
