import axios from "axios";
import type { ApiErrorEnvelope } from "@/types/job";

const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server Clipze. Pastikan backend sedang berjalan, lalu coba lagi.";

const STATUS_MESSAGES: Record<number, string> = {
  400: "Permintaan tidak valid. Periksa kembali data yang Anda masukkan.",
  401: "Anda tidak memiliki akses ke sumber daya ini.",
  403: "Akses ke sumber daya ini ditolak.",
  404: "Data yang Anda cari tidak ditemukan.",
  409: "Permintaan bertentangan dengan data yang sudah ada.",
  413: "Ukuran file melebihi batas maksimal yang diizinkan server.",
  415: "Format video tidak didukung. Gunakan MP4, MOV, MKV, WEBM, atau M4V.",
  500: "Terjadi kesalahan pada server Clipze. Silakan coba lagi.",
  503: "Server Clipze sedang tidak tersedia. Silakan coba lagi.",
};

function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as {
    success?: unknown;
    error?: { code?: unknown; message?: unknown };
  };

  return (
    candidate.success === false &&
    typeof candidate.error?.message === "string" &&
    candidate.error.message.trim().length > 0
  );
}

export function isApiErrorStatus(error: unknown, status: number): boolean {
  return axios.isAxiosError(error) && error.response?.status === status;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan saat menghubungi server. Silakan coba lagi.",
): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  if (!error.response) {
    return NETWORK_ERROR_MESSAGE;
  }

  if (isApiErrorEnvelope(error.response.data)) {
    return error.response.data.error.message;
  }

  return STATUS_MESSAGES[error.response.status] ?? fallback;
}
