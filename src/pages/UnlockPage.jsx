import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, HelpCircle, Sparkles } from 'lucide-react';
import { DearlyLogo } from '../components/common/DearlyLogo';
import { LockIllustration } from '../components/common/LockIllustration';
import { PasswordInput } from '../components/common/PasswordInput';
import { AvatarBadge } from '../components/common/AvatarBadge';
import { PageTransition } from '../components/common/PageTransition';
import { useVault } from '../context/VaultContext';

function UnlockForm({ vaultId, profile }) {
  const navigate = useNavigate();
  const { unlockVault } = useVault();

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unlockedAnim, setUnlockedAnim] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('Please enter your secret password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await unlockVault(vaultId, password);
      setPassword('');
      setUnlockedAnim(true);
      setTimeout(() => {
        navigate('/app', { replace: true });
      }, 650);
    } catch (err) {
      setError(
        err.name === 'InvalidPasswordError'
          ? "That password didn't match this diary vault. Please double-check and try again."
          : err.message || 'Unable to unlock this diary vault.'
      );
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      animate={
        unlockedAnim
          ? { scale: 1.03, opacity: 0, y: -12 }
          : { scale: 1, opacity: 1, y: 0 }
      }
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-md dearly-card p-7 sm:p-10 relative"
    >
      <AnimatePresence>
        {unlockedAnim && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-6 text-center"
          >
            <LockIllustration unlocked />
            <p className="text-2xl font-display font-semibold text-[#40333A]">
              Opening your pages...
            </p>
            <p className="text-xs text-[#96838D]">
              Welcome back, {profile?.username}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        <LockIllustration unlocked={unlockedAnim} />

        {profile && (
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1F5] border border-[#F4B8C8]/50">
              <AvatarBadge
                username={profile.username}
                avatarId={profile.avatarId}
                size="sm"
              />
              <span className="text-xs font-semibold text-[#40333A] pr-1">
                {profile.username}&apos;s Diary
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#40333A] pt-1">
              Your little world is waiting.
            </h1>
            <p className="text-sm text-[#96838D]">
              Enter your secret password to unlock your memories.
            </p>
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <PasswordInput
            id="unlock-password"
            label="Secret Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your secret password"
            autoComplete="current-password"
            autoFocus
            disabled={submitting || unlockedAnim}
            error={error}
          />

          <button
            type="submit"
            disabled={submitting || unlockedAnim}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {submitting ? 'Unlocking vault...' : 'Unlock Diary'}
          </button>
        </form>

        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setShowForgotNote((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-[#96838D] hover:text-[#40333A] transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Forgot your password?
          </button>

          <AnimatePresence>
            {showForgotNote && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <p className="mt-3 text-xs text-[#6D5A64] bg-[#FFF7FA] border border-[#F4B8C8]/50 rounded-2xl p-3.5 text-left leading-relaxed">
                  Because Dearly encrypts every diary locally with your password and
                  never stores a master key or recovery copy,{' '}
                  <strong className="text-[#40333A]">
                    encrypted entries cannot be recovered without the original password.
                  </strong>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

export function UnlockPage() {
  const { vaultId } = useParams();
  const { profiles, profilesLoading } = useVault();

  const profile = profiles.find((p) => p.id === vaultId);

  if (!profilesLoading && !profile) {
    return (
      <PageTransition>
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
          <DearlyLogo to="/" size="md" />
          <div className="dearly-card p-8 max-w-md space-y-4">
            <h1 className="text-2xl font-display font-semibold text-[#40333A]">
              Diary Vault Not Found
            </h1>
            <p className="text-sm text-[#96838D]">
              This diary profile is no longer in your local browser storage.
            </p>
            <Link
              to="/diaries"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#D9799A] text-white text-sm font-medium"
            >
              Back to Diaries
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div
        className="min-h-screen flex flex-col relative overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at top center, #FCE4EC 0%, #FFF1F5 45%, #FFFFFF 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(244,184,200,0.45) 0%, rgba(255,241,245,0) 70%)',
          }}
        />

        <header className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <DearlyLogo to="/" size="md" />
          <Link
            to="/diaries"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#96838D] hover:text-[#40333A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Switch diary
          </Link>
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-5 pb-12">
          <UnlockForm key={vaultId} vaultId={vaultId} profile={profile} />
        </main>
      </div>
    </PageTransition>
  );
}
