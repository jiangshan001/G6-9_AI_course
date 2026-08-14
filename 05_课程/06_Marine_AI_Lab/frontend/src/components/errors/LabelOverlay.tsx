import { useI18n } from "../../i18n/I18nProvider";
import { api } from "../../services/api";
import type { ErrorItem } from "../../types/api";

type Props = { item: ErrorItem };

const RAW_PREDICTION_DISPLAY_THRESHOLD = 0.10;
const MAX_UNMATCHED_PREDICTIONS = 8;

function predictionKey(prediction: ErrorItem["predictions"][number]) {
  return `${prediction.class_name}:${prediction.confidence}:${prediction.box.join(",")}`;
}

export function displayPredictions(item: ErrorItem) {
  const matchedKeys = new Set(
    item.outcomes.flatMap((outcome) => outcome.outcome !== "false_positive" && outcome.prediction
      ? [predictionKey(outcome.prediction)]
      : []),
  );
  const matched = item.predictions.filter((prediction) => matchedKeys.has(predictionKey(prediction)));
  const unmatched = item.predictions
    .filter((prediction) => !matchedKeys.has(predictionKey(prediction)) && prediction.confidence >= RAW_PREDICTION_DISPLAY_THRESHOLD)
    .sort((first, second) => second.confidence - first.confidence)
    .slice(0, MAX_UNMATCHED_PREDICTIONS);
  return [...matched, ...unmatched];
}

export function LabelOverlay({ item }: Props) {
  const { t } = useI18n();
  const predictions = displayPredictions(item);
  const boxes = [
    ...item.ground_truth.map((label) => ({ ...label, color: "#50dbd2", prefix: "GT" })),
    ...predictions.map((label) => ({ ...label, color: "#ffb373", prefix: "P" })),
  ];
  const hiddenPredictions = item.predictions.length - predictions.length;
  const maxStageWidth = item.image_height > 0 ? Math.round(520 * item.image_width / item.image_height) : undefined;

  return (
    <figure className="label-overlay">
      <div className="label-overlay__stage" style={{ aspectRatio: `${item.image_width} / ${item.image_height}`, maxWidth: maxStageWidth }}>
        <img src={api.assetUrl(item.image_url)} alt={t("errors.imageAlt", { name: item.filename })} />
        <svg viewBox={`0 0 ${item.image_width} ${item.image_height}`} preserveAspectRatio="none" aria-label={t("errors.overlayLabel")}>
          {boxes.map((label, index) => {
            const [x1, y1, x2, y2] = label.box;
            const confidence = "confidence" in label && typeof label.confidence === "number"
              ? ` ${label.confidence.toFixed(2)}`
              : "";
            return (
              <g key={`${label.prefix}-${index}`}>
                <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} stroke={label.color} />
                <text x={x1 + 3} y={Math.max(12, y1 - 4)} fill={label.color}>{label.prefix}: {label.class_name}{confidence}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>
        <span><i className="legend-dot legend-dot--gt" />{t("errors.groundTruth")}</span>
        <span><i className="legend-dot legend-dot--prediction" />{t("errors.modelPrediction")}</span>
        <span>{hiddenPredictions > 0 ? t("errors.hiddenPredictions", { count: hiddenPredictions }) : t("errors.rawDisplayNote")}</span>
      </figcaption>
    </figure>
  );
}
