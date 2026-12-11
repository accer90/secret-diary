import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3, Heart, Trash2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { MoodBadge } from '../components/diary/MoodSelector';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageTransition } from '../components/common/PageTransition';
import { sanitizeDiaryHtml } from '../services/sanitizer';

export function EntryDetailPage() {
  const { entryId } = useParams();
  const navigate = useNavigate();
  const { entries, toggleEntryFavorite, removeEntry } = useVault();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const entry = entries.find((e) => e.id === entryId);

  if (!entry) {
    return (
      <PageTransition>
        <div className="dearly-card p-10 text-center space-y-4">
          <h1 className="text-2xl font-display font-semibold text-[#40333A]">
            Diary Entry Not Found
          </h1>
          <p className="text-sm text-[#96838D]">
            This entry may have been deleted or belongs to a different diary vault.
          </p>
          <Link
            to="/app/entries"
            className="inline-flex px-5 py-2.5 rounded-full bg-[#D9799A] text-white text-sm font-medium"
          >
            Back to All Entries
          </Link>
        </div>
      </PageTransition>
    );
  }

  const dateObj = new Date(entry.entryDate);
  const dateLabel = dateObj.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = dateObj.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await removeEntry(entry.id);
      navigate('/app/entries', { replace: true });
    } catch {
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/app/entries"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#96838D] hover:text-[#40333A]"
        >
          <ArrowLeft className="w-4 h-4" />
          All Entries
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleEntryFavorite(entry.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              entry.isFavorite
                ? 'bg-[#FCE4EC] border-[#ECA3BA] text-[#A53D65]'
                : 'bg-white border-[#F4B8C8]/60 text-[#7A6771] hover:bg-[#FFF1F5]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                entry.isFavorite ? 'fill-[#D9799A] text-[#D9799A]' : ''
              }`}
            />
            {entry.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <Link
            to={`/app/write/${entry.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-xs font-semibold transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </Link>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#FDF1F2] border border-[#F4B8C8]/60 text-xs font-semibold text-[#9B424E] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      <article className="dearly-card p-6 sm:p-10 md:p-12 space-y-6">
        <header className="space-y-4 pb-6 border-b border-[#F4B8C8]/30">
          <div className="flex flex-wrap items-center gap-3">
            <MoodBadge moodId={entry.mood} />
            <span className="text-xs text-[#96838D]">
              {dateLabel} • {timeLabel}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#40333A]">
            {entry.title || 'Untitled Note'}
          </h1>
        </header>

        <div
          className="diary-prose min-h-[220px]"
          dangerouslySetInnerHTML={{
            __html:
              sanitizeDiaryHtml(entry.contentHtml) ||
              '<p class="text-[#96838D] italic">This page has no written words yet.</p>',
          }}
        />
      </article>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this diary entry?"
        description="This action permanently removes the encrypted entry from your browser vault."
        confirmLabel="Delete Entry"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </PageTransition>
  );
}
