# CALENDER — Daily Catholic Spiritual Companion

**CALENDER** is a full-stack Catholic spiritual companion inspired by the Catholic liturgical tradition and the Congregation of the Brothers of Charity in Rome (*Deus Caritas Est*).

## Key Features
- **Home Sanctuary Dashboard**: Automatic timezone-aware daily date display with animated date transitions, real-time 3D glass analog watch clock, Daily Reading (First Reading, Responsorial Psalm, Second Reading, Gospel, Saint of the Day), and Daily Spiritual Reflection.
- **Editable Sacred Emblem**: Default luminous Christian cross at the top center, replaceable directly from desktop or mobile gallery with interactive crop, zoom, positioning, and permanent persistence.
- **Real Catholic Liturgical Calendar**: Full Gregorian calendar computing Easter, Advent, Lent, Sacred Triduum, Eastertide, Ordinary Time, Lectionary cycles (A/B/C and I/II), Solemnities, Feasts, Memorials, official community events, and user personal spiritual events.
- **Unique Floating Glass Window System**: Five 3D glass navigation buttons (`HOME`, `CALENDAR`, `ROSARY`, `NOVENA`, `SETTINGS`) plus `Bible` and `Admin` windows—every window is draggable, resizable, minimizable, maximizable, and supports multi-window layering across desktop, tablet, and mobile.
- **Complete Interactive Holy Rosary**: Interactive 67-step SVG bead chaplet covering Joyful, Sorrowful, Glorious, and Luminous Mysteries, traditional prayers, optional spoken audio, auto-progression, pause/resume, and saved progress.
- **Novena Center**: Six complete 9-day Catholic Novenas (Sacred Heart of Jesus, Divine Mercy, St. Joseph, Our Lady of Perpetual Help, Holy Spirit, and Brothers of Charity Rome Spirituality) plus admin-published Novenas, personal intentions, and reminders.
- **Complete 73-Book Catholic Bible Library**: Full Douay-Rheims (Challoner) Catholic Canon from Genesis to Revelation (Apocalypse), including all 7 Deuterocanonical books, keyword search across all 35,839 verses, bookmarks, favorites, sharing, and reading history.
- **Administrator Control Panel & Security**: Protected by both `scrypt`-hashed password authentication (with first-run setup claim, recovery code reset, and `Authorization: Bearer` tokens) and Cloud Firestore RBAC (`admins` collection + hardened `firestore.rules`).

## Installation & Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` if setting optional secrets:
   - `ADMIN_PASSCODE`: Optional fixed passcode for the Admin Vault. Leave blank to claim your administrator password through the first-run setup UI.
   - `ADMIN_RECOVERY_CODE`: Optional recovery code for resetting a forgotten Admin Vault password.
   - `PORT`: Server port (defaults to `3000`).

3. **Run in development mode**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Database & Firebase Setup
- Firebase configuration lives in `firebase-applet-config.json`.
- Database entities and collection paths are documented in `firebase-blueprint.json`.
- Security rules are defined in `firestore.rules` and audited with `@firebase/eslint-plugin-security-rules`:
  ```bash
  npx eslint firestore.rules
  ```
- Google Sign-In establishes authenticated user accounts and syncs personal events, Rosary progress, Novena progress, Bible notes, preferences, and prayer intentions to Cloud Firestore.

## Administrator Setup
1. Click **Admin** in the top header (or **Administrator Login** inside Settings).
2. On first run (when `ADMIN_PASSCODE` is not set), enter and confirm a password (minimum 8 characters) to claim the server vault.
3. Optionally click **Sign in with Google Admin** using your authorized administrator email to synchronize official daily readings, reflections, custom novenas, events, and branding to Cloud Firestore.
4. Use the **Users, Roles & Backup** tab to export or restore complete JSON backups at any time.

## Production Build & Hosting
```bash
npm run lint
npm run build
NODE_ENV=production npm start
```
`npm start` executes `node server.ts`, serving the compiled `dist/` bundle alongside all `/api/*` Scripture, liturgical calculation, and admin vault routes.
