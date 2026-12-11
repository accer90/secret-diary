import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { VaultProvider, useVault } from './context/VaultContext';
import { AppShell } from './components/layout/AppShell';
import { WelcomePage } from './pages/WelcomePage';
import { CreateDiaryPage } from './pages/CreateDiaryPage';
import { DiarySelectPage } from './pages/DiarySelectPage';
import { UnlockPage } from './pages/UnlockPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { DashboardPage } from './pages/DashboardPage';
import { WriteEntryPage } from './pages/WriteEntryPage';
import { EntryDetailPage } from './pages/EntryDetailPage';
import { AllEntriesPage } from './pages/AllEntriesPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { CalendarPage } from './pages/CalendarPage';
import { MemoriesPage } from './pages/MemoriesPage';
import { SettingsPage } from './pages/SettingsPage';

function RequireUnlockedVault({ children }) {
  const { isUnlocked, lastLockedVaultId } = useVault();
  if (!isUnlocked) {
    return (
      <Navigate
        to={lastLockedVaultId ? `/unlock/${lastLockedVaultId}` : '/diaries'}
        replace
      />
    );
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
        {/* Public / Vault Selection & Unlock Screens */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/create" element={<CreateDiaryPage />} />
        <Route path="/diaries" element={<DiarySelectPage />} />
        <Route path="/unlock/:vaultId" element={<UnlockPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Authenticated Private Vault Routes */}
        <Route
          path="/app"
          element={
            <RequireUnlockedVault>
              <AppShell />
            </RequireUnlockedVault>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="write" element={<WriteEntryPage />} />
          <Route path="write/:entryId" element={<WriteEntryPage />} />
          <Route path="entry/:entryId" element={<EntryDetailPage />} />
          <Route path="entries" element={<AllEntriesPage />} />
          <Route path="memories" element={<MemoriesPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  );
}

function StorageWarning() {
  const { storageStatus } = useVault();
  if (storageStatus.available) return null;
  return (
    <div
      role="alert"
      className="bg-[#FDF1F2] border-b border-[#E9AEB6] px-4 py-2.5 text-center text-xs font-medium text-[#9B424E]"
    >
      {storageStatus.error ||
        'Local browser storage (IndexedDB) is unavailable in this browsing mode. Diary changes cannot persist.'}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <VaultProvider>
        <StorageWarning />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </VaultProvider>
    </MotionConfig>
  );
}
