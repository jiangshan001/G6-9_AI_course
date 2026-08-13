import { useCallback, useEffect, useState } from "react";
import { translateCurrent } from "../i18n/I18nProvider";

type ResourceState<T> = {
  data?: T;
  error?: string;
  loading: boolean;
};

export function useAsyncResource<T>(loader: () => Promise<T>, dependencies: unknown[] = []) {
  const [state, setState] = useState<ResourceState<T>>({ loading: true });
  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: undefined }));
    try {
      setState({ data: await loader(), loading: false });
    } catch (error) {
      setState({ loading: false, error: error instanceof Error ? error.message : translateCurrent("common.unexpectedError") });
    }
  }, dependencies);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}
