import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Plus, Upload, ShieldCheck, ArrowRight } from 'lucide-react';
import { DearlyLogo } from '../components/common/DearlyLogo';
import { AvatarBadge } from '../components/common/AvatarBadge';
import { PageTransition } from '../components/common/PageTransition';
import { useVault } from '../context/VaultContext';

export function DiarySelectPage() {
  const navigate = useNavigate();
  const { profiles, profilesLoading, importEncryptedBackup } = useVault();
  const fileInputRef = useRef(null);
  const [importMessage, setImportMessage] = useState('');
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportMessage('');
    setImporting(true);
    try {
      const text = await file.text();
      const restored = await importEncryptedBackup(text);
      setImportMessage(
        `Restored "${restored.username}". Select it above and enter its password to unlock.`
      );
    } catch (err) {
      setImportError(err.message || 'Unable to import this backup file.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <DearlyLogo to="/" size="md" />
          <div className="flex items-center gap-4">
            <Link
              to="/privacy"
              className="text-sm font-medium text-[#96838D] hover:text-[#40333A] transition-colors"
            >
              Privacy
            </Link>
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-medium transition-colors shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              New Diary
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 py-8 flex flex-col justify-center">
          <div className="text-center max-w-xl mx-auto space-y-2.5 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#F4B8C8]/60 text-xs font-medium text-[#96838D]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D9799A]" />
              Independent Encrypted Vaults
            </span>
            <h1 className="text-4xl font-display font-semibold text-[#40333A]">
              Choose Whose Diary to Open
            </h1>
            <p className="text-sm text-[#96838D] leading-relaxed">
              Each diary stays completely locked until its owner enters their personal
              password. No private entries or previews are shown here.
            </p>
          </div>

          {profilesLoading ? (
            <div className="dearly-card p-10 text-center text-sm text-[#96838D]">
              Checking local diary vaults...
            </div>
          ) : profiles.length === 0 ? (
            <div className="dearly-card p-8 sm:p-12 text-center max-w-lg mx-auto space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/70 flex items-center justify-center">
                <Lock className="w-6 h-6 text-[#D9799A]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                  No Diary Vaults Yet
                </h2>
                <p className="text-sm text-[#96838D]">
                  Create your first personal diary, or restore an encrypted{' '}
                  <code className="text-xs bg-[#FFF1F5] px-1.5 py-0.5 rounded">.dearly</code>{' '}
                  backup file.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <Link
                  to="/create"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-colors"
                >
                  Create Personal Diary
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {profiles.map((profile, idx) => (
                <motion.button
                  key={profile.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate(`/unlock/${profile.id}`)}
                  className="dearly-card p-6 text-left flex items-center justify-between gap-4 hover:border-[#D9799A]/70 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <AvatarBadge
                      username={profile.username}
                      avatarId={profile.avatarId}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h2 className="text-2xl font-display font-semibold text-[#40333A] truncate">
                        {profile.username}
                      </h2>
                      <p className="text-xs text-[#96838D] mt-0.5 flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-[#D9799A]" />
                        Locked vault • Created{' '}
                        {new Date(profile.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#FFF1F5] group-hover:bg-[#FCE4EC] flex items-center justify-center text-[#D9799A] shrink-0 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </motion.button>
              ))}

              {/* Create another profile card */}
              <Link
                to="/create"
                className="rounded-3xl border border-dashed border-[#F4B8C8] bg-white/60 hover:bg-white p-6 flex items-center gap-4 text-left transition-all group"
              >
                <span className="w-14 h-14 rounded-full bg-[#FFF1F5] group-hover:bg-[#FCE4EC] flex items-center justify-center text-[#D9799A] shrink-0 transition-colors">
                  <Plus className="w-6 h-6" />
                </span>
                <div>
                  <h2 className="text-xl font-display font-semibold text-[#40333A]">
                    Add Another Diary
                  </h2>
                  <p className="text-xs text-[#96838D] mt-0.5">
                    Create a separate vault with its own password
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Restore backup option */}
          <div className="mt-8 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".dearly,.json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#F4B8C8]/70 hover:bg-[#FFF1F5] text-xs font-medium text-[#6D5A64] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D9799A]" />
              {importing ? 'Restoring encrypted backup...' : 'Restore from Encrypted Backup (.dearly)'}
            </button>

            {importMessage && (
              <p className="text-xs text-[#4D6E60] bg-[#F4F8F6] border border-[#C8DDD3] rounded-xl px-4 py-2.5 max-w-md mx-auto">
                {importMessage}
              </p>
            )}
            {importError && (
              <p className="text-xs text-[#B4466B] bg-[#FFF1F5] border border-[#F4B8C8] rounded-xl px-4 py-2.5 max-w-md mx-auto">
                {importError}
              </p>
            )}
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
