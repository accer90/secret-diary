import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Heart, ImagePlus, Images, Lock, Trash2, X } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageTransition } from '../components/common/PageTransition';

export function MemoriesPage() {
  const { memories, addMemory, updateMemory, removeMemory } = useVault();

  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Add memory form state
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [memoryDate, setMemoryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [isFavorite, setIsFavorite] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  // Edit caption inside lightbox
  const [editCaption, setEditCaption] = useState('');
  const [editDate, setEditDate] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const displayedMemories = useMemo(() => {
    const list = favoritesOnly ? memories.filter((m) => m.isFavorite) : memories;
    return [...list].sort(
      (a, b) => new Date(b.memoryDate) - new Date(a.memoryDate)
    );
  }, [memories, favoritesOnly]);

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    setUploadError('');
    if (!picked) return;
    if (!picked.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const resetUploadModal = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setCaption('');
    setMemoryDate(new Date().toISOString().slice(0, 10));
    setIsFavorite(false);
    setUploadError('');
    setUploadOpen(false);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadError('Please choose a photograph to preserve.');
      return;
    }
    setUploadError('');
    setUploading(true);
    try {
      await addMemory({ file, caption, memoryDate, isFavorite });
      resetUploadModal();
    } catch (err) {
      setUploadError(err.message || 'Unable to encrypt and save this memory.');
    } finally {
      setUploading(false);
    }
  };

  const openLightbox = (memory) => {
    setSelectedMemory(memory);
    setEditCaption(memory.caption || '');
    setEditDate(memory.memoryDate || new Date().toISOString().slice(0, 10));
  };

  const handleSaveMeta = async () => {
    if (!selectedMemory) return;
    setSavingMeta(true);
    try {
      const updated = await updateMemory(selectedMemory.id, {
        caption: editCaption,
        memoryDate: editDate,
      });
      setSelectedMemory(updated);
    } finally {
      setSavingMeta(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeMemory(deleteTarget.id);
      if (selectedMemory?.id === deleteTarget.id) {
        setSelectedMemory(null);
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#40333A]">
            Memory Gallery
          </h1>
          <p className="text-sm text-[#96838D] flex items-center gap-1.5 mt-0.5">
            <Lock className="w-3.5 h-3.5 text-[#D9799A]" />
            Photos are encrypted into binary blobs locally in IndexedDB.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              favoritesOnly
                ? 'bg-[#FCE4EC] border-[#ECA3BA] text-[#A53D65]'
                : 'bg-white border-[#F4B8C8]/60 text-[#7A6771] hover:bg-[#FFF1F5]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                favoritesOnly ? 'fill-[#D9799A] text-[#D9799A]' : ''
              }`}
            />
            Favorites Only
          </button>

          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            Add Memory
          </button>
        </div>
      </div>

      {displayedMemories.length === 0 ? (
        <div className="dearly-card p-10 sm:p-14 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/70 flex items-center justify-center text-[#D9799A]">
            <Images className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-2xl font-display font-semibold text-[#40333A]">
              {favoritesOnly ? 'No favorite memories yet' : 'Your Memory Vault is empty'}
            </h2>
            <p className="text-sm text-[#96838D]">
              {favoritesOnly
                ? 'Tap the heart on any photograph to add it to your favorites.'
                : 'Save special photographs with captions and dates. Every photo stays encrypted inside your private browser vault.'}
            </p>
          </div>
          {!favoritesOnly && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              Add First Memory
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedMemories.map((memory) => (
            <motion.article
              key={memory.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="dearly-card overflow-hidden flex flex-col group"
            >
              <div
                onClick={() => openLightbox(memory)}
                className="relative aspect-[4/3] bg-[#FFF1F5] overflow-hidden cursor-pointer"
              >
                {memory.imageUrl && (
                  <img
                    src={memory.imageUrl}
                    alt={memory.caption || 'Saved memory'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateMemory(memory.id, { isFavorite: !memory.isFavorite });
                  }}
                  aria-label={
                    memory.isFavorite ? 'Remove favorite' : 'Favorite memory'
                  }
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-xs transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      memory.isFavorite
                        ? 'fill-[#D9799A] text-[#D9799A]'
                        : 'text-[#96838D]'
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 flex items-start justify-between gap-3">
                <div
                  onClick={() => openLightbox(memory)}
                  className="min-w-0 cursor-pointer flex-1"
                >
                  <p className="text-sm font-medium text-[#40333A] line-clamp-2">
                    {memory.caption || 'A quiet moment'}
                  </p>
                  <p className="text-xs text-[#96838D] mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#D9799A]" />
                    {new Date(memory.memoryDate).toLocaleDateString(undefined, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(memory)}
                  aria-label="Delete memory"
                  className="p-1.5 rounded-full text-[#96838D] hover:text-[#B94A6C] hover:bg-[#FDF1F2] transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Upload Memory Modal */}
      <AnimatePresence>
        {uploadOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={uploading ? undefined : resetUploadModal}
              className="fixed inset-0 bg-[#40333A]/25 backdrop-blur-xs"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onSubmit={handleUploadSubmit}
              className="relative z-10 w-full max-w-lg dearly-card p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                  Preserve a Memory
                </h2>
                <button
                  type="button"
                  onClick={resetUploadModal}
                  aria-label="Close modal"
                  className="p-2 rounded-full text-[#96838D] hover:bg-[#FFF1F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {previewUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#F4B8C8]/60 bg-[#FFF1F5] max-h-64">
                  <img
                    src={previewUrl}
                    alt="Memory preview"
                    className="w-full h-full object-contain max-h-64"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-white/95 text-xs font-medium text-[#40333A] shadow-xs cursor-pointer"
                  >
                    Change photo
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-10 px-4 rounded-2xl border-2 border-dashed border-[#F4B8C8] bg-[#FFF9FB] hover:bg-[#FFF1F5] flex flex-col items-center gap-2 text-center transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-7 h-7 text-[#D9799A]" />
                  <span className="text-sm font-medium text-[#40333A]">
                    Choose a photograph
                  </span>
                  <span className="text-xs text-[#96838D]">
                    Encrypted locally in your browser — never uploaded
                  </span>
                </button>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="memory-caption"
                  className="block text-xs font-medium text-[#40333A]"
                >
                  Caption
                </label>
                <input
                  id="memory-caption"
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write a note about this moment..."
                  className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm text-[#40333A] border border-[#F4B8C8]/60 focus:outline-none focus:border-[#D9799A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="space-y-1.5">
                  <label
                    htmlFor="memory-date"
                    className="block text-xs font-medium text-[#40333A]"
                  >
                    Memory Date
                  </label>
                  <input
                    id="memory-date"
                    type="date"
                    value={memoryDate}
                    onChange={(e) => setMemoryDate(e.target.value)}
                    className="w-full rounded-2xl bg-white px-3.5 py-2 text-xs text-[#40333A] border border-[#F4B8C8]/60 focus:outline-none focus:border-[#D9799A]"
                  />
                </div>

                <label className="flex items-center gap-2 pt-5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isFavorite}
                    onChange={(e) => setIsFavorite(e.target.checked)}
                    className="accent-[#D9799A]"
                  />
                  <span className="text-xs font-medium text-[#40333A]">
                    Mark as favorite
                  </span>
                </label>
              </div>

              {uploadError && (
                <p className="text-xs text-[#B4466B] font-medium bg-[#FFF1F5] px-3.5 py-2.5 rounded-xl border border-[#F4B8C8]">
                  {uploadError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetUploadModal}
                  disabled={uploading}
                  className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#FFF1F5] text-[#40333A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D9799A] hover:bg-[#C86387] text-white disabled:opacity-60 cursor-pointer"
                >
                  {uploading ? 'Encrypting...' : 'Save Memory'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Lightbox Viewer & Caption Editor */}
      <AnimatePresence>
        {selectedMemory && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMemory(null)}
              className="fixed inset-0 bg-[#40333A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-2xl dearly-card overflow-hidden max-h-[90vh] flex flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedMemory(null)}
                aria-label="Close memory viewer"
                className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 text-[#40333A] shadow-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="bg-[#FFF7FA] max-h-[55vh] flex items-center justify-center overflow-hidden">
                {selectedMemory.imageUrl && (
                  <img
                    src={selectedMemory.imageUrl}
                    alt={selectedMemory.caption || 'Memory detail'}
                    className="max-h-[55vh] w-auto object-contain"
                  />
                )}
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8">
                    <label className="text-[11px] font-medium text-[#96838D]">
                      Caption
                    </label>
                    <input
                      type="text"
                      value={editCaption}
                      onChange={(e) => setEditCaption(e.target.value)}
                      className="w-full mt-1 rounded-xl bg-[#FFF9FB] px-3.5 py-2 text-sm text-[#40333A] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="text-[11px] font-medium text-[#96838D]">
                      Date
                    </label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full mt-1 rounded-xl bg-[#FFF9FB] px-3 py-2 text-xs text-[#40333A] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = await updateMemory(selectedMemory.id, {
                        isFavorite: !selectedMemory.isFavorite,
                      });
                      setSelectedMemory(updated);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF1F5] text-xs font-semibold text-[#40333A] cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        selectedMemory.isFavorite
                          ? 'fill-[#D9799A] text-[#D9799A]'
                          : ''
                      }`}
                    />
                    {selectedMemory.isFavorite ? 'Favorited' : 'Add to Favorites'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedMemory)}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-[#9B424E] hover:bg-[#FDF1F2] cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveMeta}
                      disabled={savingMeta}
                      className="px-5 py-2 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-xs font-semibold cursor-pointer"
                    >
                      {savingMeta ? 'Saving...' : 'Update Details'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this memory?"
        description="This encrypted photograph and caption will be permanently deleted from your local browser vault."
        confirmLabel="Delete Memory"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}
