import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { EntryCard } from '../components/diary/EntryCard';
import { PageTransition } from '../components/common/PageTransition';

export function FavoritesPage() {
  const { entries, memories, toggleEntryFavorite, updateMemory } = useVault();

  const favEntries = entries.filter((e) => e.isFavorite);
  const favMemories = memories.filter((m) => m.isFavorite);

  return (
    <PageTransition className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-semibold text-[#40333A]">
          Favorites
        </h1>
        <p className="text-sm text-[#96838D]">
          Your most cherished diary pages and favorite memories in one place.
        </p>
      </div>

      {favEntries.length === 0 && favMemories.length === 0 ? (
        <div className="dearly-card p-10 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center text-[#D9799A]">
            <Heart className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-[#40333A]">
            Nothing favorited yet
          </h2>
          <p className="text-sm text-[#96838D] max-w-md mx-auto">
            Tap the heart icon on any diary entry or memory photo to save it here.
          </p>
        </div>
      ) : (
        <>
          {favEntries.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                Favorite Entries ({favEntries.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {favEntries.map((entry) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    onToggleFavorite={toggleEntryFavorite}
                  />
                ))}
              </div>
            </section>
          )}

          {favMemories.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-display font-semibold text-[#40333A]">
                  Favorite Memories ({favMemories.length})
                </h2>
                <Link
                  to="/app/memories"
                  className="text-xs font-semibold text-[#D9799A] hover:text-[#B4466B]"
                >
                  Open Memory Gallery →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {favMemories.map((memory) => (
                  <div key={memory.id} className="dearly-card overflow-hidden group">
                    <div className="aspect-square bg-[#FFF1F5] relative overflow-hidden">
                      {memory.imageUrl && (
                        <img
                          src={memory.imageUrl}
                          alt={memory.caption || 'Favorite memory'}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateMemory(memory.id, { isFavorite: false })
                        }
                        aria-label="Remove memory from favorites"
                        className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 shadow-xs cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-[#D9799A] text-[#D9799A]" />
                      </button>
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs font-medium text-[#40333A] line-clamp-1">
                        {memory.caption || 'Cherished moment'}
                      </p>
                      <p className="text-[11px] text-[#96838D] mt-0.5">
                        {new Date(memory.memoryDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </PageTransition>
  );
}
