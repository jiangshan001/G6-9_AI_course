import { useEffect, useState } from "react";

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
      if (active) setError(requestError instanceof Error ? requestError.message : "Could not read this experiment.");
    });
    return () => { active = false; };
  }, [experimentId]);

  return { data, error };
}
