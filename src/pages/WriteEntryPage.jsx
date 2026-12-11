import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Trash2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { MoodSelector } from '../components/diary/MoodSelector';
import { RichTextEditor } from '../components/diary/RichTextEditor';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageTransition } from '../components/common/PageTransition';
import { htmlToPlainText } from '../services/sanitizer';

function toDateTimeLocalValue(isoString) {
  const d = isoString ? new Date(isoString) : new Date();
  const offsetMs = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

function WriteEntryForm({ entryId, existingEntry }) {
  const navigate = useNavigate();
  const { saveEntry, removeEntry, setSaveStatus } = useVault();

  const [currentId, setCurrentId] = useState(existingEntry?.id || null);
  const [title, setTitle] = useState(existingEntry?.title || '');
  const [contentHtml, setContentHtml] = useState(existingEntry?.contentHtml || '');
  const [mood, setMood] = useState(existingEntry?.mood || 'peaceful');
  const [entryDateLocal, setEntryDateLocal] = useState(() =>
    toDateTimeLocalValue(existingEntry?.entryDate)
  );
  const [isFavorite, setIsFavorite] = useState(Boolean(existingEntry?.isFavorite));
  const [createdAt, setCreatedAt] = useState(existingEntry?.createdAt || null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const autosaveTimerRef = useRef(null);
  const hasUserEditedRef = useRef(false);
  const latestDraftRef = useRef(null);

  useEffect(() => {
    setSaveStatus('idle');
  }, [setSaveStatus]);

  useEffect(() => {
    latestDraftRef.current = {
      id: currentId,
      title,
      contentHtml,
      mood,
      entryDate: entryDateLocal
        ? new Date(entryDateLocal).toISOString()
        : new Date().toISOString(),
      isFavorite,
      createdAt,
    };
  }, [currentId, title, contentHtml, mood, entryDateLocal, isFavorite, createdAt]);

  const persistDraft = useCallback(async () => {
    const draft = latestDraftRef.current;
    if (!draft) return null;
    const plain = htmlToPlainText(draft.contentHtml);
    if (!draft.id && !draft.title.trim() && !plain) {
      return null;
    }

    const saved = await saveEntry(draft);
    if (saved) {
      setCurrentId(saved.id);
      if (!createdAt) setCreatedAt(saved.createdAt);
    }
    return saved;
  }, [createdAt, saveEntry]);

  // Debounced autosave
  useEffect(() => {
    if (!hasUserEditedRef.current) return;

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(() => {
      persistDraft().catch(() => {
        // Error state already surfaced via SaveIndicator
      });
    }, 900);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [title, contentHtml, mood, entryDateLocal, isFavorite, persistDraft]);

  const markEdited = () => {
    hasUserEditedRef.current = true;
  };

  const handleManualSave = async () => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    // Ensure latestDraftRef is fresh even before effect runs
    latestDraftRef.current = {
      id: currentId,
      title,
      contentHtml,
      mood,
      entryDate: entryDateLocal
        ? new Date(entryDateLocal).toISOString()
        : new Date().toISOString(),
      isFavorite,
      createdAt,
    };
    try {
      const saved = await persistDraft();
      if (saved) {
        navigate(`/app/entry/${saved.id}`);
      } else {
        navigate('/app');
      }
    } catch {
      // SaveIndicator shows retry
    }
  };

  const handleConfirmDelete = async () => {
    if (!currentId) {
      navigate('/app');
      return;
    }
    setDeleting(true);
    try {
      await removeEntry(currentId);
      setDeleteOpen(false);
      navigate('/app/entries', { replace: true });
    } catch {
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#96838D] hover:text-[#40333A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              markEdited();
              setIsFavorite((f) => !f);
            }}
            aria-label={isFavorite ? 'Remove favorite' : 'Mark as favorite'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-[#FCE4EC] border-[#ECA3BA] text-[#A53D65]'
                : 'bg-white border-[#F4B8C8]/60 text-[#7A6771] hover:bg-[#FFF1F5]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isFavorite ? 'fill-[#D9799A] text-[#D9799A]' : ''
              }`}
            />
            {isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          {currentId && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#FDF1F2] border border-[#F4B8C8]/60 text-xs font-semibold text-[#9B424E] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={handleManualSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Save &amp; View
          </button>
        </div>
      </div>

      <div className="dearly-card p-5 sm:p-8 space-y-6">
        <div className="grid sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-8 space-y-1.5">
            <label htmlFor="entry-title" className="text-xs font-medium text-[#96838D]">
              Entry Title
            </label>
            <input
              id="entry-title"
              type="text"
              value={title}
              onChange={(e) => {
                markEdited();
                setTitle(e.target.value);
              }}
              placeholder="Give this page a title..."
              className="w-full text-2xl sm:text-3xl font-display font-semibold text-[#40333A] placeholder-[#C4B2BC] bg-transparent border-b border-[#F4B8C8]/45 pb-2 focus:outline-none focus:border-[#D9799A] transition-colors"
            />
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label htmlFor="entry-date" className="text-xs font-medium text-[#96838D]">
              Date &amp; Time
            </label>
            <input
              id="entry-date"
              type="datetime-local"
              value={entryDateLocal}
              onChange={(e) => {
                markEdited();
                setEntryDateLocal(e.target.value);
              }}
              className="w-full rounded-2xl bg-[#FFF9FB] px-3.5 py-2 text-xs font-medium text-[#40333A] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#96838D]">
            How are you feeling?
          </span>
          <MoodSelector
            value={mood}
            onChange={(nextMood) => {
              markEdited();
              setMood(nextMood);
            }}
          />
        </div>

        <RichTextEditor
          entryKey={entryId || 'new-entry'}
          initialHtml={existingEntry?.contentHtml || ''}
          onChangeHtml={(html) => {
            markEdited();
            setContentHtml(html);
          }}
        />
      </div>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this diary entry?"
        description="This encrypted entry will be permanently removed from your local browser vault."
        confirmLabel="Delete Entry"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </PageTransition>
  );
}

export function WriteEntryPage() {
  const { entryId } = useParams();
  const { entries } = useVault();
  const existingEntry = entryId ? entries.find((e) => e.id === entryId) : null;

  if (entryId && !existingEntry) {
    return (
      <PageTransition>
        <div className="dearly-card p-10 text-center space-y-4">
          <h1 className="text-2xl font-display font-semibold text-[#40333A]">
            Entry Not Found
          </h1>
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

  return (
    <WriteEntryForm
      key={entryId || 'new'}
      entryId={entryId}
      existingEntry={existingEntry}
    />
  );
}
