import { Boxes, Trash2 } from "lucide-react";

import { api } from "../../services/api";
import type { AnnotationBox, ContributionImage, ContributionSubmission } from "../../types/api";
import { AnnotationCanvas } from "./AnnotationCanvas";

export type AnnotationMap = Record<string, AnnotationBox[]>;

type Props = {
  submission: ContributionSubmission;
  selectedId: string;
  annotations: AnnotationMap;
  classes: string[];
  onSelect: (id: string) => void;
  onChange: (imageId: string, boxes: AnnotationBox[]) => void;
};

export function ContributionAnnotation({ submission, selectedId, annotations, classes, onSelect, onChange }: Props) {
  const selected = submission.images.find((image) => image.id === selectedId) ?? submission.images[0];
  if (!selected) return null;
  const boxes = annotations[selected.id] ?? [];
  return (
    <section className="contribution-annotation">
      <aside className="contribution-image-list" aria-label="Uploaded images">
        <div><Boxes size={17} /><strong>Uploaded images</strong><span>{submission.images.length} ready for annotation</span></div>
        {submission.images.map((image) => <button className={image.id === selected.id ? "contribution-thumb is-active" : "contribution-thumb"} key={image.id} type="button" onClick={() => onSelect(image.id)}><img alt={image.filename} decoding="async" loading="lazy" src={api.contributionImage(submission.id, image.id, "thumbnail")} /><span>{image.filename}</span><b>{(annotations[image.id] ?? []).length}</b></button>)}
      </aside>
      <div className="contribution-canvas-panel">
        <div className="contribution-canvas-panel__heading"><div><span>Draw Bounding Boxes</span><strong>{selected.filename}</strong></div><small>{selected.width} × {selected.height} px</small></div>
        <AnnotationCanvas imageUrl={api.contributionImage(submission.id, selected.id, "display")} imageName={selected.filename} boxes={boxes} onChange={(next) => onChange(selected.id, next)} />
      </div>
      <AnnotationInspector image={selected} boxes={boxes} classes={classes} onChange={(next) => onChange(selected.id, next)} />
    </section>
  );
}

function AnnotationInspector({ image, boxes, classes, onChange }: { image: ContributionImage; boxes: AnnotationBox[]; classes: string[]; onChange: (boxes: AnnotationBox[]) => void }) {
  const summary = boxes.reduce<Record<string, number>>((counts, box) => { if (box.class_name) counts[box.class_name] = (counts[box.class_name] ?? 0) + 1; return counts; }, {});
  return (
    <aside className="annotation-inspector">
      <div className="annotation-inspector__heading"><span>Select Class</span><strong>{boxes.length} boxes</strong></div>
      {!boxes.length ? <p className="annotation-empty">Drag on the image to draw the first box.</p> : null}
      <div className="annotation-box-list">
        {boxes.map((box, index) => <article key={box.id ?? index}><div><strong>Box {index + 1}</strong><small>{Math.round(box.width * image.width)} × {Math.round(box.height * image.height)} px</small></div><select aria-label={`Class for box ${index + 1}`} value={box.class_name ?? ""} onChange={(event) => onChange(boxes.map((item) => item.id === box.id ? { ...item, class_name: event.target.value } : item))}><option value="">Select class</option>{classes.map((name) => <option key={name} value={name}>{name}</option>)}</select><button aria-label={`Delete box ${index + 1}`} type="button" onClick={() => onChange(boxes.filter((item) => item.id !== box.id))}><Trash2 size={15} /></button></article>)}
      </div>
      <div className="annotation-summary"><span>Annotation summary</span>{classes.map((name) => <div key={name}><strong>{name}</strong><span>{summary[name] ?? 0}</span></div>)}</div>
    </aside>
  );
}
