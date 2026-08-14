import { Lightbulb, PencilLine } from "lucide-react";

export function HypothesisEditor({ value, onChange, experimentId }: { value: string; onChange: (value: string) => void; experimentId?: string }) {
  return (
    <section className="hypothesis-editor">
      <div className="hypothesis-editor__heading"><Lightbulb size={18} /><div><strong>Hypothesis</strong><span>{experimentId ? `Saved with ${experimentId.toUpperCase()}` : "Saved with the next experiment"}</span></div><PencilLine size={16} /></div>
      <label>
        <span>What do you think will happen?</span>
        <textarea maxLength={500} placeholder="For example: A larger training subset may help the model recognise less common marine debris." value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
      <small>{value.length}/500. Your note stays with this experiment for Compare Lab and Error Detective.</small>
    </section>
  );
}
