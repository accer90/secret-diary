import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  HardDrive,
  Info,
  KeyRound,
  Lock,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { PasswordInput } from '../components/common/PasswordInput';
import { PasswordStrength } from '../components/common/PasswordStrength';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageTransition } from '../components/common/PageTransition';

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsPage() {
  const navigate = useNavigate();
  const {
    activeProfile,
    entries,
    memories,
    storageStatus,
    lockVault,
    changePassword,
    exportEncryptedBackup,
    importEncryptedBackup,
    deleteCurrentVault,
  } = useVault();

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  // Backup state
  const [backupMessage, setBackupMessage] = useState('');
  const [backupError, setBackupError] = useState('');
  const importRef = useRef(null);

  // Delete profile modal
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (!currentPassword) {
      setPwError('Please enter your current secret password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('Your new passwords do not match.');
      return;
    }

    setChangingPw(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwSuccess(
        'Your password was updated and all diary entries and photos were re-encrypted.'
      );
    } catch (err) {
      setPwError(
        err.name === 'InvalidPasswordError'
          ? 'Current password was incorrect.'
          : err.message || 'Unable to change password.'
      );
    } finally {
      setChangingPw(false);
    }
  };

  const handleExportBackup = async () => {
    setBackupError('');
    setBackupMessage('');
    try {
      const bundle = await exportEncryptedBackup();
      const json = JSON.stringify(bundle, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = (activeProfile?.username || 'diary')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download = `dearly-backup-${safeName}-${new Date()
        .toISOString()
        .slice(0, 10)}.dearly`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupMessage(
        'Encrypted backup downloaded. Keep it safe — it still requires your password to unlock.'
      );
    } catch (err) {
      setBackupError(err.message || 'Unable to export encrypted backup.');
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError('');
    setBackupMessage('');
    try {
      const text = await file.text();
      const importedProfile = await importEncryptedBackup(text);
      setBackupMessage(
        `Encrypted backup for "${importedProfile.username}" imported. Lock this diary and choose it from the Diary Selection screen to unlock.`
      );
    } catch (err) {
      setBackupError(err.message || 'Unable to import backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteProfile = async () => {
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm permanent deletion.');
      return;
    }
    setDeleting(true);
    try {
      await deleteCurrentVault(deletePassword);
      setDeleteOpen(false);
      navigate('/diaries', { replace: true });
    } catch (err) {
      setDeleteError(
        err.name === 'InvalidPasswordError'
          ? 'Incorrect password — deletion cancelled.'
          : err.message || 'Unable to delete diary profile.'
      );
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-display font-semibold text-[#40333A]">
          Settings &amp; Security
        </h1>
        <p className="text-sm text-[#96838D]">
          Manage your vault password, encrypted backups, and local storage.
        </p>
      </div>

      {/* Change Password */}
      <section className="dearly-card p-6 sm:p-7 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center text-[#D9799A] shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-semibold text-[#40333A]">
              Change Secret Password
            </h2>
            <p className="text-xs text-[#96838D] mt-0.5">
              Changing your password derives a new encryption key and re-encrypts all
              existing entries and memories locally.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <PasswordInput
            id="settings-current-pw"
            label="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            autoComplete="current-password"
          />

          <PasswordInput
            id="settings-new-pw"
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />

          <PasswordStrength password={newPassword} />

          <PasswordInput
            id="settings-confirm-pw"
            label="Confirm New Password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            placeholder="Re-enter new password"
            autoComplete="new-password"
          />

          {pwError && (
            <p className="text-xs text-[#B4466B] bg-[#FFF1F5] border border-[#F4B8C8] rounded-xl px-3.5 py-2.5">
              {pwError}
            </p>
          )}
          {pwSuccess && (
            <p className="text-xs text-[#4D6E60] bg-[#F4F8F6] border border-[#C8DDD3] rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {pwSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={changingPw}
            className="px-6 py-2.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {changingPw ? 'Re-encrypting vault...' : 'Update Password'}
          </button>
        </form>
      </section>

      {/* Encrypted Backup Export / Import */}
      <section className="dearly-card p-6 sm:p-7 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center text-[#D9799A] shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-semibold text-[#40333A]">
              Encrypted Vault Backup
            </h2>
            <p className="text-xs text-[#96838D] mt-0.5">
              Export an encrypted <code className="bg-[#FFF1F5] px-1 rounded">.dearly</code>{' '}
              file to keep a personal copy or restore onto another browser. No plaintext
              passwords or unencrypted diary content are ever exported.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Encrypted Backup
          </button>

          <input
            ref={importRef}
            type="file"
            accept=".dearly,.json,application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#FFF1F5] border border-[#F4B8C8]/70 text-xs font-semibold text-[#40333A] transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#D9799A]" />
            Import Encrypted Backup
          </button>
        </div>

        {backupMessage && (
          <p className="text-xs text-[#4D6E60] bg-[#F4F8F6] border border-[#C8DDD3] rounded-xl px-3.5 py-2.5">
            {backupMessage}
          </p>
        )}
        {backupError && (
          <p className="text-xs text-[#B4466B] bg-[#FFF1F5] border border-[#F4B8C8] rounded-xl px-3.5 py-2.5">
            {backupError}
          </p>
        )}
      </section>

      {/* Storage & Session Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="dearly-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <HardDrive className="w-5 h-5 text-[#D9799A]" />
            <h2 className="text-2xl font-display font-semibold text-[#40333A]">
              Local Storage Info
            </h2>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between py-1.5 border-b border-[#F4B8C8]/25">
              <dt className="text-[#96838D]">Storage Engine</dt>
              <dd className="font-medium text-[#40333A]">
                {storageStatus.available ? 'IndexedDB (Active)' : 'Unavailable'}
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#F4B8C8]/25">
              <dt className="text-[#96838D]">Encrypted Entries</dt>
              <dd className="font-medium text-[#40333A]">{entries.length}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#F4B8C8]/25">
              <dt className="text-[#96838D]">Encrypted Memories</dt>
              <dd className="font-medium text-[#40333A]">{memories.length}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-[#96838D]">Origin Storage Used</dt>
              <dd className="font-medium text-[#40333A]">
                {formatBytes(storageStatus.usageBytes)}
                {storageStatus.quotaBytes
                  ? ` of ${formatBytes(storageStatus.quotaBytes)}`
                  : ''}
              </dd>
            </div>
          </dl>
        </section>

        <section className="dearly-card p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-[#D9799A]" />
              <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                About Dearly
              </h2>
            </div>
            <p className="text-xs text-[#6D5A64] leading-relaxed">
              “A little place for everything we never want to forget.” Dearly is a
              local-first encrypted personal diary built with Web Crypto (PBKDF2-SHA256 +
              AES-256-GCM) and IndexedDB.
            </p>
            <Link
              to="/privacy"
              className="inline-block text-xs font-semibold text-[#D9799A] hover:text-[#B4466B] pt-1"
            >
              Read full privacy &amp; encryption guide →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[#F4B8C8]/25">
            <button
              type="button"
              onClick={() => {
                lockVault(activeProfile?.id || null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF1F5] hover:bg-[#FCE4EC] text-xs font-semibold text-[#40333A] cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#D9799A]" />
              Lock Diary Now
            </button>
            <button
              type="button"
              onClick={() => {
                lockVault(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#F4B8C8]/70 hover:bg-[#FFF1F5] text-xs font-semibold text-[#40333A] cursor-pointer"
            >
              Switch Diary Profile
            </button>
          </div>
        </section>
      </div>

      {/* Danger Zone: Delete Diary Profile */}
      <section className="rounded-3xl border border-[#E9AEB6] bg-[#FFF8FA] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#9B424E]">
            <ShieldAlert className="w-4 h-4" />
            <h2 className="text-xl font-display font-semibold">
              Delete This Diary Profile
            </h2>
          </div>
          <p className="text-xs text-[#7A6771] max-w-xl leading-relaxed">
            Permanently erases {activeProfile?.username}&apos;s profile, encrypted
            entries, and encrypted photos from this browser. Other diary profiles are
            not affected.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDeletePassword('');
            setDeleteError('');
            setDeleteOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#B94A6C] hover:bg-[#A13B5A] text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete Diary Profile
        </button>
      </section>

      <ConfirmModal
        open={deleteOpen}
        title={`Delete ${activeProfile?.username}'s diary?`}
        description="This permanently removes this vault and all its entries and photos from IndexedDB. Export an encrypted backup first if you want a copy."
        confirmLabel="Permanently Delete"
        destructive
        loading={deleting}
        onConfirm={handleDeleteProfile}
        onCancel={() => setDeleteOpen(false)}
      >
        <PasswordInput
          id="delete-vault-password"
          label="Confirm with your secret password"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
          placeholder="Enter your secret password"
          error={deleteError}
        />
      </ConfirmModal>
    </PageTransition>
  );
}
