export type StorageStatus = "ok" | "empty" | "corrupted" | "unavailable";

export interface StorageReadResult<T> {
  status: StorageStatus;
  data: T | null;
  errorMessage: string | null;
}

export interface StorageWriteResult {
  isOk: boolean;
  errorMessage: string | null;
}

export interface GlobalBannerMessage {
  id: string;
  severity: "error" | "warning" | "info";
  message: string;
}
