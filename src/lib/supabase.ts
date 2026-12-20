import { createClient, SupabaseClient } from '@supabase/supabase-js';

const normalizeEnv = (value?: string) => {
  const trimmed = (value || '').trim().replace(/^["']+|["']+$/g, '').trim();
  if (
    !trimmed ||
    trimmed === 'undefined' ||
    trimmed === 'null' ||
    trimmed.includes('YOUR_PROJECT_REF') ||
    trimmed.startsWith('YOUR_SUPABASE_')
  ) {
    return '';
  }
  return trimmed;
};

const normalizeSupabaseUrl = (rawValue?: string) => {
  const clean = normalizeEnv(rawValue);
  if (!clean) return '';

  const withProtocol = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }

    // Handle pasted Supabase Studio dashboard URL: https://supabase.com/dashboard/project/<ref>
    if (parsed.hostname === 'supabase.com') {
      const match = parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9-]+)/i);
      if (match?.[1]) {
        return `https://${match[1]}.supabase.co`;
      }
    }

    // Hosted Supabase project URLs always use the bare origin (no /rest/v1 or subpaths)
    if (
      parsed.hostname.endsWith('.supabase.co') ||
      parsed.hostname.endsWith('.supabase.in')
    ) {
      return parsed.origin;
    }

    // Custom domain / reverse proxy: strip accidental API service suffixes & trailing slashes
    const cleanPath = parsed.pathname
      .replace(/\/(rest|auth|storage|functions|graphql)\/v1(\/.*)?$/i, '')
      .replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return '';
  }
};

export interface RecoveryUrlSnapshot {
  isResetRoute: boolean;
  hasRecoveryType: boolean;
  hasImplicitTokens: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  tokenHash: string | null;
  pkceCode: string | null;
  urlError: string | null;
  urlErrorCode: string | null;
  shouldTreatAsRecovery: boolean;
}

const parseHashParams = (rawHash: string): URLSearchParams => {
  const trimmed = (rawHash || '').replace(/^#/, '');
  if (!trimmed) return new URLSearchParams();
  // Support both "#access_token=...&type=recovery" and "#/reset-password?access_token=...&type=recovery"
  const qIndex = trimmed.indexOf('?');
  if (trimmed.startsWith('/')) {
    return qIndex >= 0 ? new URLSearchParams(trimmed.slice(qIndex + 1)) : new URLSearchParams();
  }
  return new URLSearchParams(trimmed);
};

const readInitialRecoverySnapshot = (): RecoveryUrlSnapshot => {
  if (typeof window === 'undefined') {
    return {
      isResetRoute: false,
      hasRecoveryType: false,
      hasImplicitTokens: false,
      accessToken: null,
      refreshToken: null,
      tokenHash: null,
      pkceCode: null,
      urlError: null,
      urlErrorCode: null,
      shouldTreatAsRecovery: false,
    };
  }

  const pathname = window.location.pathname || '/';
  const rawHash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search || '');
  const hashParams = parseHashParams(rawHash);

  const isResetRoute =
    /\/reset-password\/?$/i.test(pathname) ||
    rawHash === '#/reset-password' ||
    rawHash.startsWith('#/reset-password?') ||
    rawHash.startsWith('#/reset-password/');

  const hashType = (hashParams.get('type') || '').toLowerCase();
  const queryType = (searchParams.get('type') || '').toLowerCase();
  const hasRecoveryType = hashType === 'recovery' || queryType === 'recovery';

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  const hasImplicitTokens = Boolean(accessToken && refreshToken);
  const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash');
  const pkceCode = searchParams.get('code');

  const urlErrorCode = hashParams.get('error_code') || searchParams.get('error_code');
  const rawErrorDesc =
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error') ||
    searchParams.get('error');
  const urlError = rawErrorDesc ? decodeURIComponent(rawErrorDesc.replace(/\+/g, ' ')) : null;

  const shouldTreatAsRecovery = Boolean(
    isResetRoute ||
      (hasRecoveryType && (hasImplicitTokens || tokenHash)) ||
      (hasRecoveryType && urlError) ||
      (urlError && (isResetRoute || urlErrorCode === 'otp_expired')) ||
      (pkceCode && isResetRoute)
  );

  return {
    isResetRoute,
    hasRecoveryType,
    hasImplicitTokens,
    accessToken,
    refreshToken,
    tokenHash,
    pkceCode,
    urlError,
    urlErrorCode,
    shouldTreatAsRecovery,
  };
};

