import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

type ImmersionValue = { immersive: boolean; setImmersive: (value: boolean) => void; supportsWebGL: boolean };
const ImmersionContext = createContext<ImmersionValue | undefined>(undefined);

export function ImmersionProvider({ children }: PropsWithChildren) {
  const [immersive, setImmersiveState] = useState(() => localStorage.getItem("marine-ai-immersive") !== "off");
  const supportsWebGL = useMemo(() => {
    try { return Boolean(document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl")); }
    catch { return false; }
  }, []);
  const value = { immersive, setImmersive: (next: boolean) => { localStorage.setItem("marine-ai-immersive", next ? "on" : "off"); setImmersiveState(next); }, supportsWebGL };
  return <ImmersionContext.Provider value={value}>{children}</ImmersionContext.Provider>;
}

export function useImmersion() {
  const context = useContext(ImmersionContext);
  if (!context) throw new Error("useImmersion must be used inside ImmersionProvider.");
  return context;
}
