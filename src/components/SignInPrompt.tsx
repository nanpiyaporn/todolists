import React from 'react';
import { CheckSquare, ShieldCheck, Zap, ArrowRight, Loader2, Sparkles } from 'lucide-react';

interface SignInPromptProps {
  onSignIn: () => void;
  isLoading: boolean;
  error?: string | null;
}

export const SignInPrompt: React.FC<SignInPromptProps> = ({ onSignIn, isLoading, error }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-600 text-white font-bold text-2xl shadow-lg shadow-orange-600/25">
          T
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Welcome to TaskFlow
        </h2>
        <p className="mt-2 text-sm text-stone-500 leading-relaxed">
          Sign in with Google to access your real-time collaborative task board, powered securely by Firebase Firestore.
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 text-left">
            {error}
          </div>
        )}

        <div className="mt-8">
          <button
            id="google-sign-in-btn"
            onClick={onSignIn}
            disabled={isLoading}
            className="group relative flex w-full items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm font-bold text-stone-800 shadow-xs transition hover:bg-stone-50 hover:border-stone-300 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-stone-600" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Continue with Google</span>
                <ArrowRight className="ml-auto h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-stone-700" />
              </>
            )}
          </button>
        </div>

        <div className="mt-8 border-t border-stone-100 pt-6">
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="flex items-start gap-2.5 rounded-xl p-2.5 bg-stone-50 border border-stone-100">
              <Zap className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-stone-800">Live Sync</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Instant Firestore sync across all tabs.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl p-2.5 bg-stone-50 border border-stone-100">
              <ShieldCheck className="h-4 w-4 text-orange-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-stone-800">Private & Secure</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Strict isolation for your tasks.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

