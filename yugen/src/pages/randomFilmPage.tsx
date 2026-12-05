import React from "react";
import FilmPicker from "../features/explore/components/filmPicker";

export default function RandomFilmPage(): React.JSX.Element {
  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Random Film Picker{" "}
        </h1>
        <p className="text-sm text-muted">Surprise! </p>
      </div>
      <div className="min-h-screen text-foreground py-12">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex items-center justify-between mb-6"></div>
          <FilmPicker />
        </div>
      </div>
    </>
  );
}
