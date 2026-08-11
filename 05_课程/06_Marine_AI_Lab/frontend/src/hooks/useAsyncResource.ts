import { useCallback, useEffect, useState } from "react";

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
      setState({ loading: false, error: error instanceof Error ? error.message : "An unexpected error occurred." });
    }
  }, dependencies);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}
