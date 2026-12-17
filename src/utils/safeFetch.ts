/**
 * Utility to safely fetch and parse JSON responses, preventing
 * "Unexpected token '<', '<!doctype ...' is not valid JSON" errors
 * when a server returns HTML (e.g. 502/504 gateway, 404, or SPA fallback).
 */

export async function safeFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  try {
    const res = await fetch(input, init);
    return await safeParseResponse<T>(res);
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      error: err?.message || "Tarmoq bilan aloqa bog'lanmadi. Internetni tekshiring.",
    };
  }
}

export async function safeParseResponse<T = any>(
  res: Response
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  try {
    const text = await res.text();
    const trimmed = text.trim();
    const isHtml = trimmed.startsWith('<') || trimmed.toLowerCase().startsWith('<!doctype');

    if (isHtml) {
      const errorMsg = !res.ok
        ? `Server vaqtincha tayyorlanmoqda (Status: ${res.status}). Iltimos bir necha soniyadan so'ng qayta urinib ko'ring.`
        : `Server kutilmagan javob qaytardi. Iltimos qaytadan urinib ko'ring.`;
      return { ok: false, status: res.status, error: errorMsg };
    }

    if (!trimmed) {
      return { ok: res.ok, status: res.status, data: {} as T };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return {
        ok: false,
        status: res.status,
        error: `Server javobi formati noto'g'ri: ${trimmed.slice(0, 80)}`,
      };
    }

    if (!res.ok) {
      let err = parsed?.error || parsed?.message || `Server xatosi (${res.status})`;
      if (typeof err === 'string' && err.includes('{')) {
        try {
          const start = err.indexOf('{');
          const inner = JSON.parse(err.slice(start));
          if (inner?.error?.message) err = inner.error.message;
        } catch {}
      }
      return { ok: false, status: res.status, error: typeof err === 'string' ? err : JSON.stringify(err) };
    }

    return { ok: true, status: res.status, data: parsed as T };
  } catch (err: any) {
    return {
      ok: false,
      status: res.status,
      error: err?.message || "Javobni tahlil qilishda xatolik yuz berdi",
    };
  }
}
