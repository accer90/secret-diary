import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Database, HardDrive, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { DearlyLogo } from '../components/common/DearlyLogo';
import { PageTransition } from '../components/common/PageTransition';
import { useVault } from '../context/VaultContext';

export function PrivacyPage() {
  const { isUnlocked } = useVault();

  const sections = [
    {
      icon: HardDrive,
      title: '100% Local Browser Storage',
      body: 'Although Dearly is delivered as a static website, none of your diary entries, photos, or passwords ever leave your device. Everything is saved directly inside your browser’s IndexedDB database.',
    },
    {
      icon: KeyRound,
      title: 'Password-Derived Encryption (PBKDF2 + AES-256-GCM)',
      body: 'Your password is never saved in plaintext or LocalStorage. Each time you unlock, Web Crypto derives a 256-bit AES-GCM key from your password and a unique cryptographic salt using 310,000 PBKDF2-SHA256 iterations.',
    },
    {
      icon: Lock,
      title: 'Independent Vaults for Two People',
      body: 'Every diary profile has its own random salt, verification payload, and isolated entries and memories. No one can read another person’s diary without their password, and refreshing the page always locks the vault.',
    },
    {
      icon: Database,
      title: 'Backups & Device Limitations',
      body: 'Because your diary lives in this browser on this device, clearing browser site data or losing your device will remove local entries unless you export an encrypted .dearly backup from Settings. And because there is no backdoor, forgotten passwords cannot be recovered.',
    },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <DearlyLogo to="/" size="md" />
          <Link
            to={isUnlocked ? '/app/settings' : '/'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#96838D] hover:text-[#40333A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {isUnlocked ? 'Back to Settings' : 'Back home'}
          </Link>
        </header>

        <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 pb-16 pt-4 space-y-8">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#F4B8C8]/60 text-xs font-medium text-[#D9799A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy Architecture
            </span>
            <h1 className="text-4xl font-display font-semibold text-[#40333A]">
              How Dearly Protects Your Secrets
            </h1>
            <p className="text-sm text-[#96838D] max-w-xl mx-auto leading-relaxed">
              No accounts, no cloud database, no analytics, and no backdoors. Just
              genuine client-side cryptography between you and your browser.
            </p>
          </div>

          <div className="grid gap-4">
            {sections.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="dearly-card p-6 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#D9799A]" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-display font-semibold text-[#40333A]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#6D5A64] leading-relaxed">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
