import { useEffect, useState } from "react";

import { translateCurrent } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { Experiment } from "../types/api";

export function useExperimentDetail(experimentId?: string) {
  const [data, setData] = useState<Experiment>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    if (!experimentId) { setData(undefined); return; }
    setData(undefined);
    setError(undefined);
    void api.experiment(experimentId).then((result) => {
      if (active) setData(result);
    }).catch((requestError: unknown) => {
      if (active) setError(requestError instanceof Error ? requestError.message : translateCurrent("compare.experimentReadError"));
    });
    return () => { active = false; };
  }, [experimentId]);

  return { data, error };
}
