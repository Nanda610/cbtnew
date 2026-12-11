import { isOfflineModeEnabled } from './offlineEngine.ts';

export interface SupabaseConfig {
  projectName: string;
  projectId: string;
  projectUrl: string;
  restUrl: string;
  publicApiKey: string;
  enabled: boolean;
}

export interface SupabaseConnectionStatus {
  reachable: boolean;
  tableReady: boolean;
  statusCode: number;
  message: string;
  lastCheckedAt: string;
}

const SUPABASE_CONFIG_STORAGE_KEY = 'cbt_smp_tka_supabase_config_v1';

export const DEFAULT_SUPABASE_CONFIG: SupabaseConfig = {
  projectName:
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_PROJECT_NAME) ||
    'CBTPROJEK',
  projectId:
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_PROJECT_ID) ||
    'tgkbtvnhqnvejiqxpwea',
  projectUrl:
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_URL) ||
    'https://tgkbtvnhqnvejiqxpwea.supabase.co',
  restUrl:
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_REST_URL) ||
    'https://tgkbtvnhqnvejiqxpwea.supabase.co/rest/v1',
  publicApiKey:
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_PUBLIC_KEY) ||
    'sb_publishable_8avdE6-ByYBnpPmbQ8Aagg_LqW4Qe-f',
  enabled: true,
};

export function normalizeRestUrl(url: string): string {
  const trimmed = (url || '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_SUPABASE_CONFIG.restUrl;
  if (trimmed.endsWith('/rest/v1')) return trimmed;
  return `${trimmed}/rest/v1`;
}

export function getSupabaseConfig(): SupabaseConfig {
  if (typeof window === 'undefined') return DEFAULT_SUPABASE_CONFIG;
  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_SUPABASE_CONFIG;
    const parsed = JSON.parse(raw);
    const restUrl = normalizeRestUrl(parsed.restUrl || parsed.projectUrl || DEFAULT_SUPABASE_CONFIG.restUrl);
    const projectUrl = restUrl.replace(/\/rest\/v1$/, '');
    return {
      projectName: parsed.projectName || DEFAULT_SUPABASE_CONFIG.projectName,
      projectId: parsed.projectId || DEFAULT_SUPABASE_CONFIG.projectId,
      projectUrl,
      restUrl,
      publicApiKey: parsed.publicApiKey || DEFAULT_SUPABASE_CONFIG.publicApiKey,
      enabled: parsed.enabled !== undefined ? Boolean(parsed.enabled) : true,
    };
  } catch {
    return DEFAULT_SUPABASE_CONFIG;
  }
}

export function saveSupabaseConfig(config: Partial<SupabaseConfig>): SupabaseConfig {
  const current = getSupabaseConfig();
  const restUrl = normalizeRestUrl(config.restUrl || config.projectUrl || current.restUrl);
  const projectUrl = restUrl.replace(/\/rest\/v1$/, '');
  const updated: SupabaseConfig = {
    ...current,
    ...config,
    projectUrl,
    restUrl,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SUPABASE_CONFIG_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('cbt:supabase_config_changed', { detail: updated }));
    } catch {}
  }
  return updated;
}

function buildSupabaseHeaders(apiKey: string, extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  // Legacy anon JWT keys start with "eyJ" and also use Authorization: Bearer
  if (apiKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

/**
 * Checks connectivity to the configured Supabase REST v1 endpoint and verifies
 * whether `public.cbt_store` is ready in the schema cache.
 */
export async function checkSupabaseConnection(customConfig?: SupabaseConfig): Promise<SupabaseConnectionStatus> {
  const cfg = customConfig || getSupabaseConfig();
  const nowIso = new Date().toISOString();

  if (!cfg.restUrl || !cfg.publicApiKey) {
    return {
      reachable: false,
      tableReady: false,
      statusCode: 0,
      message: 'URL atau Public API Key Supabase belum diisi.',
      lastCheckedAt: nowIso,
    };
  }

  try {
    const endpoint = `${normalizeRestUrl(cfg.restUrl)}/cbt_store?select=key,updated_at&limit=1`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: buildSupabaseHeaders(cfg.publicApiKey),
    });

    if (response.ok) {
      return {
        reachable: true,
        tableReady: true,
        statusCode: response.status,
        message: `Terhubung ke project ${cfg.projectName} (${cfg.projectId}). Tabel public.cbt_store aktif & siap sinkronisasi.`,
        lastCheckedAt: nowIso,
      };
    }

    const errJson = await response.json().catch(() => ({}));
    const errCode = errJson?.code || '';
    const errMsg = errJson?.message || response.statusText;

    // PGRST205 means Supabase REST API + API Key are 100% valid & authenticated,
    // and the project just needs the initial table creation SQL run once.
    if (errCode === 'PGRST205' || response.status === 404) {
      return {
        reachable: true,
        tableReady: false,
        statusCode: response.status,
        message: `Server Supabase (${cfg.projectName} • ${cfg.projectId}) berhasil terhubung! Jalankan skrip SQL Inisialisasi Tabel satu kali di SQL Editor Supabase untuk mengaktifkan penyimpanan tabel.`,
        lastCheckedAt: nowIso,
      };
    }

    return {
      reachable: false,
      tableReady: false,
      statusCode: response.status,
      message: `Koneksi ditolak (${response.status}): ${errMsg}`,
      lastCheckedAt: nowIso,
    };
  } catch (err: any) {
    return {
      reachable: false,
      tableReady: false,
      statusCode: 0,
      message: `Gagal menghubungi Supabase REST API: ${err?.message || 'Network Error'}`,
      lastCheckedAt: nowIso,
    };
  }
}

