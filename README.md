# Dearly — Private Digital Diary & Memory Vault

> *"A little place for everything we never want to forget."*

Dearly is a local-first, privacy-focused personal diary and memory vault built for two people. Each person creates an independent diary profile protected by their own password, with all entries, moods, preferences, and photos encrypted locally in the browser using the Web Crypto API and stored in IndexedDB.

## Features

- **Multi-Vault Support**: Independent diary profiles with separate passwords and completely isolated encrypted data. Locked vaults never expose entry titles, previews, or counts, and refreshing the page always locks the active vault.
- **Client-Side Encryption**: Uses `PBKDF2` (`SHA-256`, 310,000 iterations, 16-byte random salt) to derive non-extractable 256-bit `AES-GCM` keys with fresh 12-byte random IVs per record and authenticated verification payloads. No plaintext passwords or hashes are stored.
- **Local IndexedDB Storage**: Persists encrypted profiles, entries, memory metadata, and encrypted binary photographs locally in `DearlyVaultDB` with transaction-confirmed save status indicators.
- **Writing & Organization**: Distraction-free rich text editor (bold, italic, underline, bullet lists, alignment), 8 mood options, favorites, calendar view, and search/date/mood filtering.
- **Memory Gallery**: Encrypted local photograph storage with captions, dates, favorites, and a lightbox viewer.
- **Encrypted Backups & Security**: Password change with full vault re-encryption, `.dearly` encrypted vault export/import, and confirmed vault deletion.

## Tech Stack

- React + Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- React Router
- Web Crypto API & IndexedDB

## Getting Started

```bash
npm install
npm run dev
```

## Production Build & Netlify Deployment

```bash
npm run build
```

Configured for static deployment on Netlify via `netlify.toml` and `public/_redirects` for SPA routing. No backend server, cloud database, or environment secrets are required.
