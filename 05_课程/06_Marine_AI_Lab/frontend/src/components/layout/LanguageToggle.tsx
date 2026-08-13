import { Languages } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

export function LanguageToggle() {
  const { language, setLanguage } = useI18n();
  return <button className="icon-toggle" type="button" onClick={() => setLanguage(language === "en" ? "zh" : "en")} title="Switch language"><Languages size={16} /><span>{language === "en" ? "中文" : "EN"}</span></button>;
}
