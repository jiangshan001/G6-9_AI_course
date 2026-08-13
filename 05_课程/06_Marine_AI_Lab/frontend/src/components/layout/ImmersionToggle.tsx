import { Waves } from "lucide-react";
import { useImmersion } from "../../app/ImmersionContext";

export function ImmersionToggle() {
  const { immersive, setImmersive, supportsWebGL } = useImmersion();
  if (!supportsWebGL) return null;
  return <button className="icon-toggle" type="button" onClick={() => setImmersive(!immersive)} title="Toggle immersive visuals"><Waves size={16} /><span>{immersive ? "VISUAL ON" : "VISUAL OFF"}</span></button>;
}
