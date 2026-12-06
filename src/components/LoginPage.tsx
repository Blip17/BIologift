import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Dna,
  ExternalLink,
  LogIn,
  ShieldCheck,
  Users,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { soundFX } from '../utils/audio';

interface LoginPageProps {
  onGoogleLogin: () => Promise<void>;
  onContinueOffline: () => void;
  authLoading: boolean;
  authError: string;
}

export function LoginPage({
  onGoogleLogin,
  onContinueOffline,
  authLoading,
  authError,
}: LoginPageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const isUnauthorizedDomain = authError.includes('auth/unauthorized-domain');
  const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
  const firebaseAuthSettingsUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

  const handleCopyDomain = async () => {
    if (!currentHost) return;
    try {
      await navigator.clipboard.writeText(currentHost);
      soundFX.click();
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted iframe
    }
  };

  const handleLoginClick = async () => {
    soundFX.click();
    setSubmitting(true);
    try {
      await onGoogleLogin();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Login Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322]/95 p-7 sm:p-9 lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Researcher Access · Cloud Sync &amp; Live Roster
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-slate-50 text-balance sm:text-4xl">
              Sign In to Biology Overdrive
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Sign in with Google to save your genetics and biotechnology mastery to the cloud, appear online in the researcher roster, and watch your friends&apos; live laboratory progress.
            </p>

            <div className="mt-6 space-y-3 border-t border-slate-800 pt-5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>See classmates&apos; names, live Online / Offline status, and active zones.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Dna className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                <span>Sync XP, unlocked zones, and completed labs across devices.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Verified Google authentication protects your private study progress.</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3 border-t border-slate-800 pt-6">
            {authError && isUnauthorizedDomain ? (
              <div className="space-y-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-100">
                <p className="font-semibold text-rose-200">
                  Domain not authorized in Firebase Authentication
                </p>
                <p className="leading-relaxed text-rose-200/90">
                  Add this host to Firebase Console → Authentication → Settings → Authorized domains, then click Sign In again:
                </p>
                {currentHost && (
                  <div className="flex items-center justify-between gap-2 rounded-md border border-rose-400/30 bg-[#070B14]/80 px-2.5 py-2">
                    <code className="truncate font-mono text-[11px] text-cyan-300">
                      {currentHost}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyDomain}
                      className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      {copiedDomain ? (
                        <>
                          <Check className="h-3 w-3 text-lime-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
                <a
                  href={firebaseAuthSettingsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
                >
                  Open Firebase Authorized Domains
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ) : (
              authError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {authError}
                </p>
              )
            )}

            <button
              type="button"
              disabled={authLoading || submitting}
              onClick={handleLoginClick}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              {submitting || authLoading ? 'Connecting to Laboratory...' : 'Sign In with Google'}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onContinueOffline();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              Continue Locally Without Cloud Sync
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Backdrop */}
        <div className="relative min-h-[280px] overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] lg:col-span-6">
          <img
            src="/src/assets/images/hero_biolab_hq_1796545905143.jpg"
            alt="Biology Overdrive futuristic genetics facility"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <p className="text-xs font-medium text-cyan-300">
              UAS Biologi Kelas 9 Semester 1
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-white">
              Real-Time Study Facility &amp; Friends Tracker
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
