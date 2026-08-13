import { getExperimentQuestionSummary, getExperimentQuestions, type ExperimentQuestionId } from "../../app/experimentQuestions";
import { useI18n } from "../../i18n/I18nProvider";

export function ExperimentQuestion({ selected, onSelect }: { selected: ExperimentQuestionId; onSelect: (question: ExperimentQuestionId) => void }) {
  const { t } = useI18n();
  const questions = getExperimentQuestions(t);
  const current = getExperimentQuestionSummary(selected, t);

  return (
    <div className="experiment-question">
      <div className="question-options">
        {questions.map((question) => (
          <button type="button" className={selected === question.id ? "question-option active" : "question-option"} key={question.id} onClick={() => onSelect(question.id)}>
            {question.label}
          </button>
        ))}
      </div>
      <div className="question-guidance">
        <span>{t("train.changedVariable")}: <strong>{current.changed}</strong></span>
        <span>{t("train.keepFixed")}: <strong>{current.fixed}</strong></span>
      </div>
    </div>
  );
}
