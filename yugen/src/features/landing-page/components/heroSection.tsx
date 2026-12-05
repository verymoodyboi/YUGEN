import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../../contexts/ThemeContext";

// Logo variants: the dark logo reads on light backgrounds, the light one on dark.
const LOGO_DARK = "https://assets.try-yugen.com/yugen_logo_dark.svg";
const LOGO_LIGHT = "https://assets.try-yugen.com/yugen_logo_light.svg";

const HeroSection: React.FC = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const { offsetWidth, offsetHeight } = currentTarget;

    const x = (clientX / offsetWidth - 0.5) * 20;
    const y = (clientY / offsetHeight - 0.5) * 20;

    setPosition({ x, y });
  };

  const floatingIcons = [
    {
      id: 1,
      top: "9%",
      left: "5%",
      scale: 1.4,
      rotate: -20,
      directionX: 1,
      directionY: 1,
    },
    {
      id: 2,
      top: "10%",
      left: "90%",
      scale: 1.1,
      rotate: 15,
      directionX: -1,
      directionY: 1,
    },
    {
      id: 3,
      top: "70%",
      left: "8%",
      scale: 1.6,
      rotate: 10,
      directionX: 1,
      directionY: -1,
    },
    {
      id: 4,
      top: "70%",
      left: "85%",
      scale: 1.3,
      rotate: -15,
      directionX: -1,
      directionY: -1,
    },
    {
      id: 5,
      top: "5%",
      left: "70%",
      scale: 1.3,
      rotate: -15,
      directionX: 1,
      directionY: 1,
    },
    {
      id: 6,
      top: "5%",
      left: "20%",
      scale: 1.3,
      rotate: 15,
      directionX: -1,
      directionY: 1,
    },
    {
      id: 7,
      top: "30%",
      left: "80%",
      scale: 1.3,
      rotate: -25,
      directionX: 1,
      directionY: -1,
    },
    {
      id: 8,
      top: "40%",
      left: "15%",
      scale: 1.3,
      rotate: -15,
      directionX: -1,
      directionY: -1,
    },
  ];

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative w-full h-screen  flex flex-col items-center justify-center"
    >
      {/* Floating Parallax Icons */}
      {floatingIcons.map((icon) => (
        <div
          key={icon.id}
          className={`
  absolute transition-transform duration-150 ease-out 
  pointer-events-none z-0
  opacity-10 lg:opacity-30
  ${icon.id === 5 || icon.id === 6 ? "hidden lg:block" : ""}
`}
          style={{
            top: icon.top,
            left: icon.left,
            transform: `
              translate(${position.x * 0.3 * icon.directionX}px, 
                        ${position.y * 0.3 * icon.directionY}px)
              scale(${icon.scale})
              rotate(${icon.rotate}deg)
            `,
          }}
        >
          <img
            src={resolvedTheme === "dark" ? LOGO_LIGHT : LOGO_DARK}
            alt="floating icon"
            className="min-w-[100px] min-h-[100px] object-contain "
          />
        </div>
      ))}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div
          style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
          className="transition-transform duration-150 ease-out"
        >
          <img
            alt="Yugen Logo"
            className="w-50 h-auto"
            src="https://assets.try-yugen.com/Kickflip!.gif"
          />
        </div>

        <div className="mt-10 ml-10 mr-10 text-center">
          <p className="text-3xl font-freckle text-foreground tracking-tight">
            Don’t consume, but{" "}
            <span className="text-3xl title text-brand">CURATE.</span> Don’t
            generate, but{" "}
            <span className="text-3xl title text-brand">CREATE.</span>
          </p>
        </div>

        <p className="m-3 text-muted text-lg italic text-center">
          Discover unique stories told by filmmakers around the world, and share
          your stories with the world.
        </p>

        <div className="m-6 flex space-x-4">
          <button
            onClick={() => navigate("/login")}
            className="px-20 py-3 border-2 border-brand rounded-xl 
                     bg-brand text-brand-foreground hover:opacity-90 
                     hover:scale-105 transition font-semibold"
          >
            Start Exploring
          </button>
        </div>
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-[0.07] bg-[url('/grain.png')] bg-repeat"></div>
    </section>
  );
};

export default HeroSection;
