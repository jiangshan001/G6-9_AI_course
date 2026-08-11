import { api } from "../../services/api";
import type { ErrorItem } from "../../types/api";

type Props = { item: ErrorItem };

export function LabelOverlay({ item }: Props) {
  const boxes = [
    ...item.ground_truth.map((label) => ({ ...label, color: "#50dbd2", prefix: "GT" })),
    ...item.predictions.map((label) => ({ ...label, color: "#ffb373", prefix: "P" })),
  ];
  return (
    <figure className="label-overlay">
      <img src={api.assetUrl(item.image_url)} alt={`Error analysis sample ${item.filename}`} />
      <svg viewBox={`0 0 ${item.image_width} ${item.image_height}`} preserveAspectRatio="none" aria-label="Ground truth and model prediction boxes">
        {boxes.map((label, index) => {
          const [x1, y1, x2, y2] = label.box;
          return <g key={`${label.prefix}-${index}`}><rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} stroke={label.color} /><text x={x1 + 3} y={Math.max(12, y1 - 4)} fill={label.color}>{label.prefix}: {label.class_name}</text></g>;
        })}
      </svg>
      <figcaption><span><i className="legend-dot legend-dot--gt" />Ground Truth</span><span><i className="legend-dot legend-dot--prediction" />Model Prediction</span></figcaption>
    </figure>
  );
}
