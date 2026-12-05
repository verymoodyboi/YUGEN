import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { useTheme, type Theme } from "../contexts/ThemeContext";

const OPTIONS: { value: Theme; label: string; Icon: typeof FiSun }[] = [
  { value: "system", label: "System", Icon: FiMonitor },
  { value: "light", label: "Light", Icon: FiSun },
  { value: "dark", label: "Dark", Icon: FiMoon },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Appearance"
      className="inline-flex w-full rounded-md border border-border bg-background p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const selected = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`flex flex-1 items-center justify-center rounded p-1.5 transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                selected
                  ? "bg-brand-soft text-brand"
                  : "text-muted hover:text-foreground"
              }`}
          >
            <Icon size={16} />
          </button>
        );
      })}
    </div>
  );
}