// Capture recovery parameters synchronously BEFORE createClient() consumes/strips them from the URL
export const initialRecoverySnapshot: RecoveryUrlSnapshot = readInitialRecoverySnapshot();

export const getPasswordResetRedirectUrl = (): string => {
  if (typeof window === 'undefined') return '/reset-password';
  const origin = window.location.origin;
  const pathname = (window.location.pathname || '/').replace(/\/+$/, '') || '/';

  // Root-hosted sites (Vercel, custom domain, localhost dev) use clean /reset-password route
  if (pathname === '/' || /^\/reset-password$/i.test(pathname)) {
    return `${origin}/reset-password`;
  }

  // Subpath-hosted sites (e.g. GitHub Pages /DX-Store) use hash route to avoid 404
  return `${origin}${pathname}/#/reset-password`;
};

export const clearRecoveryParamsFromUrl = (targetPath?: string) => {
  if (typeof window === 'undefined') return;
  try {
    const cleanPath = targetPath ?? window.location.pathname;
    const isSubpathHash = window.location.hash.startsWith('#/reset-password');
    const nextUrl = isSubpathHash ? `${window.location.pathname}#/reset-password` : cleanPath;
    if (
      window.location.search.includes('code=') ||
      window.location.search.includes('token_hash=') ||
      window.location.search.includes('type=recovery') ||
      window.location.search.includes('error=') ||
      window.location.search.includes('error_code=') ||
      window.location.hash.includes('access_token=') ||
      window.location.hash.includes('type=recovery') ||
      window.location.hash.includes('error=') ||
      window.location.hash.includes('error_code=')
    ) {
      window.history.replaceState(null, '', nextUrl);
    }
  } catch {}
};

const supabaseUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = normalizeEnv(
  import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

export const SUPABASE_STORAGE_BUCKET = 'product-images';
export const SUPABASE_PAYMENT_BUCKET = 'payment-screenshots';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https?:\/\//i.test(supabaseUrl)
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Early auth listener attached immediately after createClient() so PASSWORD_RECOVERY
// is never missed if Supabase emits it before React mounts StoreProvider.
let earlyPasswordRecoverySeen = false;
let earlyRecoverySessionEmail: string | null = null;
let otpVerifyPromise: Promise<{ email: string | null; error: string | null }> | null = null;

if (supabase) {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      earlyPasswordRecoverySeen = true;
      earlyRecoverySessionEmail = session?.user?.email || null;
    }
  });
}

export const didSeeEarlyPasswordRecovery = () => earlyPasswordRecoverySeen;
export const getEarlyRecoveryEmail = () => earlyRecoverySessionEmail;
export const resetEarlyPasswordRecoveryFlag = () => {
  earlyPasswordRecoverySeen = false;
  earlyRecoverySessionEmail = null;
};

// Deduplicated OTP recovery verification (safe under React StrictMode double-effects)
export const verifyRecoveryTokenHashOnce = (
  tokenHash: string
): Promise<{ email: string | null; error: string | null }> => {
  if (!supabase) {
    return Promise.resolve({ email: null, error: 'Supabase is not configured.' });
  }
  if (!otpVerifyPromise) {
    otpVerifyPromise = supabase.auth
      .verifyOtp({ token_hash: tokenHash, type: 'recovery' })
      .then(({ data, error }) => {
        if (error) {
          return { email: null, error: error.message || 'Recovery link is invalid or expired.' };
        }
        earlyPasswordRecoverySeen = true;
        earlyRecoverySessionEmail = data?.user?.email || null;
        return { email: data?.user?.email || null, error: null };
      })
      .catch((err: any) => ({
        email: null,
        error: err?.message || 'Unable to verify recovery link.',
      }));
  }
  return otpVerifyPromise;
};
