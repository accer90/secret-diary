import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Lock, ShieldAlert } from 'lucide-react';
import { DearlyLogo } from '../components/common/DearlyLogo';
import { AvatarBadge } from '../components/common/AvatarBadge';
import { PasswordInput } from '../components/common/PasswordInput';
import { PasswordStrength } from '../components/common/PasswordStrength';
import { PageTransition } from '../components/common/PageTransition';
import { AVATAR_STYLES } from '../constants/moods';
import { useVault } from '../context/VaultContext';

export function CreateDiaryPage() {
  const navigate = useNavigate();
  const { createVault, profiles } = useVault();

  const [step, setStep] = useState(1); // 1: Profile, 2: Password Creation
  const [username, setUsername] = useState('');
  const [avatarId, setAvatarId] = useState('rose');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acknowledgedWarning, setAcknowledgedWarning] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleContinueToPassword = (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError('Please enter a name for this diary.');
      return;
    }
    if (trimmed.length > 32) {
      setError('Please keep the diary name under 32 characters.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleCreateDiary = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Those two passwords do not match yet.');
      return;
    }
    if (!acknowledgedWarning) {
      setError(
        'Please confirm you understand there is no password recovery if your password is forgotten.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await createVault({ username, avatarId, password });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create your encrypted diary vault.');
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <DearlyLogo to="/" size="md" />
          <Link
            to={profiles.length > 0 ? '/diaries' : '/'}
            className="text-sm font-medium text-[#96838D] hover:text-[#40333A] transition-colors"
          >
            {profiles.length > 0 ? 'All Diaries' : 'Back home'}
          </Link>
        </header>

        <main className="flex-1 w-full max-w-xl mx-auto px-5 pb-14 flex flex-col justify-center">
          {/* Step progress indicator */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition-colors ${
                  step >= 1
                    ? 'bg-[#D9799A] text-white'
                    : 'bg-white text-[#96838D] border border-[#F4B8C8]'
                }`}
              >
                {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
              </span>
              <span className="text-xs font-medium text-[#40333A]">Diary Profile</span>
            </div>
            <div className="w-10 h-px bg-[#F4B8C8]" />
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition-colors ${
                  step === 2
                    ? 'bg-[#D9799A] text-white'
                    : 'bg-white text-[#96838D] border border-[#F4B8C8]/70'
                }`}
              >
                2
              </span>
              <span
                className={`text-xs font-medium ${
                  step === 2 ? 'text-[#40333A]' : 'text-[#96838D]'
                }`}
              >
                Secret Password
              </span>
            </div>
          </div>

          <div className="dearly-card p-6 sm:p-9">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.form
                  key="step-profile"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.24 }}
                  onSubmit={handleContinueToPassword}
                  className="space-y-6"
                >
                  <div className="text-center space-y-2">
                    <h1 className="text-3xl font-display font-semibold text-[#40333A]">
                      Create Your Personal Diary
                    </h1>
                    <p className="text-sm text-[#96838D]">
                      Every person gets their own private vault with an independent password.
                    </p>
                  </div>

                  <div className="flex justify-center py-2">
                    <AvatarBadge
                      username={username || 'D'}
                      avatarId={avatarId}
                      size="xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="diary-username"
                      className="block text-sm font-medium text-[#40333A]"
                    >
                      Your Name or Diary Title
                    </label>
                    <input
                      id="diary-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g., Clara, Alex, Her Little World..."
                      autoFocus
                      maxLength={32}
                      className="w-full rounded-2xl bg-white px-4 py-3 text-sm text-[#40333A] placeholder-[#B8A5AF] border border-[#F4B8C8]/60 focus:outline-none focus:border-[#D9799A] focus:ring-2 focus:ring-[#FCE4EC]"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="block text-sm font-medium text-[#40333A]">
                      Choose a soft cover tone
                    </span>
                    <div className="grid grid-cols-5 gap-2.5">
                      {AVATAR_STYLES.map((style) => {
                        const selected = avatarId === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setAvatarId(style.id)}
                            title={style.label}
                            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                              selected
                                ? 'border-[#D9799A] bg-[#FFF7FA] shadow-2xs'
                                : 'border-[#F4B8C8]/35 bg-white hover:bg-[#FFF1F5]/60'
                            }`}
                          >
                            <span
                              className="w-7 h-7 rounded-full border"
                              style={{
                                backgroundColor: style.bg,
                                borderColor: style.ring,
                              }}
                            />
                            <span className="text-[11px] text-[#6D5A64] truncate max-w-full">
                              {style.label.split(' ')[1] || style.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-[#B4466B] font-medium bg-[#FFF1F5] px-3.5 py-2.5 rounded-xl border border-[#F4B8C8]/60">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-all shadow-sm cursor-pointer"
                  >
                    Continue to Password
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="step-password"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.24 }}
                  onSubmit={handleCreateDiary}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep(1);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#96838D] hover:text-[#40333A] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Edit profile
                    </button>
                    <span className="text-xs font-medium text-[#D9799A]">
                      {username.trim()}&apos;s Diary
                    </span>
                  </div>

                  <div className="text-center space-y-2 pt-1">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/70 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-[#D9799A]" />
                    </div>
                    <h1 className="text-3xl font-display font-semibold text-[#40333A]">
                      Choose Your Secret Password
                    </h1>
                    <p className="text-sm text-[#96838D]">
                      This password derives your unique AES-256-GCM encryption key locally.
                    </p>
                  </div>

                  <PasswordInput
                    id="create-password"
                    label="Secret Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    autoFocus
                  />

                  <PasswordStrength password={password} />

                  <PasswordInput
                    id="confirm-password"
                    label="Confirm Secret Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your secret password"
                    autoComplete="new-password"
                  />

                  {/* Zero-backdoor honest warning */}
                  <div className="p-4 rounded-2xl bg-[#FFF7FA] border border-[#F4B8C8]/60 space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-[#D9799A] shrink-0 mt-0.5" />
                      <div className="text-xs text-[#6D5A64] leading-relaxed">
                        <strong className="text-[#40333A] block mb-0.5">
                          No master password or password recovery exists
                        </strong>
                        Dearly never stores your password anywhere. If you forget it,
                        existing entries and memories cannot be decrypted by anyone.
                      </div>
                    </div>
                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={acknowledgedWarning}
                        onChange={(e) => setAcknowledgedWarning(e.target.checked)}
                        className="mt-0.5 accent-[#D9799A] rounded"
                      />
                      <span className="text-xs font-medium text-[#40333A]">
                        I understand my password cannot be reset or recovered if lost.
                      </span>
                    </label>
                  </div>

                  {error && (
                    <p className="text-xs text-[#B4466B] font-medium bg-[#FFF1F5] px-3.5 py-2.5 rounded-xl border border-[#F4B8C8]/60">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Encrypting & creating vault...' : 'Create & Open Diary'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
