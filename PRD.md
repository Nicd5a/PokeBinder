# PRD.md — PokéBinder

## 1. Overview

PokéBinder is a simple, visually appealing web app to track your Pokémon TCG collection. Users browse series, explore sets, view cards, and add or remove them from their collection.

**Goal:** A fast, minimal, yellow-themed card binder with no login, backend, or unnecessary features.

## 2. Core Features

### Tab 1: Explore
- Browse Pokémon TCG series and sets.
- Display set logos, names, release dates, and card counts when available.
- Open a set to browse its cards in a responsive image grid.
- Show card artwork, name, collector number, rarity, and relevant details.
- Search by name or card number; filter by rarity.
- Add or remove cards with a single click.
- Clearly indicate cards already in the collection.

### Tab 2: My Collection
- Display all owned cards with their artwork and details.
- Search, filter, and sort cards.
- Show total cards, sets collected, and set completion percentages.
- Switch between grid and compact list views.
- Open cards for a larger image and additional details.

Each card is either owned or not owned. Duplicate quantities are not needed.

## 3. Design

- **Theme:** Bright yellow, black, white, and warm off-white.
- Bold typography, rounded cards, subtle shadows, and clean spacing.
- Minimal, playful, polished, and card-art focused.
- Two main tabs: Explore and My Collection.
- Responsive desktop and mobile layouts.
- Clear loading, empty, and error states.
- Avoid clutter, excessive animations, and unnecessary features.

## 4. Tech Stack

- **React + Vite** — application and development.
- **TypeScript** — type safety.
- **Tailwind CSS** — styling.
- **Lucide React** — icons.
- **TCGdex API** — Pokémon card data, series, sets, rarities, and images.
- **localStorage** — persistent collection.
- **Vercel** — deployment.
- **npm** — package management.

No backend, database, authentication, or accounts.

## 5. Data & Persistence

Use [TCGdex](https://tcgdex.dev) as the source of truth for card and set information.

- Store unique card IDs in localStorage.
- Save changes immediately and restore the collection on app startup.
- Preserve the collection across refreshes and browser sessions.
- Cache fetched data where practical.
- Handle API errors gracefully without losing saved collection data.
- Display card images using TCGdex image URLs and show available metadata.

**Important:** The collection is stored locally on the user's device. Clearing browser data can erase it; cloud sync and backups are out of scope.

## 6. Requirements

- Browsing, searching, filtering, and adding/removing cards must work.
- Collection data must survive refreshes.
- Card artwork and available card information must be displayed clearly.
- Set completion statistics must be accurate.
- The app must work on mobile and desktop.
- Use accessible controls and image alt text.
- No paid services or API keys should be required for the basic app.

## 7. Out of Scope

No accounts, cloud sync, trading, pricing, marketplace, social features, deck building, AI, or duplicate quantities.

## 8. Acceptance Criteria

The app is complete when users can browse series and sets, view card images and details, manage their collection, search and filter cards, see collection statistics, and refresh the page without losing saved cards.

## 9. Implementation Order

1. Set up the project and visual theme.
2. Build the two-tab interface.
3. Integrate TCGdex series, sets, cards, and images.
4. Implement localStorage collection management.
5. Add search, filters, and completion statistics.
6. Polish mobile layouts and error handling.
7. Test persistence and deploy.

**Keep it simple:** Build only what is specified. Prioritize a beautiful interface, reliable local saving, and a smooth card-collecting experience.
