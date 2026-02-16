import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";

export type Atmosphere =
  | "aurora-violet"
  | "aurora-emerald"
  | "aurora-blue"
  | "aurora-orange"
  | "aurora-rose"
  | "midnight-obsidian"
  | "clean-minimal";

export interface AtmosphereInfo {
  id: Atmosphere;
  name: string;
  color: string;
  description: string;
}

export const ATMOSPHERES: AtmosphereInfo[] = [
  { id: "aurora-violet", name: "Nebula Purple", color: "#a78bfa", description: "Cosmic violet aurora" },
  { id: "aurora-emerald", name: "Forest Green", color: "#34d399", description: "Fresh emerald vibes" },
  { id: "aurora-blue", name: "Ocean Blue", color: "#22d3ee", description: "Deep cyan abyss" },
  { id: "aurora-orange", name: "Sunset Gold", color: "#fb923c", description: "Warm solar glow" },
  { id: "aurora-rose", name: "Cherry Red", color: "#fb7185", description: "Bold crimson rose" },
  { id: "midnight-obsidian", name: "Midnight Dark", color: "#e4e4e7", description: "Pure OLED black" },
  { id: "clean-minimal", name: "Snow White", color: "#18181b", description: "Clean light mode" },
];

type ThemeContextType = {
  atmosphere: Atmosphere;
  changeAtmosphere: (id: Atmosphere) => void;
  isTitanium: boolean;
  atmospheres: AtmosphereInfo[];
};

const ThemeContext = createContext<ThemeContextType>({
  atmosphere: "aurora-violet",
  changeAtmosphere: () => { },
  isTitanium: false,
  atmospheres: ATMOSPHERES,
});

function applyAtmosphere(id: Atmosphere) {
  document.documentElement.setAttribute("data-theme", id);
  document.body.setAttribute("data-theme", id);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [atmosphere, setAtmosphere] = useState<Atmosphere>(() => {
    const stored = localStorage.getItem("feed-atmosphere");
    if (stored && ATMOSPHERES.some(a => a.id === stored)) {
      return stored as Atmosphere;
    }
    return "aurora-violet";
  });

  const changeAtmosphere = useCallback((id: Atmosphere) => {
    setAtmosphere(id);
    localStorage.setItem("feed-atmosphere", id);
    applyAtmosphere(id);
  }, []);

  // Apply on mount
  useEffect(() => {
    applyAtmosphere(atmosphere);
  }, [atmosphere]);

  return (
    <ThemeContext.Provider value={{
      atmosphere,
      changeAtmosphere,
      isTitanium: atmosphere === "clean-minimal",
      atmospheres: ATMOSPHERES,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
