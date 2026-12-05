import FilmGlobe from "../features/globe/components/filmGlobe";
import React from "react";
export default function FilmGlobePage(): React.JSX.Element {
  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Yūgen Map</h1>
        <p className="text-sm text-muted">Travel the world with stories.</p>
      </div>
      <div
        className="flex flex-col items-center w-full"
        style={{ height: "calc(100vh - 180px)" }}
      >
        <div
          className="flex-1 w-full max-w-6xl flex items-center justify-center cursor-crosshair relative"
          style={{
            minHeight: 0,
            borderRadius: "0.75rem",
            overflow: "hidden",
            position: "relative",
            background: "transparent",
          }}
        >
          <FilmGlobe />

          <div
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{
              background: `radial-gradient(
        circle at center,
        transparent 40%,
        color-mix(in srgb, var(--background) 20%, transparent) 70%,
        color-mix(in srgb, var(--background) 45%, transparent) 100%
      )`,
              zIndex: 1,
            }}
          />

          <div
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{
              boxShadow:
                "0 0 400px 300px color-mix(in srgb, var(--background) 8%, transparent) inset",
              zIndex: 0,
            }}
          />
        </div>
      </div>
    </>
  );
}
