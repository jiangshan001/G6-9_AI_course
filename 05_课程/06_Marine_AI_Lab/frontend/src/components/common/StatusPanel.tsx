import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";

type Props = {
  title: string;
  detail?: ReactNode;
  tone?: "info" | "error" | "success";
};

export function StatusPanel({ title, detail, tone = "info" }: Props) {
  const Icon = tone === "error" ? AlertCircle : tone === "success" ? CheckCircle2 : LoaderCircle;
  return (
    <div className={`status-panel ${tone}`}>
      <Icon aria-hidden="true" size={20} />
      <div>
        <strong>{title}</strong>
        {detail ? <p>{detail}</p> : null}
      </div>
    </div>
  );
}
