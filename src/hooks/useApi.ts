"use client";
import { useEffect, useState } from "react";
import { DATA_CHANGED_EVENT, requestJson } from "@/lib/client-api";

/**
 * Ambil data JSON dari API. Data dimuat ulang saat `url`/`revision` berubah
 * atau saat ada perubahan data di halaman (lihat notifyDataChanged).
 */
export function useApi<T>(url: string, revision = 0) {
  const [state, setState] = useState<{ url: string; data?: T; error?: string }>({ url });
  const [changes, setChanges] = useState(0);

  useEffect(() => {
    const refresh = () => {
      setState(s => (s.error ? { url: s.url } : s)); // "Coba lagi" kembali ke status memuat
      setChanges(n => n + 1);
    };
    window.addEventListener(DATA_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, refresh);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    requestJson<T>(url, { signal: controller.signal }).then(data => {
      setState({ url, data });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ url, error: error instanceof Error ? error.message : "Data gagal dimuat." });
    });
    return () => controller.abort();
  }, [url, revision, changes]);

  return state.url === url ? state : { url };
}
