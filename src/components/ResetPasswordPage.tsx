import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  Lock,
  KeyRound,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

interface ResetPasswordPageProps {
  onBackToStore: () => void;
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({
  onBackToStore,
  onOpenAdminLogin,
  onOpenAdminPanel,
}) => {
  const {
    settings,
    recoveryStatus,
    recoveryError,
    recoveryEmail,
    isAdminAuthenticated,
    requestAdminPasswordReset,
    completePasswordRecovery,
    cancelPasswordRecovery,
  } = useStore();

  const [email, setEmail] = useState(recoveryEmail || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);

  const storeName = settings.store?.name || 'DX STORE';

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (newPassword.length < 8) {
      setFormError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('New passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await completePasswordRecovery(newPassword, confirmPassword);
    setIsSubmitting(false);

    if (!res.success) {
      setFormError(res.error || 'Could not update password. Please try again.');
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
  };

  const handleRequestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setRequestSuccess(null);

    const targetEmail = email.trim();
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setFormError('Please enter a valid admin email address.');
      return;
    }

    setIsSubmitting(true);
    const res = await requestAdminPasswordReset(targetEmail);
    setIsSubmitting(false);

    if (res.success) {
      setRequestSuccess(
        res.message ||
          'If this email is registered, a password reset link has been sent. Open it from your inbox to set a new password.'
      );
    } else {
      setFormError(res.error || 'Unable to send password reset email right now.');
    }
  };

  const handleBackHome = async () => {
    await cancelPasswordRecovery();
    onBackToStore();
  };

  const isRateLimitedError = (msg?: string | null) =>
    Boolean(msg && /rate limit|too many|wait/i.test(msg));

  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const passwordTooShort = newPassword.length > 0 && newPassword.length < 8;

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col justify-between">
      {/* Simple Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackHome}
            className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[#f85606] text-white flex items-center justify-center shadow-sm shadow-[#f85606]/25">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="block text-base font-black tracking-tight text-slate-900 leading-none">
                {storeName}
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5">
                Admin Account Recovery
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleBackHome}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </button>
        </div>
      </header>

      {/* Main Centered Recovery Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-xl bg-[#fff2eb] text-[#f85606] flex items-center justify-center shrink-0">
              {recoveryStatus === 'success' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {recoveryStatus === 'verifying'
                  ? 'Verifying Recovery Link'
                  : recoveryStatus === 'ready'
                  ? 'Set New Admin Password'
                  : recoveryStatus === 'success'
                  ? 'Password Updated'
                  : recoveryStatus === 'invalid'
                  ? 'Recovery Link Unavailable'
                  : 'Reset Admin Password'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {recoveryStatus === 'verifying'
                  ? 'Please wait while we verify your secure link...'
                  : recoveryStatus === 'ready'
                  ? recoveryEmail
                    ? `Recovering account: ${recoveryEmail}`
                    : 'No old password required — choose a new password below.'
                  : recoveryStatus === 'success'
                  ? 'Your Supabase Auth password has been updated.'
                  : recoveryStatus === 'invalid'
                  ? 'This link may have expired or already been used.'
                  : 'Enter your registered Admin email to receive a reset link.'}
              </p>
            </div>
          </div>

          {/* STATE 1: Verifying */}
          {recoveryStatus === 'verifying' && (
            <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-[#f85606] animate-spin" />
              <p className="text-sm font-semibold text-slate-700">
                Validating your recovery session...
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                This usually takes a moment. Please keep this page open.
              </p>
            </div>
          )}

          {/* STATE 2: Valid recovery session -> New Password form (no old password required!) */}
          {recoveryStatus === 'ready' && (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={e => {
                      setNewPassword(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Enter new password (min 8 characters)"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#f85606]"
                    required
                    minLength={8}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(v => !v)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordTooShort && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    Must be at least 8 characters long.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={e => {
                      setConfirmPassword(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Re-enter new password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#f85606]"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(v => !v)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {confirmPassword.length > 0 && (
                  <p
                    className={`text-[11px] mt-1 font-medium ${
                      passwordsMatch ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {passwordsMatch ? 'Passwords match.' : 'Passwords do not match.'}
                  </p>
                )}
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || newPassword.length < 8 || !passwordsMatch}
                className="w-full h-11 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Updating Password...' : 'Save New Password'}</span>
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                Your existing Super Admin role and permissions are preserved automatically.
              </p>
            </form>
          )}

          {/* STATE 3: Password updated successfully */}
          {recoveryStatus === 'success' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <p className="font-bold text-sm text-emerald-900">
                  Your password has been updated!
                </p>
                <p>
                  {isAdminAuthenticated
                    ? 'You are verified and signed in with your existing Admin permissions.'
                    : 'Your Supabase Auth password was saved.'}
                </p>
              </div>

              {recoveryError && !isAdminAuthenticated && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{recoveryError}</span>
                </div>
              )}

              {isAdminAuthenticated ? (
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="w-full h-11 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Open Admin Panel</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onBackToStore();
                    onOpenAdminLogin();
                  }}
                  className="w-full h-11 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Go to Admin Login</span>
                </button>
              )}
            </div>
          )}

          {/* STATE 4 & 5: Invalid/Expired OR Direct request form */}
          {(recoveryStatus === 'invalid' || recoveryStatus === 'idle') && (
            <div className="space-y-4">
              {recoveryStatus === 'invalid' && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span className="font-semibold">
                      {recoveryError ||
                        'This password reset link is invalid, expired, or was already used.'}
                    </span>
                  </div>
                  <p className="text-[11px] text-red-700/90 pl-6">
                    Open the latest reset link in the same browser where you requested it, or
                    request a single new link below.
                  </p>
                </div>
              )}

              <form onSubmit={handleRequestLink} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Admin Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Enter your admin email"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#f85606]"
                      required
                    />
                  </div>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                    {isRateLimitedError(formError) && (
                      <p className="text-[11px] text-red-700/90 pl-6">
                        Supabase limits how many recovery emails can be sent per hour. Wait before
                        trying again, or update the password directly in Supabase Dashboard →
                        Authentication → Users.
                      </p>
                    )}
                  </div>
                )}

                {requestSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{requestSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? 'Sending...' : 'Send Reset Link'}</span>
                </button>
              </form>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onBackToStore();
                    onOpenAdminLogin();
                  }}
                  className="font-semibold text-[#f85606] hover:underline cursor-pointer"
                >
                  Remembered password? Sign In
                </button>
                <span className="text-slate-400">One link per hour</span>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-400">
        {storeName} • Secure Admin Password Recovery
      </footer>
    </div>
  );
};
