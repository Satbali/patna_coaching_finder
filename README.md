# PatnaPath — Patna Coaching Finder

A modern, kid- and parent-friendly coaching finder for **Patna, Bihar**, built with pure **HTML, CSS, and modular JavaScript** using real institute details sourced from:

- **Nextute**: https://nextute.com/institutes
- **Edvizo**: https://www.edvizo.com/patna/under-graduation

## How to Run

No build step or server required — simply double-click `index.html` to open it in any browser.

## Features

- **Live Search & Smart Filters**: Search by institute name, exam, subject, area, or facility (e.g., *Hostel*, *Smart Classes*, *Foundation*, *Boring Road*).
- **Quick Course Chips & Patna Hub Explorer**: One-click filtering for *Foundation & Olympiads*, *Boards*, *JEE*, *NEET*, *Commerce/CUET/CA*, *Spoken English*, *Govt/BPSC*, and *Law*, plus Patna locality hub cards.
- **School & Kids Focus Toggle**: Quickly narrow results to school-age, foundation, board, JEE/NEET, commerce, and language institutes.
- **Side-by-Side Compare (up to 3 institutes)**: Floating comparison tray and structured table covering fees, batch sizes, localities, and amenities.
- **3-Step "Help Me Pick" Finder**: Easy guided modal for students and parents unsure where to start.
- **Saved Shortlist (`localStorage`)**: Bookmark favorite coaching centres and revisit them anytime.
- **Honest Data Attribution**: Fees, batch sizes, and review notes are shown strictly as published in the Nextute & Edvizo snippets; unlisted fields are marked `"Contact for fees"` / `"Not listed"`.

## React Migration Guide

This project is structured to map 1-to-1 when you move it to React (e.g., Vite + React):

| Current File | Future React Equivalent |
| --- | --- |
| `data.js` | `src/data/institutes.js` (`export const INSTITUTES = ...`) |
| `styles.css` | `src/styles/globals.css` (keep CSS variables & classes directly) |
| `components.js` → `InstituteCard` | `src/components/InstituteCard.jsx` |
| `components.js` → `CategoryChip` | `src/components/CategoryChip.jsx` |
| `components.js` → `AreaHubCard` | `src/components/AreaHubCard.jsx` |
| `components.js` → `DetailModalBody` | `src/components/DetailModal.jsx` |
| `components.js` → `CompareTable` | `src/components/CompareModal.jsx` |
| `components.js` → `ShortlistContent` | `src/components/ShortlistDrawer.jsx` |
| `components.js` → `HelperQuizBody` | `src/components/HelperQuizModal.jsx` |
| `app.js` → `state` & `getFilteredInstitutes()` | `useState` + `useMemo` in `App.jsx` (or `useCoachingStore` hook) |
| `app.js` → `readStorage` / `writeStorage` | `useLocalStorage` custom hook |