/**
 * Upserts a JSON document into `public.cbt_store` on Supabase.
 */
export async function upsertSupabaseDocument(key: string, payload: unknown): Promise<boolean> {
  if (typeof window !== 'undefined' && isOfflineModeEnabled()) return false;
  const cfg = getSupabaseConfig();
  if (!cfg.enabled || !cfg.restUrl || !cfg.publicApiKey) return false;

  try {
    const endpoint = `${normalizeRestUrl(cfg.restUrl)}/cbt_store?on_conflict=key`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildSupabaseHeaders(cfg.publicApiKey, {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        key,
        payload,
        updated_at: new Date().toISOString(),
      }),
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Fetches all key-value documents from `public.cbt_store` on Supabase.
 */
export async function fetchAllSupabaseDocuments(): Promise<Record<string, any> | null> {
  if (typeof window !== 'undefined' && isOfflineModeEnabled()) return null;
  const cfg = getSupabaseConfig();
  if (!cfg.enabled || !cfg.restUrl || !cfg.publicApiKey) return null;

  try {
    const endpoint = `${normalizeRestUrl(cfg.restUrl)}/cbt_store?select=key,payload,updated_at`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: buildSupabaseHeaders(cfg.publicApiKey),
    });

    if (!response.ok) return null;
    const rows = await response.json();
    if (!Array.isArray(rows)) return null;

    const map: Record<string, any> = {};
    for (const row of rows) {
      if (row && typeof row.key === 'string' && row.payload !== undefined) {
        map[row.key] = row.payload;
      }
    }
    return map;
  } catch {
    return null;
  }
}

/**
 * Ready-to-run SQL setup script for Supabase SQL Editor (Project: CBTPROJEK / tgkbtvnhqnvejiqxpwea)
 */
export const SUPABASE_SQL_SETUP_SCRIPT = `-- ============================================================================
-- SKRIP SQL INISIALISASI DATABASE SUPABASE: CBTPROJEK (tgkbtvnhqnvejiqxpwea)
-- Cara Pakai:
-- 1. Buka Supabase Dashboard -> Project CBTPROJEK -> menu "SQL Editor" -> "New query"
--    URL Langsung: https://supabase.com/dashboard/project/tgkbtvnhqnvejiqxpwea/sql/new
-- 2. Tempel (Paste) seluruh skrip SQL ini ke dalam editor yang kosong
-- 3. Klik tombol "Run" (atau tekan Ctrl + Enter)
-- ============================================================================

-- 1. Buat tabel penyimpanan utama CBT (public.cbt_store)
CREATE TABLE IF NOT EXISTS public.cbt_store (
  key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Berikan hak akses tabel ke role API Supabase (anon, authenticated, service_role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.cbt_store TO anon, authenticated, service_role;

-- 3. Aktifkan Row Level Security (RLS) beserta Policy Akses Baca/Tulis
ALTER TABLE public.cbt_store ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read cbt_store" ON public.cbt_store;
CREATE POLICY "Allow public read cbt_store"
  ON public.cbt_store
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public insert cbt_store" ON public.cbt_store;
CREATE POLICY "Allow public insert cbt_store"
  ON public.cbt_store
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update cbt_store" ON public.cbt_store;
CREATE POLICY "Allow public update cbt_store"
  ON public.cbt_store
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete cbt_store" ON public.cbt_store;
CREATE POLICY "Allow public delete cbt_store"
  ON public.cbt_store
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- 4. Isi baris koleksi awal agar tabel tidak kosong (aman dijalankan berulang kali)
INSERT INTO public.cbt_store (key, payload, updated_at)
VALUES
  ('settings', '{}'::jsonb, NOW()),
  ('accounts', '[]'::jsonb, NOW()),
  ('exams', '[]'::jsonb, NOW()),
  ('participants', '[]'::jsonb, NOW()),
  ('questions', '[]'::jsonb, NOW()),
  ('schedule_sessions', '[]'::jsonb, NOW()),
  ('room_proctors', '[]'::jsonb, NOW()),
  ('results', '[]'::jsonb, NOW())
ON CONFLICT (key) DO NOTHING;

-- 5. Segarkan cache schema REST API PostgREST secara instan
NOTIFY pgrst, 'reload schema';

-- 6. Tampilkan hasil verifikasi bahwa tabel sudah siap
SELECT key, updated_at FROM public.cbt_store ORDER BY key;
`;

