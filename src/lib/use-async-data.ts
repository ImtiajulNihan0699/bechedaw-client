"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

import { getErrorMessage } from "@/lib/api-client";

type Loaded<T> = {
  key: string;
  data: T | null;
  error: string | null;
};

/**
 * Loads data for a key and re-loads whenever that key changes.
 *
 * `loading` is derived by comparing the key the data was stored under with the
 * key being asked for now, so nothing calls setState while the effect is
 * running -- a dependency change flips the component into its loading state by
 * itself.
 *
 * Pass a `key` built from everything the request depends on: filters, page
 * number, ids. The loader is wrapped in useEffectEvent so the effect always
 * calls the latest one without re-running when it is recreated.
 */
export function useAsyncData<T>(key: string, loader: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T>>({
    key: "",
    data: null,
    error: null,
  });

  const requestKey = `${attempt}:${key}`;

  const run = useEffectEvent(async (currentKey: string) => {
    try {
      const data = await loader();

      return { key: currentKey, data, error: null } satisfies Loaded<T>;
    } catch (cause) {
      return {
        key: currentKey,
        data: null,
        error: getErrorMessage(cause),
      } satisfies Loaded<T>;
    }
  });

  useEffect(() => {
    let active = true;

    void run(requestKey).then((result) => {
      if (active) setLoaded(result);
    });

    return () => {
      active = false;
    };
  }, [requestKey]);

  const settled = loaded.key === requestKey;

  return {
    data: settled ? loaded.data : null,
    error: settled ? loaded.error : null,
    loading: !settled,
    reload: useCallback(() => setAttempt((value) => value + 1), []),
  };
}
