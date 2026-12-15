import { useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Role-specific versioned keys keep the apps independent, including on web.
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingWrites = useRef(Promise.resolve());
  const canSave = useRef(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const stored: unknown = JSON.parse(raw);
          if (
            !stored ||
            typeof stored !== "object" ||
            !Object.keys(initial as object).every((k) => k in stored)
          )
            throw new Error("Saved data has an unexpected format.");
          setValue(stored as T);
        }
        canSave.current = true;
      })
      .catch(() => {
        if (active)
          setError(
            "Saved data could not be loaded. Showing demo data without overwriting your save. Reload to try again.",
          );
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [key]);
  useEffect(() => {
    if (!ready || !canSave.current) return;
    // Serialize writes so quick taps cannot let an older save overwrite a newer one.
    pendingWrites.current = pendingWrites.current
      .then(() => AsyncStorage.setItem(key, JSON.stringify(value)))
      .catch(() =>
        setError(
          "Changes could not be saved on this device. Keep the app open and try again.",
        ),
      );
  }, [key, value, ready]);
  return { value, setValue, ready, error, dismissError: () => setError(null) };
}
