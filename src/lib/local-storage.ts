import type { ZodType } from "zod";
import type { StorageReadResult, StorageWriteResult } from "@/types/common";

function isBrowserStorageAvailable(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const probeKey = "__storage_probe__";
    window.localStorage.setItem(probeKey, "1");
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function readValidatedStorage<T>(
  storageKey: string,
  schema: ZodType<T>,
): StorageReadResult<T> {
  if (!isBrowserStorageAvailable()) {
    return {
      status: "unavailable",
      data: null,
      errorMessage: "Browser storage is unavailable in this environment.",
    };
  }

  try {
    const rawValue = window.localStorage.getItem(storageKey);
    if (rawValue === null) {
      return {
        status: "empty",
        data: null,
        errorMessage: null,
      };
    }

    const parsedJson: unknown = JSON.parse(rawValue);
    const validation = schema.safeParse(parsedJson);

    if (!validation.success) {
      return {
        status: "corrupted",
        data: null,
        errorMessage:
          "Saved training data was invalid and has been reset to defaults.",
      };
    }

    return {
      status: "ok",
      data: validation.data,
      errorMessage: null,
    };
  } catch {
    return {
      status: "corrupted",
      data: null,
      errorMessage:
        "Saved training data could not be read and has been reset to defaults.",
    };
  }
}

export function writeValidatedStorage<T>(
  storageKey: string,
  value: T,
  schema: ZodType<T>,
): StorageWriteResult {
  if (!isBrowserStorageAvailable()) {
    return {
      isOk: false,
      errorMessage: "Browser storage is unavailable, so changes could not be saved.",
    };
  }

  const validation = schema.safeParse(value);
  if (!validation.success) {
    return {
      isOk: false,
      errorMessage: "Training data failed validation before saving.",
    };
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(validation.data));
    return {
      isOk: true,
      errorMessage: null,
    };
  } catch {
    return {
      isOk: false,
      errorMessage:
        "Browser storage is full or blocked. Free up storage space and try again.",
    };
  }
}

export function removeStorageKey(storageKey: string): StorageWriteResult {
  if (!isBrowserStorageAvailable()) {
    return {
      isOk: false,
      errorMessage: "Browser storage is unavailable.",
    };
  }

  try {
    window.localStorage.removeItem(storageKey);
    return {
      isOk: true,
      errorMessage: null,
    };
  } catch {
    return {
      isOk: false,
      errorMessage: "Could not clear browser storage.",
    };
  }
}
