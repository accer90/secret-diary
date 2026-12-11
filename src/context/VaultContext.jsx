import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BACKUP_FORMAT_VERSION,
  PBKDF2_ITERATIONS,
  base64ToBytes,
  bytesToBase64,
  createVaultVerification,
  decryptBytes,
  decryptJson,
  deriveVaultKey,
  encryptBytes,
  encryptJson,
  generateId,
  generateSalt,
  isWebCryptoAvailable,
  verifyVaultKey,
} from '../services/crypto';
import {
  checkStorageStatus,
  deleteEncryptedEntry,
  deleteEncryptedMemory,
  deleteProfileAndVaultData,
  getProfile,
  importVaultBundle,
  listProfiles,
  listVaultEntries,
  listVaultMemories,
  putEncryptedEntry,
  putEncryptedMemory,
  replaceVaultRekeyedData,
  saveProfile,
} from '../services/db';
import { htmlToPlainText, sanitizeDiaryHtml } from '../services/sanitizer';

const VaultContext = createContext(null);

function toPublicProfileSummary(record) {
  return {
    id: record.id,
    username: record.username,
    avatarId: record.avatarId || 'rose',
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function VaultProvider({ children }) {
  const [profiles, setProfiles] = useState([]);
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [storageStatus, setStorageStatus] = useState({
    available: true,
    usageBytes: 0,
    quotaBytes: 0,
    persisted: false,
    error: null,
  });

  // Active unlocked vault state (strictly in-memory; cleared on refresh or lock)
  const [activeProfile, setActiveProfile] = useState(null);
  const [lastLockedVaultId, setLastLockedVaultId] = useState(null);
  const [entries, setEntries] = useState([]);
  const [memories, setMemories] = useState([]);
  const [preferences, setPreferences] = useState({ sortOrder: 'newest' });
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [saveError, setSaveError] = useState(null);

  const vaultKeyRef = useRef(null);
  const objectUrlsRef = useRef(new Set());
  const retryActionRef = useRef(null);

  const revokeAllObjectUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    objectUrlsRef.current.clear();
  }, []);

  const refreshStorageStatus = useCallback(async () => {
    const status = await checkStorageStatus();
    setStorageStatus(status);
    return status;
  }, []);

  const refreshProfiles = useCallback(async () => {
    setProfilesLoading(true);
    try {
      const records = await listProfiles();
      setProfiles(records.map(toPublicProfileSummary));
    } catch (err) {
      setStorageStatus((prev) => ({
        ...prev,
        available: false,
        error: err.message || 'Unable to load diary profiles from local storage.',
      }));
    } finally {
      setProfilesLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorageStatus();
    refreshProfiles();
    return () => {
      revokeAllObjectUrls();
      vaultKeyRef.current = null;
    };
  }, [refreshProfiles, refreshStorageStatus, revokeAllObjectUrls]);

  const lockVault = useCallback(
    (redirectVaultId = null) => {
      vaultKeyRef.current = null;
      retryActionRef.current = null;
      revokeAllObjectUrls();
      setLastLockedVaultId(redirectVaultId);
      setActiveProfile(null);
      setEntries([]);
      setMemories([]);
      setPreferences({ sortOrder: 'newest' });
      setSaveStatus('idle');
      setSaveError(null);
    },
    [revokeAllObjectUrls]
  );

  const createVault = useCallback(
    async ({ username, avatarId = 'rose', password }) => {
      if (!isWebCryptoAvailable()) {
        throw new Error('Web Crypto encryption is not supported in this browser.');
      }
      const trimmedName = username.trim();
      if (!trimmedName) {
        throw new Error('Please choose a diary name.');
      }
      if (!password || password.length < 8) {
        throw new Error('Please choose a password with at least 8 characters.');
      }

      const vaultId = generateId();
      const salt = generateSalt();
      const iterations = PBKDF2_ITERATIONS;
      const key = await deriveVaultKey(password, salt, iterations);
      const verification = await createVaultVerification(key, vaultId);
      const now = new Date().toISOString();

      const defaultPrefs = { sortOrder: 'newest' };
      const preferencesPayload = await encryptJson(
        key,
        defaultPrefs,
        `dearly-prefs:${vaultId}`
      );

      const profileRecord = {
        id: vaultId,
        username: trimmedName,
        avatarId,
        salt,
        iterations,
        verification,
        preferencesPayload,
        createdAt: now,
        updatedAt: now,
      };

      await saveProfile(profileRecord);
      await refreshProfiles();
      await refreshStorageStatus();

      // Clear any previous unlocked session before opening new vault
      revokeAllObjectUrls();
      vaultKeyRef.current = key;
      setLastLockedVaultId(null);
      setActiveProfile(toPublicProfileSummary(profileRecord));
      setEntries([]);
      setMemories([]);
      setPreferences(defaultPrefs);
      setSaveStatus('saved');
      setSaveError(null);

      return toPublicProfileSummary(profileRecord);
    },
    [refreshProfiles, refreshStorageStatus, revokeAllObjectUrls]
  );

  const unlockVault = useCallback(
    async (vaultId, password) => {
      if (!isWebCryptoAvailable()) {
        throw new Error('Web Crypto encryption is not supported in this browser.');
      }

      const profileRecord = await getProfile(vaultId);
      if (!profileRecord) {
        throw new Error('This diary vault could not be found.');
      }

      const key = await deriveVaultKey(
        password,
        profileRecord.salt,
        profileRecord.iterations || PBKDF2_ITERATIONS
      );

      // Authenticated encryption check (AES-GCM tag verification)
      await verifyVaultKey(key, vaultId, profileRecord.verification);

      // Decrypt user preferences if present
      let loadedPrefs = { sortOrder: 'newest' };
      if (profileRecord.preferencesPayload) {
        try {
          loadedPrefs = await decryptJson(
            key,
            profileRecord.preferencesPayload,
            `dearly-prefs:${vaultId}`
          );
        } catch {
          loadedPrefs = { sortOrder: 'newest' };
        }
      }

      // Decrypt entries belonging strictly to this vault
      const encryptedEntries = await listVaultEntries(vaultId);
      const decryptedEntries = [];
      for (const record of encryptedEntries) {
        const data = await decryptJson(
          key,
          { iv: record.iv, cipher: record.cipher },
          `dearly-entry:${vaultId}`
        );
        decryptedEntries.push({
          id: record.id,
          vaultId,
          ...data,
          contentHtml: sanitizeDiaryHtml(data.contentHtml || ''),
          plainText: htmlToPlainText(data.contentHtml || ''),
          updatedAt: record.updatedAt || data.updatedAt,
        });
      }
      decryptedEntries.sort(
        (a, b) => new Date(b.entryDate) - new Date(a.entryDate)
      );

      // Decrypt memories & encrypted binary images belonging strictly to this vault
      const encryptedMemories = await listVaultMemories(vaultId);
      const decryptedMemories = [];
      const newUrls = [];
      try {
        for (const record of encryptedMemories) {
          const meta = await decryptJson(
            key,
            { iv: record.metaIv, cipher: record.metaCipher },
            `dearly-memory-meta:${vaultId}`
          );
          let imageUrl = '';
          if (record.imageIv && record.imageCipher) {
            const plainBuffer = await decryptBytes(
              key,
              record.imageIv,
              record.imageCipher,
              `dearly-memory-img:${vaultId}`
            );
            const blob = new Blob([plainBuffer], {
              type: meta.mimeType || 'image/jpeg',
            });
            imageUrl = URL.createObjectURL(blob);
            newUrls.push(imageUrl);
          }
          decryptedMemories.push({
            id: record.id,
            vaultId,
            caption: meta.caption || '',
            memoryDate: meta.memoryDate,
            isFavorite: Boolean(meta.isFavorite),
            mimeType: meta.mimeType || 'image/jpeg',
            fileName: meta.fileName || 'memory.jpg',
            createdAt: meta.createdAt || record.updatedAt,
            imageUrl,
          });
        }
      } catch (err) {
        newUrls.forEach((u) => URL.revokeObjectURL(u));
        throw err;
      }

      decryptedMemories.sort(
        (a, b) => new Date(b.memoryDate) - new Date(a.memoryDate)
      );

      revokeAllObjectUrls();
      newUrls.forEach((u) => objectUrlsRef.current.add(u));

      vaultKeyRef.current = key;
      setLastLockedVaultId(null);
      setActiveProfile(toPublicProfileSummary(profileRecord));
      setEntries(decryptedEntries);
      setMemories(decryptedMemories);
      setPreferences(loadedPrefs);
      setSaveStatus('idle');
      setSaveError(null);

      return toPublicProfileSummary(profileRecord);
    },
    [revokeAllObjectUrls]
  );

  const saveEntry = useCallback(
    async (entryInput) => {
      const key = vaultKeyRef.current;
      const profile = activeProfile;
      if (!key || !profile) {
        throw new Error('Your diary vault is locked.');
      }

      const executeSave = async () => {
        setSaveStatus('saving');
        setSaveError(null);

        const now = new Date().toISOString();
        const entryId = entryInput.id || generateId();
        const cleanHtml = sanitizeDiaryHtml(entryInput.contentHtml || '');
        const plainText = htmlToPlainText(cleanHtml);

        const payload = {
          title: (entryInput.title || '').trim(),
          contentHtml: cleanHtml,
          mood: entryInput.mood || 'peaceful',
          entryDate: entryInput.entryDate || now,
          isFavorite: Boolean(entryInput.isFavorite),
          createdAt: entryInput.createdAt || now,
          updatedAt: now,
        };

        const encrypted = await encryptJson(
          key,
          payload,
          `dearly-entry:${profile.id}`
        );

        await putEncryptedEntry({
          id: entryId,
          vaultId: profile.id,
          iv: encrypted.iv,
          cipher: encrypted.cipher,
          updatedAt: now,
        });

        const decryptedEntry = {
          id: entryId,
          vaultId: profile.id,
          ...payload,
          plainText,
        };

        setEntries((prev) => {
          const exists = prev.some((e) => e.id === entryId);
          const next = exists
            ? prev.map((e) => (e.id === entryId ? decryptedEntry : e))
            : [decryptedEntry, ...prev];
          return [...next].sort(
            (a, b) => new Date(b.entryDate) - new Date(a.entryDate)
          );
        });

        setSaveStatus('saved');
        setSaveError(null);
        retryActionRef.current = null;
        refreshStorageStatus();
        return decryptedEntry;
      };

      retryActionRef.current = executeSave;
      try {
        return await executeSave();
      } catch (err) {
        setSaveStatus('error');
        setSaveError(err.message || 'Unable to save entry to IndexedDB.');
        throw err;
      }
    },
    [activeProfile, refreshStorageStatus]
  );

  const removeEntry = useCallback(
    async (entryId) => {
      if (!vaultKeyRef.current || !activeProfile) {
        throw new Error('Your diary vault is locked.');
      }
      setSaveStatus('saving');
      setSaveError(null);
      try {
        await deleteEncryptedEntry(entryId);
        setEntries((prev) => prev.filter((e) => e.id !== entryId));
        setSaveStatus('saved');
        refreshStorageStatus();
      } catch (err) {
        setSaveStatus('error');
        setSaveError(err.message || 'Unable to delete entry.');
        throw err;
      }
    },
    [activeProfile, refreshStorageStatus]
  );

  const toggleEntryFavorite = useCallback(
    async (entryId) => {
      const target = entries.find((e) => e.id === entryId);
      if (!target) return null;
      return saveEntry({
        ...target,
        isFavorite: !target.isFavorite,
      });
    },
    [entries, saveEntry]
  );

  const addMemory = useCallback(
    async ({ file, caption, memoryDate, isFavorite = false }) => {
      const key = vaultKeyRef.current;
      const profile = activeProfile;
      if (!key || !profile) {
        throw new Error('Your diary vault is locked.');
      }
      if (!file) {
        throw new Error('Please choose a photo for this memory.');
      }

      setSaveStatus('saving');
      setSaveError(null);

      try {
        const now = new Date().toISOString();
        const memoryId = generateId();
        const arrayBuffer = await file.arrayBuffer();
        const mimeType = file.type || 'image/jpeg';

        const metaPayload = {
          caption: (caption || '').trim(),
          memoryDate: memoryDate || now.slice(0, 10),
          isFavorite: Boolean(isFavorite),
          mimeType,
          fileName: file.name || 'memory.jpg',
          createdAt: now,
        };

        const encryptedMeta = await encryptJson(
          key,
          metaPayload,
          `dearly-memory-meta:${profile.id}`
        );
        const encryptedImage = await encryptBytes(
          key,
          arrayBuffer,
          `dearly-memory-img:${profile.id}`
        );

        await putEncryptedMemory({
          id: memoryId,
          vaultId: profile.id,
          metaIv: encryptedMeta.iv,
          metaCipher: encryptedMeta.cipher,
          imageIv: encryptedImage.iv,
          imageCipher: encryptedImage.cipherBuffer,
          updatedAt: now,
        });

        const blob = new Blob([arrayBuffer], { type: mimeType });
        const imageUrl = URL.createObjectURL(blob);
        objectUrlsRef.current.add(imageUrl);

        const decryptedMemory = {
          id: memoryId,
          vaultId: profile.id,
          ...metaPayload,
          imageUrl,
        };

        setMemories((prev) =>
          [decryptedMemory, ...prev].sort(
            (a, b) => new Date(b.memoryDate) - new Date(a.memoryDate)
          )
        );
        setSaveStatus('saved');
        refreshStorageStatus();
        return decryptedMemory;
      } catch (err) {
        setSaveStatus('error');
        setSaveError(err.message || 'Unable to save encrypted memory.');
        throw err;
      }
    },
    [activeProfile, refreshStorageStatus]
  );

  const updateMemory = useCallback(
    async (memoryId, updates) => {
      const key = vaultKeyRef.current;
      const profile = activeProfile;
      if (!key || !profile) {
        throw new Error('Your diary vault is locked.');
      }
      const existing = memories.find((m) => m.id === memoryId);
      if (!existing) {
        throw new Error('Memory could not be found.');
      }

      setSaveStatus('saving');
      setSaveError(null);
      try {
        const storedList = await listVaultMemories(profile.id);
        const storedRecord = storedList.find((r) => r.id === memoryId);
        if (!storedRecord) {
          throw new Error('Encrypted memory record missing.');
        }

        const now = new Date().toISOString();
        const nextMeta = {
          caption:
            updates.caption !== undefined
              ? updates.caption.trim()
              : existing.caption,
          memoryDate: updates.memoryDate || existing.memoryDate,
          isFavorite:
            updates.isFavorite !== undefined
              ? Boolean(updates.isFavorite)
              : existing.isFavorite,
          mimeType: existing.mimeType,
          fileName: existing.fileName,
          createdAt: existing.createdAt,
        };

        const encryptedMeta = await encryptJson(
          key,
          nextMeta,
          `dearly-memory-meta:${profile.id}`
        );

        await putEncryptedMemory({
          ...storedRecord,
          metaIv: encryptedMeta.iv,
          metaCipher: encryptedMeta.cipher,
          updatedAt: now,
        });

        const updatedMemory = {
          ...existing,
          ...nextMeta,
        };

        setMemories((prev) =>
          prev
            .map((m) => (m.id === memoryId ? updatedMemory : m))
            .sort((a, b) => new Date(b.memoryDate) - new Date(a.memoryDate))
        );
        setSaveStatus('saved');
        refreshStorageStatus();
        return updatedMemory;
      } catch (err) {
        setSaveStatus('error');
        setSaveError(err.message || 'Unable to update memory.');
        throw err;
      }
    },
    [activeProfile, memories, refreshStorageStatus]
  );

  const removeMemory = useCallback(
    async (memoryId) => {
      if (!vaultKeyRef.current || !activeProfile) {
        throw new Error('Your diary vault is locked.');
      }
      setSaveStatus('saving');
      setSaveError(null);
      try {
        const target = memories.find((m) => m.id === memoryId);
        await deleteEncryptedMemory(memoryId);
        if (target?.imageUrl && objectUrlsRef.current.has(target.imageUrl)) {
          URL.revokeObjectURL(target.imageUrl);
          objectUrlsRef.current.delete(target.imageUrl);
        }
        setMemories((prev) => prev.filter((m) => m.id !== memoryId));
        setSaveStatus('saved');
        refreshStorageStatus();
      } catch (err) {
        setSaveStatus('error');
        setSaveError(err.message || 'Unable to delete memory.');
        throw err;
      }
    },
    [activeProfile, memories, refreshStorageStatus]
  );

  const updatePreferences = useCallback(
    async (nextPrefs) => {
      const key = vaultKeyRef.current;
      const profile = activeProfile;
      if (!key || !profile) return;

      const merged = { ...preferences, ...nextPrefs };
      const record = await getProfile(profile.id);
      if (!record) return;

      const preferencesPayload = await encryptJson(
        key,
        merged,
        `dearly-prefs:${profile.id}`
      );
      await saveProfile({
        ...record,
        preferencesPayload,
        updatedAt: new Date().toISOString(),
      });
      setPreferences(merged);
    },
    [activeProfile, preferences]
  );

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      const profile = activeProfile;
      if (!profile || !vaultKeyRef.current) {
        throw new Error('Your diary vault is locked.');
      }
      if (!newPassword || newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long.');
      }

      const storedProfile = await getProfile(profile.id);
      if (!storedProfile) {
        throw new Error('Profile record not found.');
      }

      // Verify current password authentically
      const oldKey = await deriveVaultKey(
        currentPassword,
        storedProfile.salt,
        storedProfile.iterations || PBKDF2_ITERATIONS
      );
      await verifyVaultKey(oldKey, profile.id, storedProfile.verification);

      // Derive new key with fresh salt
      const newSalt = generateSalt();
      const iterations = PBKDF2_ITERATIONS;
      const newKey = await deriveVaultKey(newPassword, newSalt, iterations);
      const newVerification = await createVaultVerification(newKey, profile.id);
      const now = new Date().toISOString();

      const newPrefsPayload = await encryptJson(
        newKey,
        preferences,
        `dearly-prefs:${profile.id}`
      );

      // Re-encrypt all entries with new key
      const storedEntries = await listVaultEntries(profile.id);
      const reencryptedEntries = [];
      for (const rec of storedEntries) {
        const plainEntry = await decryptJson(
          oldKey,
          { iv: rec.iv, cipher: rec.cipher },
          `dearly-entry:${profile.id}`
        );
        const reEncrypted = await encryptJson(
          newKey,
          plainEntry,
          `dearly-entry:${profile.id}`
        );
        reencryptedEntries.push({
          id: rec.id,
          vaultId: profile.id,
          iv: reEncrypted.iv,
          cipher: reEncrypted.cipher,
          updatedAt: now,
        });
      }

      // Re-encrypt all memories (metadata + binary photo data) with new key
      const storedMemories = await listVaultMemories(profile.id);
      const reencryptedMemories = [];
      for (const rec of storedMemories) {
        const plainMeta = await decryptJson(
          oldKey,
          { iv: rec.metaIv, cipher: rec.metaCipher },
          `dearly-memory-meta:${profile.id}`
        );
        const reMeta = await encryptJson(
          newKey,
          plainMeta,
          `dearly-memory-meta:${profile.id}`
        );

        let nextImageIv = rec.imageIv;
        let nextImageCipher = rec.imageCipher;
        if (rec.imageIv && rec.imageCipher) {
          const plainBytes = await decryptBytes(
            oldKey,
            rec.imageIv,
            rec.imageCipher,
            `dearly-memory-img:${profile.id}`
          );
          const reBytes = await encryptBytes(
            newKey,
            plainBytes,
            `dearly-memory-img:${profile.id}`
          );
          nextImageIv = reBytes.iv;
          nextImageCipher = reBytes.cipherBuffer;
        }

        reencryptedMemories.push({
          id: rec.id,
          vaultId: profile.id,
          metaIv: reMeta.iv,
          metaCipher: reMeta.cipher,
          imageIv: nextImageIv,
          imageCipher: nextImageCipher,
          updatedAt: now,
        });
      }

      const updatedProfile = {
        ...storedProfile,
        salt: newSalt,
        iterations,
        verification: newVerification,
        preferencesPayload: newPrefsPayload,
        updatedAt: now,
      };

      await replaceVaultRekeyedData(
        updatedProfile,
        reencryptedEntries,
        reencryptedMemories
      );

      vaultKeyRef.current = newKey;
      setActiveProfile(toPublicProfileSummary(updatedProfile));
      await refreshProfiles();
      setSaveStatus('saved');
    },
    [activeProfile, preferences, refreshProfiles]
  );

  const exportEncryptedBackup = useCallback(async () => {
    const profile = activeProfile;
    if (!profile || !vaultKeyRef.current) {
      throw new Error('Unlock a diary vault before exporting its encrypted backup.');
    }

    const storedProfile = await getProfile(profile.id);
    const storedEntries = await listVaultEntries(profile.id);
    const storedMemories = await listVaultMemories(profile.id);

    const serializedMemories = storedMemories.map((m) => ({
      id: m.id,
      vaultId: m.vaultId,
      metaIv: m.metaIv,
      metaCipher: m.metaCipher,
      imageIv: m.imageIv || null,
      imageCipherBase64: m.imageCipher ? bytesToBase64(m.imageCipher) : null,
      updatedAt: m.updatedAt,
    }));

    return {
      format: 'dearly-encrypted-vault',
      version: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      note: 'All entries, memories, and photos inside this file remain AES-256-GCM encrypted. Your original diary password is required to unlock after restoring.',
      profile: {
        id: storedProfile.id,
        username: storedProfile.username,
        avatarId: storedProfile.avatarId,
        salt: storedProfile.salt,
        iterations: storedProfile.iterations,
        verification: storedProfile.verification,
        preferencesPayload: storedProfile.preferencesPayload || null,
        createdAt: storedProfile.createdAt,
        updatedAt: storedProfile.updatedAt,
      },
      entries: storedEntries.map((e) => ({
        id: e.id,
        vaultId: e.vaultId,
        iv: e.iv,
        cipher: e.cipher,
        updatedAt: e.updatedAt,
      })),
      memories: serializedMemories,
    };
  }, [activeProfile]);

  const importEncryptedBackup = useCallback(
    async (rawJsonText) => {
      let parsed;
      try {
        parsed = JSON.parse(rawJsonText);
      } catch {
        throw new Error('This file is not valid JSON.');
      }

      if (
        !parsed ||
        parsed.format !== 'dearly-encrypted-vault' ||
        parsed.version !== BACKUP_FORMAT_VERSION ||
        !parsed.profile ||
        !parsed.profile.id ||
        !parsed.profile.username ||
        !parsed.profile.salt ||
        !parsed.profile.verification?.iv ||
        !parsed.profile.verification?.cipher ||
        !Array.isArray(parsed.entries) ||
        !Array.isArray(parsed.memories)
      ) {
        throw new Error('This file does not match the encrypted Dearly backup format.');
      }

      const existing = await getProfile(parsed.profile.id);
      if (existing) {
        throw new Error(
          `A diary vault for "${existing.username}" with this vault ID already exists in this browser. Delete it first if you want to restore from this backup.`
        );
      }

      for (const entry of parsed.entries) {
        if (!entry.id || !entry.iv || !entry.cipher || entry.vaultId !== parsed.profile.id) {
          throw new Error('Backup contains malformed encrypted entry records.');
        }
      }

      const restoredMemories = [];
      for (const mem of parsed.memories) {
        if (!mem.id || !mem.metaIv || !mem.metaCipher || mem.vaultId !== parsed.profile.id) {
          throw new Error('Backup contains malformed encrypted memory records.');
        }
        restoredMemories.push({
          id: mem.id,
          vaultId: mem.vaultId,
          metaIv: mem.metaIv,
          metaCipher: mem.metaCipher,
          imageIv: mem.imageIv || null,
          imageCipher: mem.imageCipherBase64
            ? base64ToBytes(mem.imageCipherBase64).buffer
            : null,
          updatedAt: mem.updatedAt || new Date().toISOString(),
        });
      }

      const profileRecord = {
        id: parsed.profile.id,
        username: parsed.profile.username,
        avatarId: parsed.profile.avatarId || 'rose',
        salt: parsed.profile.salt,
        iterations: parsed.profile.iterations || PBKDF2_ITERATIONS,
        verification: parsed.profile.verification,
        preferencesPayload: parsed.profile.preferencesPayload || null,
        createdAt: parsed.profile.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await importVaultBundle(profileRecord, parsed.entries, restoredMemories);
      await refreshProfiles();
      await refreshStorageStatus();
      return toPublicProfileSummary(profileRecord);
    },
    [refreshProfiles, refreshStorageStatus]
  );

  const deleteCurrentVault = useCallback(
    async (password) => {
      const profile = activeProfile;
      if (!profile) {
        throw new Error('No active diary vault selected.');
      }
      const storedProfile = await getProfile(profile.id);
      if (!storedProfile) {
        throw new Error('Profile record not found.');
      }

      const key = await deriveVaultKey(
        password,
        storedProfile.salt,
        storedProfile.iterations || PBKDF2_ITERATIONS
      );
      await verifyVaultKey(key, profile.id, storedProfile.verification);

      await deleteProfileAndVaultData(profile.id);
      lockVault();
      await refreshProfiles();
      await refreshStorageStatus();
    },
    [activeProfile, lockVault, refreshProfiles, refreshStorageStatus]
  );

  const retryLastSave = useCallback(async () => {
    if (typeof retryActionRef.current === 'function') {
      return retryActionRef.current();
    }
    return null;
  }, []);

  const value = useMemo(
    () => ({
      profiles,
      profilesLoading,
      storageStatus,
      activeProfile,
      lastLockedVaultId,
      isUnlocked: Boolean(activeProfile && vaultKeyRef.current),
      entries,
      memories,
      preferences,
      saveStatus,
      saveError,
      setSaveStatus,
      refreshProfiles,
      refreshStorageStatus,
      createVault,
      unlockVault,
      lockVault,
      saveEntry,
      removeEntry,
      toggleEntryFavorite,
      addMemory,
      updateMemory,
      removeMemory,
      updatePreferences,
      changePassword,
      exportEncryptedBackup,
      importEncryptedBackup,
      deleteCurrentVault,
      retryLastSave,
    }),
    [
      profiles,
      profilesLoading,
      storageStatus,
      activeProfile,
      lastLockedVaultId,
      entries,
      memories,
      preferences,
      saveStatus,
      saveError,
      refreshProfiles,
      refreshStorageStatus,
      createVault,
      unlockVault,
      lockVault,
      saveEntry,
      removeEntry,
      toggleEntryFavorite,
      addMemory,
      updateMemory,
      removeMemory,
      updatePreferences,
      changePassword,
      exportEncryptedBackup,
      importEncryptedBackup,
      deleteCurrentVault,
      retryLastSave,
    ]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return ctx;
}
