import { useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

/** Loads data once on mount and exposes loading, error and ready states. */
export function useAsync<T>(load: () => Promise<T>, deps: React.DependencyList = []): AsyncState<T> & { reload: () => void } {
  const [state, setState] = useState<AsyncState<T>>({ status: "loading" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setState({ status: "ready", data }))
      .catch((e: unknown) => active && setState({ status: "error", message: e instanceof Error ? e.message : "Something went wrong." }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  return { ...state, reload: () => { setState({ status: "loading" }); setVersion((v) => v + 1); } };
}
