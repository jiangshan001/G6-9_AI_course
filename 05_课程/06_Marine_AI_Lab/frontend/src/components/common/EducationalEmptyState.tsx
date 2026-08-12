import type { ReactNode } from "react";

import { useI18n } from "../../i18n/I18nProvider";
import { SectionCard } from "./SectionCard";

type Props = {
  title: string;
  introduction: string;
  learningQuestion?: string;
  points?: string[];
  status?: string;
  action?: ReactNode;
};

export function EducationalEmptyState({ title, introduction, learningQuestion, points = [], status, action }: Props) {
  const { t } = useI18n();

  return (
    <SectionCard title={title} description={introduction} action={action} className="educational-empty-card">
      {learningQuestion ? <p className="learning-question">{t("common.learningQuestion", { question: learningQuestion })}</p> : null}
      {points.length ? <ul className="learning-list">{points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
      {status ? <p className="availability-note">{status}</p> : null}
    </SectionCard>
  );
}
