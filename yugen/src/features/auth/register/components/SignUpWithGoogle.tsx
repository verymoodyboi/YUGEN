import React from "react";
import { useSignupGoogle } from "../hooks/useSignUpGoogle";
import { ImageCropper } from "../../../../util/image-cropping/components/image-cropper";
import countries from "../../../../Data/countries.json";

// Shared look for the form controls (tokens come from App.css)
const inputClass =
  "w-full rounded-md border border-border bg-background text-foreground placeholder:text-muted px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent";

const SignupGoogle: React.FC = () => {
  const signup = useSignupGoogle();

  const {
    steps,
    activeStep,
    handleNext,
    handleBack,
    fname,
    lname,
    region,
    gender,
    bday,
    username,
    bio,
    setFname,
    setLname,
    setRawPreview,

    selectedUniversity,
    setSelectedUniversity,
    universities,
    setRegion,
    setGender,
    setBday,
    setUsername,
    setBio,
    rawPreview,
    croppedFile,
    handleFileChange,
    confirmCrop,
    fileInputRef,
    isRegistering,
    handleSubmit,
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
      <div className="w-full max-w-3xl bg-surface border border-border rounded-xl shadow-sm p-6 h-[600px] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Finish setting up your account
          </h1>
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
            <div>
              <label className="block mb-1 text-sm font-medium">
                First Name
              </label>
              <input
                value={fname}
                onChange={(e) => setFname(e.target.value)}
                className={inputClass}
              />
              <label className="block mt-4 mb-1 text-sm font-medium">
                Last Name
              </label>
              <input
                value={lname}
                onChange={(e) => setLname(e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          {activeStep === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-sm font-medium">Region</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select country...</option>
                  {countries.map((c: any) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select gender...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block mb-1 text-sm font-medium">
                  Birth Date
                </label>
                <input
                  type="date"
                  value={bday}
                  onChange={(e) => setBday(e.target.value)}
                  className={inputClass}
                />
                <p className="text-xs mt-1 text-muted">
                  You must be 13+ to register
                </p>
              </div>
              <label className="block text-sm font-medium">
                A student? select your academic institute:{" "}
              </label>
              <p className="text-xs mt-1 text-muted">(Optional) </p>
              <div className="relative w-full mb-22">
                <input
                  type="text"
                  placeholder="Type to search your university..."
                  value={selectedUniversity}
                  onChange={(e) => setSelectedUniversity(e.target.value)}
                  className={inputClass}
                />

                {selectedUniversity && (
                  <ul className="absolute left-0 top-full z-20 w-full max-h-48 overflow-y-auto bg-background border border-border rounded-b-md shadow-lg">
                    {universities
                      .map((u) => {
                        const search = selectedUniversity.toLowerCase();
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
                      .slice(0, 10)
                      .map((u) => (
                        <li
                          key={u.name}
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
          )}

          {activeStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium">
                  Username
                </label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                  placeholder="your_handle"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder="Tell people about you (min 10 chars)"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium">
                  Profile picture (circle)
                </label>
                <div className="p-3 border border-dashed border-border rounded-md bg-background">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="pfp"
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md border border-border hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      Upload PFP
                      <input
                        id="pfp"
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>

                    {croppedFile && (
                      <div className="ml-auto">
                        <img
                          src={URL.createObjectURL(croppedFile)}
                          alt="pfp"
                          className="w-20 h-20 rounded-full border border-border object-cover"
                        />
                      </div>
                    )}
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
                  {isRegistering ? "Creating..." : "Finish Signup"}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupGoogle;
