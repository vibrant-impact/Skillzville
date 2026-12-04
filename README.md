# Skillzville – Skill-Swap / Peer Learning App

<img src="skillzville.gif" alt="Skillzville Walkthrough" width="800">

A full-stack TypeScript and Node.js peer-learning web application that allows users to register, sign in, manage personal teaching offers and learning requests, bookmark skills, customize their profile photo, connect with peers, and discover skills across the community.

## Group Members

* Stephanie Otteson
* Sheilamae Dalisayduremdes
* Louise Rennick / Kate Redman

---

## Project Overview

Skillzville connects learners, builders, and creators to swap practical skills. Users can create personal skill listings indicating whether they want to **Teach (Offer)** or **Learn (Request)** a skill, categorize listings across seven domains, filter and bookmark listings in the community directory, explore member profiles, upload profile avatars, send connection/swap messages, toggle persistent Light/Dark mode, and manage workspace tabs from their personal dashboard.

## Implemented Features

* **Landing Page & 1-Click Demo Access (`index.html`):** Polished landing experience featuring community highlights, a 3-step *How Skillzville Works* walkthrough, category quick-jump links, sign-in/registration tabs, and 1-click team demo logins backed by persistent `localStorage` session state.
* **5-Tab Personalized Dashboard (`dashboard.html`):** Profile avatar header, summary statistics (`My Skills`, `Teaching`, `Learning`), listing management (edit and delete), and workspace tabs for **Skills Teaching**, **Skills Learning**, **Swap Requests** (`Accept Swap` / `Decline`), **Saved Skills**, and **Messages** (with message deletion), plus a quick-access **Account Settings** link.
* **Account Settings & Profile Photo Uploads (`account.html`):** Profile management page supporting name, email, bio, and password updates verified against the user's current password (`PATCH /api/users/:userId`), with client-side HTML5 canvas resizing (`240 × 240` JPEG) and automatic avatar/initials synchronization across the Dashboard and Members directory.
* **Skill Editor (`postSkill.html`):** Create and update personal skill listings with category, proficiency level, estimated hours, and Teach/Learn listing type.
* **Community Skill Directory (`browse.html`):** Public browse page with real-time keyword search, category `<select>` dropdown filter, listing-type toggle (`All Listings`, `Skills Offered`, `Want to Learn`), star bookmarking, and one-click **Propose Swap**.
* **Community Members Directory (`members.html`):** Searchable peer directory displaying member avatars or initials, bios, teaching/learning counts, expandable member profile spotlights, and quick connection links.
* **Connect & Swap Request Form (`contact.html`):** Dedicated connection form with pre-filled swap summaries, form validation, live character counter, and message persistence.
* **Persistent Dark Mode (`themeService.ts`):** Dynamic navbar theme toggle (`☾ Dark` / `☀ Light`) saved in `localStorage` (`skillzvilleTheme`) with cohesive high-contrast styling across all seven pages.
* **Validated REST API (`backend/server.cjs`):** Custom Node.js HTTP server with server-side validation, structured HTTP error responses, and JSON persistence (`backend/data/skillzvilleSeed.json`).

## Future Stretch Enhancements

* **Star Ratings & Peer Reviews:** Add review and star-rating functionality after completed skill swaps.
* **Mutual Match Badges:** Highlight reciprocal Teach/Learn skill matches automatically on the Browse directory.

## Technology Stack

* **Frontend:** TypeScript (ES2020 modules), HTML5, CSS3 (`frontend/`)
* **Backend & REST API:** Node.js native HTTP server (`backend/server.cjs`) with server-side validation
* **Database:** Local JSON persistence (`backend/data/skillzvilleSeed.json`)
* **Version Control:** Git and GitHub (`wddtechnologies/EveningGroup`)

## Project Structure

