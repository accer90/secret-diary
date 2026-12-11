import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookHeart, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { DearlyLogo } from '../components/common/DearlyLogo';
import { PageTransition } from '../components/common/PageTransition';
import { useVault } from '../context/VaultContext';

export function WelcomePage() {
  const { profiles } = useVault();

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <DearlyLogo to="/" size="md" />
          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/privacy"
              className="text-sm font-medium text-[#96838D] hover:text-[#40333A] transition-colors"
            >
              Privacy
            </Link>
            {profiles.length > 0 && (
              <Link
                to="/diaries"
                className="px-4 py-2 rounded-full text-sm font-medium text-[#40333A] bg-white border border-[#F4B8C8]/70 hover:bg-[#FFF1F5] transition-colors shadow-2xs"
              >
                Open a Diary
              </Link>
            )}
          </nav>
        </header>

        {/* Hero section */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-16 flex flex-col justify-center">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#F4B8C8]/60 text-xs font-medium text-[#96838D] shadow-2xs">
                <Lock className="w-3.5 h-3.5 text-[#D9799A]" />
                Private, encrypted &amp; stored only in your browser
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold text-[#40333A] leading-[1.1]">
                  A little place for everything we{' '}
                  <span className="italic text-[#D9799A] font-medium">
                    never want to forget.
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-[#96838D] max-w-xl leading-relaxed">
                  Dearly is a quiet digital diary and memory vault built for two people.
                  Each of you keeps an independent, password-encrypted journal — completely
                  private, never uploaded anywhere.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <Link
                  to="/create"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Create Personal Diary
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/diaries"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#FCE4EC]/50 text-[#40333A] border border-[#F4B8C8]/80 text-sm font-semibold transition-colors"
                >
                  {profiles.length > 0
                    ? `Unlock Diary (${profiles.length} ${profiles.length === 1 ? 'Vault' : 'Vaults'})`
                    : 'Choose or Restore Diary'}
                </Link>
              </div>

              <div className="pt-4 grid sm:grid-cols-3 gap-4 border-t border-[#F4B8C8]/30">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#40333A]">
                    <Users className="w-4 h-4 text-[#D9799A]" />
                    Two Private Vaults
                  </div>
                  <p className="text-xs text-[#96838D] leading-relaxed">
                    Separate profiles with individual passwords and isolated data.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#40333A]">
                    <ShieldCheck className="w-4 h-4 text-[#D9799A]" />
                    AES-256-GCM
                  </div>
                  <p className="text-xs text-[#96838D] leading-relaxed">
                    Encrypted locally via Web Crypto before saving to IndexedDB.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#40333A]">
                    <BookHeart className="w-4 h-4 text-[#D9799A]" />
                    Memory Vault
                  </div>
                  <p className="text-xs text-[#96838D] leading-relaxed">
                    Write rich entries, track moods, and keep encrypted photos.
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial journal preview card */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="relative dearly-card p-7 sm:p-8 overflow-hidden"
              >
                <div
                  className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(244,184,200,0.28) 0%, rgba(255,255,255,0) 70%)',
                  }}
                />

                <div className="relative space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9799A] bg-[#FFF1F5] px-3 py-1 rounded-full border border-[#F4B8C8]/50">
                      <Sparkles className="w-3.5 h-3.5" />
                      Secret Journal
                    </span>
                    <span className="text-xs text-[#96838D]">Local Vault</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#FFF7FA] border border-[#F4B8C8]/40 space-y-3">
                    <p className="text-xs uppercase tracking-widest text-[#96838D]">
                      Evening Note
                    </p>
                    <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                      “Quiet walks and warm tea”
                    </h2>
                    <p className="text-sm text-[#6D5A64] leading-relaxed">
                      Every word stays sealed behind your personal password. Even on a
                      shared computer, nobody else can open your pages without your key.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#F4B8C8]/45">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#FCE4EC] text-[#A53D65] flex items-center justify-center font-display font-semibold">
                          A
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#40333A]">Her Diary</p>
                          <p className="text-xs text-[#96838D]">Protected by her password</p>
                        </div>
                      </div>
                      <Lock className="w-4 h-4 text-[#D9799A]" />
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#F4B8C8]/45">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#FFF1F5] text-[#8C4D65] flex items-center justify-center font-display font-semibold border border-[#F4B8C8]/60">
                          B
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#40333A]">My Diary</p>
                          <p className="text-xs text-[#96838D]">Protected by my password</p>
                        </div>
                      </div>
                      <Lock className="w-4 h-4 text-[#D9799A]" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 border-t border-[#F4B8C8]/25 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#96838D]">
          <span>Dearly — Local-first personal diary &amp; memory vault.</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-[#40333A] transition-colors">
              Privacy &amp; Encryption
            </Link>
            <Link to="/diaries" className="hover:text-[#40333A] transition-colors">
              Diary Vaults
            </Link>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
