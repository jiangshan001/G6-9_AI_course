import type { ReactNode } from "react";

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
  return (
    <SectionCard title={title} description={introduction} action={action} className="educational-empty-card">
      {learningQuestion ? <p className="learning-question">Learning question: “{learningQuestion}”</p> : null}
      {points.length ? <ul className="learning-list">{points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
      {status ? <p className="availability-note">{status}</p> : null}
    </SectionCard>
  );
}