```text
EveningGroup/
├── backend/
│   ├── data/
│   │   └── skillzvilleSeed.json   # Persistent JSON database for users, skills, and messages
│   └── server.cjs                 # Static file server + validated /api/* REST endpoints
├── frontend/
│   ├── dist/                      # Compiled JavaScript output (generated on build)
│   ├── src/
│   │   ├── models/                # Shared TypeScript interfaces and category constants
│   │   ├── pages/                 # Page controllers (landingAuth, browseSkills, dashboard, members, postSkill, contact, account)
│   │   └── services/              # REST API client services (authService, skillDataService, themeService)
│   ├── styles/
│   │   ├── skillzvilleMain.css    # Shared application stylesheet, navy-to-teal & dark mode themes
│   │   └── contactForm.css        # Connect / swap request form stylesheet & dark mode overrides
│   ├── index.html                 # Landing, highlights, sign-in, and registration page
│   ├── browse.html                # Public skill directory with search, filters, bookmarks, and swap actions
│   ├── dashboard.html             # Logged-in 5-tab workspace dashboard and swap/message management
│   ├── members.html               # Searchable community members directory and profile spotlights
│   ├── postSkill.html             # Create and edit skill listing form
│   ├── contact.html               # Peer connection and pre-filled swap request form
│   ├── account.html               # User profile settings, password update, and avatar uploader
│   └── tsconfig.json              # TypeScript compiler configuration
├── package.json
├── PROJECT-PLAN.md
└── README.md
```

## REST API Endpoints

Running `npm start` launches both the frontend and REST API on `http://localhost:4200`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users` | Retrieve registered users (passwords omitted) |
| `POST` | `/api/users` | Register a new user account with validation |
| `PATCH` | `/api/users/:userId` | Update user profile fields (`fullName`, `email`, `bio`, `newPassword`, `profilePhoto` / `avatarUrl`) with current password verification |
| `PATCH` | `/api/users/:userId/saved` | Toggle bookmarked skill IDs for a user |
| `POST` | `/api/auth/login` | Authenticate user credentials |
| `GET` | `/api/skills` | Retrieve all skill listings |
| `POST` | `/api/skills` | Create a new skill listing with validation |
| `PATCH` | `/api/skills/:skillId` | Update an existing skill, swap status (`available`, `pending`, `matched`), or requester metadata |
| `DELETE` | `/api/skills/:skillId` | Delete a skill listing |
| `GET` / `POST` | `/api/messages` | Retrieve or send peer connection messages |
| `DELETE` | `/api/messages/:messageId` | Delete a message from a user's dashboard inbox |

## Team Responsibilities

| Member / Role | Responsibility |
| :--- | :--- |
| **Stephanie Otteson** (Lead / Full-Stack Architecture & Integration) | Repository architecture (`frontend/` & `backend/`), REST API validation (`server.cjs`), shared models/services, Landing/Auth, Browse Directory, Members Directory, Dashboard tabs/bookmarks/messages, Dark Mode (`themeService.ts`), and team code integration |
| **Sheilamae Dalisayduremdes** (Forms, Connect & Account Settings) | Skill creation/editing form (`postSkill.html` / `postSkillPage.ts`), Connect/Swap request form (`contact.html` / `contactPage.ts` / `contactForm.css`), and Account Settings / Avatar upload page (`account.html` / `accountPage.ts`) |
| **Louise Rennick / Kate Redman** (Dashboard UI & Profile Badges) | Personal dashboard (`dashboard.html` / `dashboardPage.ts`), Account Settings navigation CTA, profile avatar badges and initials fallbacks across Dashboard & Members, Browse category dropdown UX feedback, and documentation |

## Installation and Setup

1. Clone the shared GitHub repository from the `main` branch:

   ```bash
   git clone -b main https://github.com/wddtechnologies/EveningGroup.git
   ```

2. Navigate to the project directory:

   ```bash
   cd EveningGroup
   ```

3. Ensure you are on the `main` branch and pull the latest changes:

   ```bash
   git switch main
   git pull origin main
   ```

4. Install dependencies, compile TypeScript, and start the server:

   ```bash
   npm install
   npm start
   ```

5. Open the application in your browser:

   **Application URL:** <http://localhost:4200>

### Demo Login Credentials

Use the **1-Click Team Demo Login** buttons on the landing page or sign in with password `password123`:

* `stephanie.otteson@triosstudent.com`
* `sheilamae.dalisayduremdes@triosstudent.com`
* `kate.redman@triosstudent.com`

### Stopping the Application

Press `Ctrl + C` in the terminal to stop the Node.js server.

## Data Storage & Scope Note

The application persists user accounts, profile avatars, skill listings, and connection messages directly to `backend/data/skillzvilleSeed.json` through the Node.js REST API, while active login sessions and theme preferences are stored in browser `localStorage`. Authentication and connection messages are simulated for educational demonstration purposes—use fictional accounts and demo passwords only.
