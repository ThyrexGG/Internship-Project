# HomeSweet — Project State & Architectural Blueprint
> **Document Version:** 1.4.0  
> **Status:** Production-Ready MVP & Premium UX Enhanced  
> **Last Verified Date:** December 6, 2026  
> **Target Repository:** `ThyrexGG/Internship-Project` (Branch: `main`)  
> **Primary Authors & Maintainers:** HomeSweet Core Engineering Team

---

## Table of Contents
1. [Executive Overview & Platform Identity](#1-executive-overview--platform-identity)
2. [Technology Stack & Dependency Inventory](#2-technology-stack--dependency-inventory)
3. [Repository Directory & File Breakdown](#3-repository-directory--file-breakdown)
4. [Routing Architecture & Route Catalog](#4-routing-architecture--route-catalog)
5. [Core Application Modules & Component Deep-Dive](#5-core-application-modules--component-deep-dive)
   - 5.1 [Resident / Renter Subsystem](#51-resident--renter-subsystem)
   - 5.2 [Biometric Identity & KYC Verification Subsystem](#52-biometric-identity--kyc-verification-subsystem)
   - 5.3 [Landlord & Host Operations Portal](#53-landlord--host-operations-portal)
   - 5.4 [Administrative Management Console](#54-administrative-management-console)
   - 5.5 [Shared Components & Cross-Cutting Services](#55-shared-components--cross-cutting-services)
   - 5.6 [360° Virtual Tour Subsystem](#56-360-virtual-tour-subsystem)
6. [Data Architecture & Firestore Schema Dictionary](#6-data-architecture--firestore-schema-dictionary)
7. [Security Architecture & Access Control Policies](#7-security-architecture--access-control-policies)
8. [Design System, Typography & CSS Architecture](#8-design-system-typography--css-architecture)
9. [Local Development, Build & Environment Configuration](#9-local-development-build--environment-configuration)
10. [Known Technical Limitations, Edge Cases & Roadmap](#10-known-technical-limitations-edge-cases--roadmap)
11. [Workflow Guidelines & Engineering SOPs](#11-workflow-guidelines--engineering-sops)

---

## 1. Executive Overview & Platform Identity

### 1.1 Purpose
**HomeSweet** is a full-stack, high-fidelity real estate and rental living platform tailored specifically for the Southeast Asian urban market, with initial primary focus on **Phnom Penh, Cambodia**. It unites property discovery, tenant rental applications, roommate matchmaking, digital lease agreements, ABA KHQR payments, and identity verification into a unified experience.

### 1.2 Core Personas & Roles
The platform is designed around three distinct user personas:
1. **Resident / Tenant (`role: 'resident'`):**
   - Discovers residential properties (condos, apartments, houses, studios) across Phnom Penh districts (Chroy Chongva, BKK1, Tonle Bassac, Sen Sok, Toul Kork, Chamkarmon, Daun Penh).
   - Submits formal rental applications with document uploads.
   - Finds and matches with compatible roommates via card-swiping interfaces.
   - Communicates in real-time with property managers and landlords.
   - Completes multi-step biometric identity verification (National ID + Face Matching + Liveness Scan).
   - Makes digital rent and deposit payments with automated PDF receipts.
2. **Landlord / Host (`role: 'landlord'`):**
   - Creates, edits, and manages property listings with geolocation auto-detection and Firebase Storage photo galleries.
   - Reviews and acts upon rental booking applications (Accept / Decline).
   - Inspects tenant identity verification records and chat histories.
   - Tracks rental revenue, invoices, and lease agreement states.
3. **Platform Administrator (`role: 'admin'`):**
   - Accesses a confidential administrative portal via hotkey (`Ctrl + Shift + A`); the console opens only for a signed-in admin account.
   - Audits KYC biometric verification submissions, inspecting user ID cards against live selfies with AI confidence scores, and approves or rejects applications.
   - Manages platform property inventories, moderates users, and audits digital lease contracts and payments.

### 1.3 Strict Terminology Standard
- **Strict "Tenant" Standard over "Renter":** In alignment with user and domain guidelines, all user-facing interfaces strictly employ **"Tenant" / "Tenants"** rather than "Renter / Renters" across the Admin Portal, Landlord Console, Property Details, and agreement documentation. "Renter" is deprecated in UI displays.
- **Cross-Portal Casing & Menu Consistency:** Sidebars, navigation buttons, and section headers across Admin, Landlord, and Settings portals follow strict Title Case standards (`Account Status`, `Settings`, `Add New Landlord`, `Add New Tenant`, `Add New Property`).
- **No "rentalus":** The platform strictly prohibits legacy terms such as "rentalus". Standard real estate nomenclature (**"Tenants"**, **"Landlords"**, **"Properties"**) is enforced everywhere.

---

## 2. Technology Stack & Dependency Inventory

### 2.1 Core Framework & Tooling
| Component | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Vue.js | `^3.2.13` | Reactive component architecture using Composition API (`<script setup>`) and Options API |
| **Routing** | Vue Router | `^4.6.4` | Single Page Application (SPA) HTML5 history routing and deep linking |
| **Build Tooling** | Vue CLI Service | `~5.0.0` | Webpack 5 bundling, Babel compilation, and local HTTPS dev server |
| **Linter & Quality** | ESLint + `plugin:vue` | `^7.32.0` / `^8.0.3` | Linting with `vue3-essential` and `eslint:recommended` rulesets |
| **Compiler** | Babel Core | `^7.12.16` | Modern ECMAScript transpilation |

### 2.2 Backend & Cloud Infrastructure
| Service | Provider / Library | Version | Role in Architecture |
| :--- | :--- | :--- | :--- |
| **Database** | Firebase Cloud Firestore | `^12.13.0` | Real-time NoSQL document store with live listeners (`onSnapshot`) |
| **Authentication** | Firebase Auth | `^12.13.0` | Email/Password auth, Google OAuth popup, auth token listener |
| **Cloud Storage** | Firebase Storage | `^12.13.0` | High-res property media, user avatars, and private KYC documents |
| **Media Service** | Cloudinary (`@cloudinary/vue`) | `^1.13.4` | Legacy cloud media delivery and URL generation |

### 2.3 Specialized Client-Side Libraries
| Library | Version | Exact Purpose |
| :--- | :--- | :--- |
| **`face-api.js`** | `^0.22.2` | Client-side TensorFlow.js neural networks for face detection (SSD MobileNet V1), 68 facial landmarks, and 128D facial descriptors for biometric verification. Models are hosted locally in `/public/models/`. |
| **`cropperjs`** | `^2.1.1` | Client-side interactive canvas image cropper for national ID card and passport alignment before OCR/biometric comparison. |
| **`html2pdf.js`** | `^0.14.0` | High-fidelity client-side PDF document compiler for rental lease agreements, official invoices, and receipt downloads. |
| **`core-js`** | `^3.8.3` | Modular standard library polyfills for cross-browser ECMAScript runtime support. |

---

## 3. Repository Directory & File Breakdown

```
Internship-Project-main/
├── .env                              # Local environment variables (Firebase config & keys)
├── .env.example                      # Template environment variable definitions
├── .gitignore                        # Git ignore specifications (node_modules, dist, .env)
├── babel.config.js                   # Babel transpilation preset config
├── cors.json                         # Firebase Storage CORS configuration for web uploads
├── .firebaserc                       # Default Firebase CLI project alias (internship-project-e6db4)
├── firebase.json                     # Firebase deployment manifest linking rules
├── firestore.indexes.json            # Firestore composite index declarations
├── firestore.rules                   # Production Cloud Firestore security & authorization rules
├── storage.rules                     # Production Firebase Storage access control policies
├── jsconfig.json                     # IDE JavaScript project path configuration
├── package.json                      # Project manifest, script commands, and dependencies
├── package-lock.json                 # Pinned dependency tree lockfile
├── vue.config.js                     # Vue CLI & Webpack config (HTTPS dev server, polyfills)
├── README.md                         # Project overview and pointer to documentation
├── docs/                             # Project state, legal policies & FECO301 course artefacts
│   ├── PROJECT_STATE.md              # Master architectural & engineering state document
│   ├── legal/                        # Data-protection policy & lease agreement review
│   └── feco301/                      # Charter, competitor scan, interview guide, Gantt & team contract
│
├── public/                           # Static assets served directly at root
│   ├── favicon.svg                   # Brand vector favicon
│   ├── favicon.ico                   # Fallback ICO favicon
│   ├── index.html                    # Root HTML document mounting #app with Google Fonts
│   ├── logo.png                      # Primary HomeSweet brand mark
│   ├── hero_sunset_villa.jpeg        # High-resolution hero imagery
│   ├── skystar_bedroom.jpeg          # Architectural property visual
│   ├── examples/                     # KYC validation test examples (id_good, selfie_good, etc.)
│   ├── homesweet/                    # Standardized high-res property catalog photography
│   └── models/                       # face-api.js pre-trained neural network weights & manifests
│       ├── tiny_face_detector_model-* # Fast face detection for the live head-turn check
│       ├── ssd_mobilenetv1_model-*   # Face detection weights
│       ├── face_landmark_68_model-*  # 68-point landmark detector weights
│       └── face_recognition_model-*  # 128D facial recognition descriptor weights
│
├── src/                              # Source application code
│   ├── App.vue                       # Root component, global CSS design tokens, admin hotkey listener
│   ├── main.js                       # Vue 3 application bootstrapper & router mounting
│   ├── router.js                     # Route table definitions, history mode, path mappings
│   ├── store.js                      # Centralized reactive state: property listings & search filter state
│   ├── firebase.js                   # Firebase app initialization and service exports (db, auth, storage)
│   │
│   ├── assets/                       # Bundled static assets (hero banners, deck illustrations)
│   ├── config/                       # Shared app configuration
│   │   └── legal.js                  # Legal policy version, consent builder, VUE_APP_KYC_MODE gate, 18+ age check (checkAge) & ID-handling notice text
│   │
│   ├── components/                   # Reusable UI components
│   │   ├── GlobalFooter.vue          # Universal application footer with legal & site navigation
│   │   ├── PrivacyHighlights.vue     # Privacy marks & short notices: "at a glance" tiles, sign-up notice, ID-step banner, footer strip
│   │   ├── NotificationDropdown.vue  # Real-time bell dropdown with category filters, unread badges & inline friend-request accept/decline
│   │   ├── Panorama360Viewer.vue     # Pannellum-based equirectangular 360° panorama viewer (drag to look, scroll to zoom)
│   │   ├── PropertyImage.vue         # Unified image component with shimmer skeleton & fallback
│   │   └── verification/             # Identity verification multi-step wizard components
│   │       ├── ProfileStep.vue       # Step 1: Personal profile, occupation & lifestyle habits
│   │       ├── IdUploadStep.vue      # Step 2: National ID / Passport capture & interactive crop
│   │       ├── FaceMatchStep.vue     # Step 3: Biometric face matching with face-api.js
│   │       ├── LivenessScanStep.vue  # Step 4: Real-time webcam liveness challenge (turn/blink)
│   │       └── SuccessStep.vue       # Step 5: Submission confirmation & pending review state
│   │
│   ├── services/                     # Cross-cutting business logic & service engines
│   │   ├── agreementService.js       # Agreement lifecycle state machine & seed contracts
│   │   └── locationService.js        # Geolocation, OpenStreetMap reverse geocoding & district resolver
│   │
│   └── views/                        # Route page views
│       ├── normal/                   # Resident & Renter Views
│       │   ├── HomeView.vue          # Core resident shell: Home, Favorites, Feeds, Messages, Settings
│       │   ├── LoginView.vue         # Email/Google Auth, role selection, password reset by email
│       │   ├── SetupAccountView.vue  # Post-signup redirect wrapper mounting VerifyAccountView
│       │   ├── SearchResultsView.vue # Split-screen search & interactive vector map engine
│       │   ├── PropertyDetailView.vue# Property presentation, gallery, amenities & action CTAs
│       │   ├── RentalApplicationView.vue # 4-step rental application wizard with Firestore persistence
│       │   ├── PaymentView.vue       # Payment checkout, ABA Bakong KHQR, invoice & PDF receipts
│       │   ├── ChatView.vue          # Two-column real-time Firestore messaging & attachments
│       │   ├── VerifyAccountView.vue # KYC stepper container with back navigation, split hero & dev bypass bar
│       │   ├── UserProfileView.vue   # Resident profile, friend request (send/accept/decline) & messaging entry
│       │   ├── FindRoommateView.vue  # Property-specific roommate application & split calculator
│       │   ├── RoommateMatchView.vue # Swipeable roommate deck with compatibility metrics
│       │   └── LegalView.vue         # User-facing Privacy Policy & Terms of Use (/privacy, /terms)
│       │
│       ├── landlord/                 # Landlord & Property Host Views
│       │   ├── LandlordNotification.vue # Landlord Operations Hub: listing creation, booking manager
│       │   └── LandlordProfileView.vue  # Public landlord credentials, ratings, listings & direct chat
│       │
│       └── admin/                    # Administrative Views
│           └── AdminPortalView.vue   # Master Admin Console: audits, KYC review, listings & agreements
```

---

## 4. Routing Architecture & Route Catalog

The routing system is configured via `src/router.js` using `createWebHistory()`. Below is the complete catalog of application routes:

| Route Path | View / Component | Name | Access Level | Description & Query / Params |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Redirects to `/login` | — | Public | Root redirection |
| `/login` | `LoginView.vue` | — | Public | Dual-tab login & registration, password reset by email |
| `/home` | `HomeView.vue` | — | Authenticated / Guest | Primary discovery feed, favorites, social feeds, settings |
| `/search` | `SearchResultsView.vue` | `SearchResults` | Public | Split-screen listing search with interactive vector map |
| `/property/:id` | `PropertyDetailView.vue` | `PropertyDetail` | Public | Comprehensive property detail view with photo gallery |
| `/property/:id/apply` | `RentalApplicationView.vue`| `RentalApplication` | Resident | 4-stage rental application form & lease agreement init |
| `/property/:id/payment`| `PaymentView.vue` | `PropertyPayment` | Resident | Property-linked checkout & rent/deposit settlement |
| `/payment` | `PaymentView.vue` | `Payment` | Resident | General checkout portal (supports `?id=<propId>`) |
| `/checkout` | Redirects to `/payment` | — | Resident | Convenience alias for payment checkout |
| `/property/:id/roommate`| `FindRoommateView.vue` | `FindRoommate` | Resident | Roommate application form for a specific property |
| `/roommate-match` | `RoommateMatchView.vue` | `RoommateMatch` | Resident | Join with five habits, see matches by score, ask, and chat only after both agree (see 6.10) |
| `/chat` | `ChatView.vue` | `Chat` | Authenticated | Live 2-column messaging interface with real-time sync |
| `/messages` | Redirects to `/chat` | — | Authenticated | Convenience alias for messaging |
| `/privacy` | `LegalView.vue` | `Privacy` | Public | User-facing Privacy Policy & data-protection notice |
| `/terms` | `LegalView.vue` | `Terms` | Public | User-facing Terms of Use |
| `/safety` | `LegalView.vue` | `Safety` | Public | Anti-scam policy (linked from the Terms and the footer) |
| `/verify-account` | `VerifyAccountView.vue` | — | Authenticated | 5-step biometric KYC account verification wizard (gated by `VUE_APP_KYC_MODE`) |
| `/setup-account` | `SetupAccountView.vue` | — | Authenticated | Post-registration verification onboarding wrapper |
| `/user-profile/:id` | `UserProfileView.vue` | `UserProfile` | Public / Resident | Resident public profile view with friend connect action |
| `/landlord-profile/:id`| `LandlordProfileView.vue` | `LandlordProfile` | Public | Public landlord verification badges, reviews & listings |
| `/landlord` | `LandlordNotification.vue` | — | Landlord / Host | Landlord operations dashboard & listing creation console |
| `/admin` | `AdminPortalView.vue` | `AdminPortal` | Secret / Admin | Administrative management console (Signed-in admin account required) |
| `/admin/login` | Redirects to `/admin` | — | Public | Convenience alias for admin entry |
| `/admin/verifications` | `AdminPortalView.vue` | `AdminVerifications`| Admin | Direct deep link to verification requests auditing tab |

### 4.1 Global Hotkey & Admin Access
To access the administrative console discreetly from any screen in the application, a global keyboard listener is mounted in `src/App.vue`:
- **Shortcut:** `Ctrl + Shift + A` (Windows / Linux) or `Cmd + Shift + A` (macOS).
- **Behavior:** Immediately redirects the browser to `/admin`, opening the admin sign-in gate.

---

## 5. Core Application Modules & Component Deep-Dive

### 5.1 Resident / Renter Subsystem

#### 1. `HomeView.vue` (Core Shell)
- **Navigation Tabs:** Managed via `activeTab` ref (`home`, `favorite`, `feeds`, `messages`, `settings`), persisted across browser navigation via `sessionStorage.getItem('homeActiveTab')`.
- **Top Navigation Bar:**
  - Dynamic brand mark with logo.
  - Search trigger input that routes directly to `/search`.
  - **"Become a Host"** CTA button that switches directly to the Host Upgrade onboarding view.
  - Compact **`NotificationDropdown.vue`** bell icon with live unread counter.
  - Profile menu button that navigates directly to user settings.
- **Home Tab:** Filter pills (All, Condo, Apartment, House, Studio), property search input, featured listings carousel, responsive property grid (4-column layout on >=1360px screens, 3-column desktop, 2-column tablet, 1-column mobile), 1.04x card zoom on hover, and accessible heart favorite button with vibrant `#E11D48` state and `heartPop` bounce animation.
- **Favorite Tab:** Displays saved properties with live store synchronization and direct one-click navigation to property details.
- **Feeds Tab:** Community social wall where residents and landlords post updates, queries, and lifestyle stories with photo upload integration, like counts, and real-time comment threads.
- **Messages Tab:** Integrated chat launcher routing seamlessly to `/chat`.
- **Settings Subsystem (`activeTab === 'settings'`):**
  - Modern spatial layout with elevated sidebar items and an elevated main card (`var(--shadow-elevation-2-specular)`).
  - `profile`: Edit first/last name, phone, relationship status, university, job, hobbies, address details, avatar upload to Firebase Storage with floating edit button. Standardized outline SVG icons and matching form labels.
  - `rentals` (**Rental Dashboard** via `RentalDashboard.vue`): Comprehensive tenant dashboard displaying:
    - **KPI Metrics:** 4 summary cards (Currently Renting, Monthly Rent, Past Rentals, Pending Applications).
    - **Segmented Filter Pills:** `All Rentals`, `Currently Renting`, `Past Rentals`, `Applications`.
    - **Currently Renting (Active Lease):** Hero property card (Skystar Condo Premium - Unit 14B) with live lease countdown timeline and progress bar, rent breakdown ($450/mo), next due date, verified landlord card (`Skystar Asset Management`), and co-tenant roommate stack (`Yim Vatey`, `Muy Leng`).
    - **Interactive Actions:** Direct shortcuts for "Pay Rent" (`/payment`), "View Lease Agreement" (interactive Tenancy Contract modal with digital signatures and PDF download), "Contact Landlord" (`/chat`), and "Request Maintenance" (service ticket modal syncing to Firestore `notifications`).
    - **Past Rentals (History):** Completed tenancies (`Riverside Boutique Residence`, `Urban Garden Apartment`) with deposit return verification, 5-star ratings, and official tenancy statement modal.
    - **Pending Applications:** Real-time Firestore sync with `rental_applications` collection allowing withdrawal or property review.
    - **Deep-linking:** Direct navigation support via `/home?tab=settings&subtab=rentals`.
  - `security`: Elevated list groups for password change, 2FA toggle, and account privacy.
  - `verification`: Account KYC status banner displaying real-time verification state (`unverified`, `pending`, `verified`, or `rejected`) with actionable "Verify Now" button.
  - `upgrade`: Resident-to-Host upgrade request form writing to `landlord_applications`.
- **Floating Bottom Nav Bar:** Capsule navigation bar supporting mobile swipe/tap interactions with active pill indicators and automatic scrolling visibility behaviors.

#### 2. `SearchResultsView.vue` (Map & Discovery Engine)
- **Layout Architecture:** Split-screen layout inspired by Airbnb and Plum Guide. Left column renders property card stream; right column renders an interactive visual map.
- **Dual-Mode Map Engine:**
  - **Google Maps Canvas:** Automatically binds to `window.google.maps` if an API key is supplied.
  - **Interactive Vector Fallback:** When offline or when no Google Maps API key is configured, the view renders a proprietary SVG vector map of Phnom Penh. It accurately projects real-world latitude/longitude coordinates (`11.5400`–`11.5950` N, `104.8850`–`104.9350` E) onto a 2D canvas with interactive price pins, river geometries (Mekong / Tonle Sap), district boundary labels, and marker click synchronizations.
- **Filter & Sort Popover:** Real-time filtering by property type, price range slider ($50–$610+), bedroom and bathroom counts, amenities checklist, and rental term period (Short-term / Long-term).
- **Fullscreen Mode:** Toggle button expands the map to 100% viewport width with floating listings overlay.

#### 3. `PropertyDetailView.vue` (Marketplace Showcase & Booking Engine)
- **Top Navigation & Breadcrumbs:** Back to listings link, breadcrumbs hierarchy (`Home / Phnom Penh / Property Name`), native Web Share API with clipboard fallback, and accessible heart favorite toggle with `heartPop` micro-interaction.
- **Mosaic Photo Gallery (Desktop):** 5-image balanced mosaic layout (1 large hero photo on left, 4 supporting photos in a 2x2 grid on right) with subtle 1.03x hover zoom and a floating **"Show all photos"** button.
- **Full-Screen Interactive Lightbox Modal:**
  - Darkened frosted backdrop (`rgba(12, 10, 9, 0.94)` with `backdrop-filter: blur(16px)`).
  - Photo counter indicator, close button (`✕`), Next/Prev buttons, and bottom thumbnail carousel strip.
  - Keyboard navigation listener (`ArrowLeft`, `ArrowRight`, `Escape`).
- **360° Virtual Tour:** When `property.panoramaUrl` is set, a dark pill button ("360° Virtual Tour") renders stacked directly above the "Show all photos" button on both desktop mosaic and mobile hero layouts. Clicking it opens a fullscreen modal hosting `Panorama360Viewer.vue` (see [5.6](#56-360-virtual-tour-subsystem)). Listings without a `panoramaUrl` simply don't render the trigger.
- **Two-Column Marketplace Layout:**
  - **Left Column:**
    - *Host Intro Card:* Verified landlord avatar, checkmark, response rate badge, and quick "Chat Host" button.
    - *Bento Property Highlights:* Responsive bento grid with Large cards (Bedrooms, Bathrooms), Medium cards (Floor area, Furnished type), and Small amenity tiles rendered dynamically from `property.amenities`.
    - *About This Home:* Architectural narrative and specifications.
    - *"Explore Like a Local" / Neighborhood Guide:* Categorized authentic Phnom Penh landmarks (Universities, Cafes, Supermarkets, Hospitals) with walking distances, plus an interactive map preview card displaying latitude/longitude coordinates and a Google Maps deep link.
    - *Verified Tenant Reviews:* Summary rating score (4.9/5.0) and resident testimonial cards.
    - *Direct Channels:* Facebook, Telegram, and hotline pills.
  - **Right Column — Sticky Booking Card (`position: sticky; top: 90px`):**
    - Floating card with `var(--shadow-elevation-3-specular)`.
    - Move-in date picker, lease duration selector pills (`3 Mo`, `6 Mo`, `1 Yr` — the `1 Mo` option was deliberately removed to steer bookings toward longer, more stable leases), and occupant counter.
    - Live pricing breakdown (Rent, Refundable Deposit, Utilities, Total due at signing).
    - Primary CTA: **"Rent House / Apply"** (`/property/:id/apply`).
    - Secondary CTAs: **"Pay Deposit Now"** (`/property/:id/payment`) and **"Find Roommate to Split"** (`/property/:id/roommate`).
- **Mobile Viewport Optimization (390px):**
  - Seamlessly collapses into a single-column layout with zero horizontal overflow.
  - Switches desktop mosaic to a swipeable mobile hero carousel with photo counter pill.
  - Features a fixed bottom action bar with monthly price and a high-priority "Rent House" button.

#### 4. `RentalApplicationView.vue` (Lease Application Wizard)
- **Step 1: Application Form:** Applicant identification, employment info, proposed lease duration (6, 12, 18, 24 months), desired move-in date, and legal declarations.
- **Step 2: Upload Documents:** File upload inputs for Government ID / Passport, Proof of Employment / Income, and Bank Statements.
- **Step 3: Review & Terms:** Real-time calculation of monthly rent, security deposit (typically 2x monthly rent), estimated utilities, and VAT.
- **Step 4: Confirmation & Submission:** Persists the complete application record to Firestore `rental_applications` collection with status `'pending'`, generates an automated system notification for the landlord, and returns an application tracking reference ID.

#### 5. `PaymentView.vue` (Checkout & KHQR Settlement)
- **Checkout Stages:** Step 1: Payment Method Selection -> Step 2: Billing Information -> Step 3: Transaction Processing & Confirmation -> Step 4: Digital Receipt Modal.
- **Supported Payment Gateways:**
  - **ABA PAY / Bakong KHQR:** Generates a standard Cambodian National Bank KHQR code for instant mobile banking checkout.
  - **Credit / Debit Cards:** Mastercard and Visa card entry with client-side Luhn validation formatting.
  - **Bank Transfer / Wing:** Manual account reference instructions.
- **Invoice Breakdown:** Base rental charge, security deposit line-item, promotional discount code calculation, 10% VAT calculation, and grand total.
- **Receipt Generation:** Integrated `html2pdf.js` engine renders and exports a pixel-perfect, branded PDF invoice document for the resident's tax and lease records.
- **Firestore Recording:** Commits the transaction to the `payments` collection with timestamps, user ID, landlord ID, and settlement status.

#### 6. `ChatView.vue` (Real-Time Communication Hub)
- **Interface:** Split two-column layout matching modern messaging platforms (Telegram / WhatsApp).
- **Conversation List:** Real-time list of active chat threads with unread message badges, avatar status rings, and timestamp formatting.
- **New Conversation Search:** Search field over the `users` collection to start a chat with someone not yet in the thread list; selecting a result opens (or creates) a deterministic chat doc keyed `[uidA, uidB].sort().join('_')`.
- **Live Synchronization:** Listens to Firestore `messages` and `chats/{chatId}/messages` using `onSnapshot()` for instant bidirectional communication.
- **Media & Document Sharing:** Integrated file inputs supporting image attachments (JPEG, PNG) and PDF document transfers.
- **In-Chat Search:** Instant client-side text filtering to search through conversation message history.
- **Timestamp Dividers:** A time divider renders above a message only when its timestamp differs from the previous message's — consecutive messages sent in the same minute no longer each repeat their own divider.
- **Known Gap:** Guest-mode browsing never calls Firebase Auth, so chat writes from a guest session silently fail the `isAuthenticated()` rule check; chat requires a real signed-in account.

#### 7. `UserProfileView.vue` (Resident Public Profile & Friend Connections)
- Public profile page for a resident, reachable from chat, search results, and roommate matching.
- **Friend Request Flow (not a one-click toggle):** The primary action button reflects one of four states — `friendStatus`: `'none'` ("Add Friend"), `'pending_sent'` ("Request Sent" / cancel), `'pending_received'` ("Accept" / "Decline"), or `'friends'` ("Friends"). Sending a request creates a `friend_requests/{fromUid}_{toUid}` document with `status: 'pending'`; accepting flips it to `'accepted'`; declining or cancelling deletes it.
- `checkFriendStatus()` resolves state via `where('fromUid', ...)` / `where('toUid', ...)` queries rather than a direct `getDoc` on a possibly-nonexistent document, because Firestore rules throw `permission-denied` (not "not found") when `resource.data` is read off a doc that doesn't exist yet.
- The one-time `onAuthStateChanged` listener unsubscribes itself after its first fire to avoid a stale re-check clobbering the button back to "Add Friend" right after a successful send.

---

### 5.2 Biometric Identity & KYC Verification Subsystem

The identity verification pipeline (`src/views/normal/VerifyAccountView.vue` and `src/components/verification/`) establishes a fraud-resistant user base through automated client-side neural networks. Before entering the wizard, a modal gate controlled by `KYC_MODE` (`src/config/legal.js`, via `VUE_APP_KYC_MODE`: `'off' | 'test' | 'live'`, defaulting to `'test'`) blocks submissions when `'off'`, requires explicit synthetic-ID attestation and disables external OCR in `'test'`, or records versioned consent (`buildConsentRecord`) in `'live'`.

```
[Step 1: Profile Details] ──> [Step 2: National ID Upload] ──> [Step 3: Biometric Face Match]
                                                                        │
[Step 5: Pending Review] <── [Step 4: Interactive Liveness Scan] <──────┘
```

#### Step 1: Profile & Lifestyle Information (`ProfileStep.vue`)
- Gathers applicant legal identity details: First Name, Last Name, Phone Number, Date of Birth, Gender, Nationality, and Emergency Contact.
- Captures lifestyle habits (e.g., Early Bird, Night Owl, Pet Friendly, Non-Smoker) that populate the user's roommate matching profile.

#### Step 2: Document Capture & Cropping (`IdUploadStep.vue`)
- Supports upload or webcam capture of Cambodian National ID Cards or Passports.
- Integrates `cropperjs` to allow users to align, rotate, and crop document borders cleanly.
- Simulates automated MRZ/document data extraction (National ID number, issue date, nationality).

#### Step 3: Neural Face Matching (`FaceMatchStep.vue`)
- Initializes three neural models from `face-api.js`:
  1. `ssdMobilenetv1`: Detects facial bounding boxes with high confidence.
  2. `faceLandmark68Net`: Extracts 68 facial landmark coordinates (eyes, nose, mouth contour).
  3. `faceRecognitionNet`: Computes a 128-dimensional biometric descriptor vector.
- Compares the facial descriptor extracted from the ID document against a captured user selfie.
- Computes Euclidean distance and converts it to a percentage match score (e.g. 98.4%).
- Enforces an automated threshold requirement (> 80%) before allowing progression.

#### Step 4: Interactive Liveness Challenge (`LivenessScanStep.vue`)
- Activates the device webcam in real-time within a guide oval and uses the small face detector.
- Has a 45-second limit; if the turns are not detected the request goes to manual review with `livenessPassed: false`.
- Issues dynamic, anti-spoofing micro-challenges to detect photo/screen replay fraud:
  - Detection of head rotation (Left / Right) by tracking nose bridge displacement relative to eye corners.
  - Eye blink detection via eye aspect ratio (EAR) analysis.
- Confirms biological presence before enabling final submission.

#### Step 5: Submission & Admin Review State (`SuccessStep.vue`)
- **Strict Security Guard:** The client-side wizard **never** self-grants `verificationStatus = 'verified'`.
- Submits the complete payload (ID photo URL, live selfie URL, face match score, liveness result) to the `verification_requests` Firestore collection with status `'pending'`.
- Updates the user's record in `users/{userId}` to `verificationStatus: 'pending'`.
- Dispatches a high-priority notification to the Admin Portal.
- Renders an informative pending review status card with estimated completion time (typically 24 hours).

---

### 5.3 Landlord & Host Operations Portal

#### 1. `LandlordNotification.vue` (Operations & Management Console)
- **Spatial Elevation & Theme Architecture:** Fully upgraded with warm taupe header (`#5C4E4E`), elevated sticky top navigation (`var(--shadow-elevation-2-specular)`), elevated sidebar, and pure white cards with dual shadows and specular highlights replacing legacy flat gray boxes.
- **Financial & Performance Dashboard:**
  - *Monthly Collection Donut Card:* Floating summary card (`var(--shadow-elevation-2-specular)`) with SVG donut visualization, collected breakdown, and occupancy metrics.
  - *KPI Quick Stats Grid:* 4-column metric cards with soft colored pill icons (*Total Properties*, *Monthly Revenue*, *Active Tenants*, *Maintenance Requests*) with subtle hover lift interactions.
  - *Properties & Payments Tables:* Clean elevated table cards (`var(--shadow-elevation-1-specular)`) with responsive horizontal scrolling.
- **Notification Center & Booking Manager:**
  - Real-time stream of incoming tenant applications with unread dot indicators and elevated notification rows.
  - Comprehensive booking details card with property thumbnail, move-in duration, and tenant contact chips.
  - **One-Click Actions:** Accept application (transitions to agreement creation), Decline application, or Open direct chat with applicant.
- **Leasing & Rental Catalog:**
  - Multi-column property grid with 1.02x card lift on hover and specular highlights.
  - Digital lease management table with status pills and tenant identifiers.
- **Listing Creation Pipeline (`activePage === 'create'`):**
  - Elevated drag-and-drop media upload area and multi-column specification form sections.
  - Geolocation auto-detection via `locationService.js` and AI description generator.
  - Elevated publish button with smooth hover elevation.

#### 2. `LandlordProfileView.vue` (Public Landlord Portfolio)
- Public profile page accessible by prospective tenants with elevated identity badge and credentials.
- Overall rating summary, responsiveness metrics (e.g., "Responds within 1 hour"), and tenant reviews.
- Portfolio catalog displaying all listings operated by this landlord.
- Embedded direct chat tab for immediate tenant inquiries.

---

### 5.4 Administrative Management Console

#### `AdminPortalView.vue`
- **Security Access Control:**
  - The browser gate admits only a signed-in account that is an admin by verified email or `users/{uid}.role == 'admin'` (the old visible PIN was removed). It is a convenience check only.
  - Backend Firestore access is strictly validated via `firestore.rules` checking Firebase Auth token claims or admin email lists.
- **Spatial Elevation Architecture:**
  - Sticky top bar with `var(--shadow-elevation-2-specular)` and specular edge highlights.
  - Elevated sidebar with active pill badge and smooth transition curves.
- **Console Navigation Tabs:**
  1. **Dashboard Tab:** Elevated System Performance KPI cards (*Landlords*, *Students*, *Revenue*, *House Properties*) with 16px border-radii and hover elevation, plus an elevated activity logs table container.
  2. **Verifications Tab:** Dedicated audit queue for identity submissions. Features 4 status KPI summary cards (*Pending Review*, *Approved & Verified*, *Rejected / Action Needed*, *Total Submissions*), elevated search pill, and side-by-side applicant document inspection.
  3. **Verification Dossier Modal (`var(--shadow-elevation-4-specular)`):** 20px rounded floating modal displaying side-by-side ID card photo versus live webcam selfie, biometrics match percentage, liveness confidence score, and single-click **Approve** or **Reject** decisions (with customizable rejection feedback).
  4. **Houses / Properties Tab:** Catalog of all active listings across Phnom Penh with elevated filter toolbar and property edit modals.
  5. **Agreements Tab:** Digital lease agreement manager powered by `agreementService.js` displaying contract status (`draft`, `pending_landlord`, `pending_tenant`, `active`, `completed`, `cancelled`).
  6. **Users Tab:** Complete resident and landlord directory with role management, status toggling, and verification badges.

---

### 5.5 Shared Components & Cross-Cutting Services

#### 1. `NotificationDropdown.vue`
- Compact, unobtrusive bell dropdown positioned in the top navigation bar.
- Replaces bulky fullscreen notification views with an interactive popdown.
- Features:
  - Category filter pills (`All`, `Bookings`, `Payments`).
  - Real-time unread count pill badge (`99+` formatting).
  - Single-click **"Mark all read"** action updating both local state and Firestore documents.
  - Keyboard accessible (`Escape` to close) and click-outside dismissal.
  - **Inline Friend Requests:** `fetchFriendRequests()` queries `friend_requests` for `where('toUid', '==', myUid) && where('status', '==', 'pending')` and renders each as a card with Accept/Decline buttons (`.fr-accept` / `.fr-decline`) that write directly to the `friend_requests` doc; these cards short-circuit the normal item-click navigation handler.
  - `fetchLiveNotifications()` queries `notifications` scoped to `where('userId', '==', myUid)`, plus a best-effort `where('targetRole', '==', 'admin')` query for admin accounts — **not** an unscoped `collection()` scan, which Firestore's security rules deny outright for any account (a query is only allowed to execute if the rules can prove every possible matching document is readable, which an unfiltered scan over a per-user collection can never satisfy).

#### 2. `PropertyImage.vue`
- Standardized image display component applied across all property cards and detail views.
- **Skeleton Shimmer Wave:** Displays a smooth CSS gradient wave animation while the remote image loads.
- **Graceful Error Handling:** Automatically intercepts broken URLs or network errors and seamlessly substitutes a high-resolution local fallback asset (`/homesweet/c02ffd00-ccf6-448e-a21c-6202e14a9340.jpeg`).
- **Interactive Depth:** Applies subtle gradient vignetting and smooth scale transitions on hover.

#### 3. `agreementService.js`
- Enforces a formal **Finite State Machine (FSM)** for digital lease agreements:
  ```
  DRAFT ──> PENDING_LANDLORD ──> PENDING_TENANT ──> ACTIVE ──> COMPLETED
    │             │                    │              │
    └─────────────┴────────────────────┴──────────────┴───────> CANCELLED
  ```
- Exposes validation helper `canTransitionAgreement(currentStatus, nextStatus)` preventing illegal lifecycle leaps.
- Generates normalized agreement data structures with signatures, terms, and payment schedules.

#### 4. `locationService.js`
- High-resilience geolocation service:
  1. Requests device GPS coordinates via `navigator.geolocation`.
  2. Attempts reverse geocoding via Google Maps Geocoder if initialized.
  3. Falls back to **OpenStreetMap Nominatim** API with strict 4-second timeout.
  4. Falls back to **Offline Centroid Distance Matching** against known Phnom Penh district coordinates (Chroy Chongva, BKK1, Tonle Bassac, Sen Sok, Toul Kork, Chamkarmon, Daun Penh).

---

### 5.6 360° Virtual Tour Subsystem

#### `Panorama360Viewer.vue`
- Thin wrapper around **Pannellum** (`pannellum` npm package, v2.5.7), imported as a side-effect (`pannellum/build/pannellum.js` + `.css`) so the global `window.pannellum` API is available.
- **Props:** `imageUrl` (required, `String`) — a single equirectangular (2:1 aspect ratio) panorama image URL.
- **Lifecycle:** builds the viewer via `window.pannellum.viewer(el, { type: 'equirectangular', panorama, autoRotate: -2, mouseZoom: true, draggable: true, hfov: 100, ... })` on mount, rebuilds on `imageUrl` change, and calls `.destroy()` on unmount to avoid leaking WebGL contexts.
- **Integration:** consumed by `PropertyDetailView.vue`'s 360° modal (see [5.1 §3](#3-propertydetailview-vue-marketplace-showcase--booking-engine)). A property opts in by setting `panoramaUrl` on its `properties/{id}` document — landlords upload it from the listing form or the Rental tab. A second, lighter copy (2048 px, `panoramaSmallUrl`) is saved too: it is shown first on slow connections (with a "Load sharper photo" button) and as a preview otherwise. The viewer shows a loading message and an error with a retry button.

---

## 6. Data Architecture & Firestore Schema Dictionary

### 6.1 Collection: `users`
Represents registered resident and landlord accounts.
```typescript
interface UserDocument {
  uid: string;                       // Firebase Auth UID (Document ID)
  email: string;                     // User email address
  firstName: string;                 // Given name
  lastName: string;                  // Family name
  role: 'resident' | 'landlord' | 'admin'; // Authorization role
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  verificationRequestId?: string;    // Reference to verification_requests doc
  phoneNumber?: string;              // Contact number
  profilePicUrl?: string;            // Cloud Storage URL
  bio?: string;                      // Personal introduction
  nationality?: string;              // e.g. "Cambodian", "French"
  hobbies?: string[];                // Lifestyle tags: ['Early bird', 'No smoking']
  friends?: string[];                // Array of connected user UIDs
  createdAt: string | Timestamp;     // ISO timestamp or Firestore Timestamp
  updatedAt?: string | Timestamp;
}
```

### 6.2 Collection: `properties`
Represents residential properties listed on the platform.
```typescript
interface PropertyDocument {
  id: string | number;               // Unique property identifier
  ownerId: string;                   // Landlord Firebase Auth UID
  userId?: string;                   // Alias for ownerId compatibility
  name: string;                      // Listing title (e.g. "Skystar Condo Unit 105")
  type: 'condo' | 'apartment' | 'house' | 'studio';
  location: string;                  // District & city string (e.g. "Chroy Chongva, Phnom Penh")
  lat: number;                       // Geolocation latitude (e.g. 11.5900)
  lng: number;                       // Geolocation longitude (e.g. 104.9300)
  price: number;                     // Monthly rent in USD ($)
  deposit?: number | null;           // Security deposit in USD ($); null = not provided
  electricityRate?: string | null;   // Landlord's own words, e.g. "1,000 riel per kWh"
  waterRate?: string | null;
  otherFees?: string | null;
  period: 'Short-term' | 'Long-term';// Minimum lease requirement
  beds: number;                      // Number of bedrooms
  baths: number;                     // Number of bathrooms
  sqft: number;                      // Living space in square meters / sqft
  rating: number;                    // Average review score (e.g. 4.9)
  amenities: string[];               // ['wifi', 'kitchen', 'ac', 'pool', 'parking', 'washer']
  images: string[];                  // Array of image URLs (Cloud Storage or local)
  description?: string;              // Extended promotional listing text
  status?: 'active' | 'rented' | 'maintenance';
  contactName?: string;              // Landlord contact shown on the listing page
  contactPhone?: string;
  contactSocial?: string;
  // Written ONLY by an admin (Admin console -> Listing checks; enforced in firestore.rules).
  // Drives the Trust Score in src/services/trustScore.js (spec: docs/feco301/07_TRUST_SCORE_SPEC.md).
  verification?: {
    landlord: 'unverified' | 'verified';
    listing: 'unchecked' | 'checked';
    method: 'documents' | 'visit' | 'both' | null;
    note?: string;                   // private team note
    checkedBy: string;               // admin email
    checkedAt: string;               // ISO timestamp
  };
  createdAt: string | Timestamp;
}
```

### 6.3 Collection: `verification_requests`
Audit records for biometric KYC submissions.
```typescript
interface VerificationRequestDocument {
  id?: string;                       // Auto-generated Firestore Document ID
  userId: string;                    // Applicant UID
  userName: string;                  // Applicant full name
  userEmail: string;                 // Applicant email
  userAvatar?: string;               // Existing avatar URL
  idType: 'National ID' | 'Passport' | 'Driver License';
  idNumber: string | null;           // Document identification number (fixed demo number in test mode)
  idPreviewUrl: null;                // The ID photo is never uploaded or stored
  selfieUrl: null;                   // The selfie is never uploaded or stored
  faceMatchScore: number | null;     // Similarity percentage; null = manual review
  livenessPassed: boolean;           // true only when the head turns were detected
  checksVersion: number;             // 2+ means livenessPassed can be relied on
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;          // Admin feedback if rejected
  reviewedAt?: string | null;        // Timestamp when audited by admin
  reviewedBy?: string | null;        // Admin UID or identifier
  submittedAt: string;               // ISO submission timestamp
}
```

### 6.4 Collection: `agreements`
Formal digital lease agreements binding landlords and tenants.
```typescript
interface AgreementDocument {
  id: string;                        // Agreement ID (e.g. "AGR-001")
  code: string;                      // Display code (e.g. "Agreement-001")
  landlordId: string;                // Landlord UID
  landlordName: string;              // Landlord full name or company
  landlordEmail: string;             // Landlord contact email
  tenantId: string;                  // Tenant UID
  tenantName: string;                // Tenant full name
  tenantEmail: string;               // Tenant contact email
  propertyId: number | string;       // Associated property ID
  propertyName: string;              // Property title
  propertyAddress: string;           // Physical location
  monthlyRent: number;               // Rent amount in USD ($)
  depositAmount: number;             // Deposit amount in USD ($)
  startDate: string;                 // Lease start date (YYYY-MM-DD)
  endDate: string;                   // Lease end date (YYYY-MM-DD)
  leaseDuration: string;             // e.g. "12 months"
  paymentTerms: string;              // Payment stipulations
  status: 'draft' | 'pending_landlord' | 'pending_tenant' | 'active' | 'completed' | 'cancelled';
  signatures: {
    landlordSignedAt?: string | null;
    tenantSignedAt?: string | null;
  };
  metadata?: {
    occupants: number;
    petsAllowed: boolean;
    utilitiesIncluded: string[];
  };
  createdAt: string;
  updatedAt: string;
}
```

### 6.5 Collection: `payments`
Digital transaction records and settled invoices.
```typescript
interface PaymentDocument {
  id?: string;                       // Document ID
  userId: string;                    // Payer UID
  landlordId?: string;               // Payee Landlord UID
  propertyId: number | string;       // Associated property ID
  amount: number;                    // Paid amount in USD ($)
  planName?: string;                 // e.g. "Standard Pro" or "Monthly Rent"
  method: 'khqr' | 'mastercard' | 'visa' | 'bank_transfer' | 'wing';
  status: 'completed' | 'pending' | 'failed';
  invoiceNumber?: string;            // e.g. "INV-2026-8942"
  createdAt: string | Timestamp;     // Transaction creation timestamp
}
```

### 6.6 Collection: `rental_applications`
Prospective tenant booking submissions.
```typescript
interface RentalApplicationDocument {
  applicantId: string;               // Tenant UID
  landlordId?: string;               // Landlord UID
  propertyId: number | string;       // Property ID
  fullName: string;                  // Applicant name
  email: string;                     // Applicant email
  phone: string;                     // Applicant phone
  leaseDuration: number;             // Months (6, 12, 18, 24)
  moveInDate: string;                // Target move-in date
  monthlyRent: number;               // Agreed monthly rent
  depositAmount: number;             // Required deposit
  documents: {
    idCardUrl?: string;
    employmentProofUrl?: string;
    bankStatementUrl?: string;
  };
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}
```

### 6.7 Collection: `notifications`
Real-time system and transactional alerts.
```typescript
interface NotificationDocument {
  userId?: string;                   // Target user UID (null if broadcast/admin)
  targetRole?: 'admin' | 'landlord' | 'resident';
  type: 'booking' | 'payment' | 'system';
  title: string;                     // Alert headline
  desc: string;                      // Detailed message content
  roomName?: string;                 // Associated property name
  amount?: string;                   // Financial reference
  unread: boolean;                   // Read status indicator
  time?: string;                     // Display timestamp (e.g. "12m ago")
  createdAt: string | Timestamp;     // ISO timestamp
}
```
> **Known Data Gap:** `NotificationDropdown.vue` now correctly *reads* only `userId == me` / `targetRole == 'admin'` docs (see [5.5](#55-shared-components--cross-cutting-services)), but several *write* sites — `RentalDashboard.vue` (maintenance tickets), `PaymentView.vue` (payment received), `FindRoommateView.vue` (roommate applications), `RentalApplicationView.vue` (booking requests) — do not currently set `userId` (the landlord's UID) on the documents they create. Until those writers are updated to target the right recipient, those specific notification types won't appear in the recipient's live bell feed. Not fixed in this pass; flagged for follow-up.

### 6.8 Collection: `friend_requests`
Directional connection requests between residents. Document ID convention: `{fromUid}_{toUid}` (not sorted — direction is meaningful).
```typescript
interface FriendRequestDocument {
  fromUid: string;                   // Requester UID (must match request.auth.uid on create)
  toUid: string;                     // Recipient UID
  fromName?: string;                 // Requester display name (denormalized for notification cards)
  fromAvatar?: string;                // Requester avatar URL (denormalized)
  status: 'pending' | 'accepted';    // Declining/cancelling deletes the document rather than storing a 'declined' state
  createdAt: string | Timestamp;
}
```

### 6.8b Private documents: `users/{uid}/private/{details|push}`
Readable by the owner and admins only (admins can list them with a collection-group query). `details`: `email`, `phone`, `dob`, `gender`, `status` (relationship), `emailAlerts`, `pushAlerts`. `push`: `tokens[]` (device addresses). The public `users/{uid}` document no longer holds email, phone, date of birth, gender or relationship status.

### 6.10 Collections: `roommate_profiles/{uid}` and `roommate_matches/{fromUid_toUid}`
`roommate_profiles`: only `uid, optedIn, displayName (first name), sleep, cleanliness, smoking, noise, study, updatedAt`. Visible to other signed-in users only while `optedIn` is true; the rules reject any other field. Matching (`src/services/roommateMatch.js`) uses only the five habits and never gender, relationship status or nationality.
`roommate_matches`: `{ fromUid, toUid, fromName, toName, status: 'pending'|'accepted'|'declined' }`. Only the receiver can answer. The chat document is created only when the receiver accepts.

### 6.9 Collection: `messages` & `chats/{chatId}/messages`
Bidirectional communication channels.
```typescript
interface MessageDocument {
  senderId: string;                  // Sender UID
  receiverId?: string;               // Direct receiver UID
  recipientId?: string;              // Receiver UID alias
  content: string;                   // Text content
  mediaUrl?: string;                 // Attached image URL
  documentUrl?: string;              // Attached PDF document URL
  timestamp: string | Timestamp;     // Server timestamp
}
```

---

## 7. Security Architecture & Access Control Policies

The application adheres to a zero-trust model implemented directly inside `firestore.rules` and `storage.rules`.

### 7.1 Cloud Firestore Security Rules (`firestore.rules`)
- **Authentication Check (`isAuthenticated()`):** Rejects all unauthenticated attempts to read or mutate non-public collections.
- **Admin Privileges (`isAdmin()`):** Evaluates whether the request token contains `admin == true`, matches official admin emails (`admin@homesweet.com`, `thyrexgg@gmail.com`) with `email_verified == true`, or possesses a verified `role == 'admin'` in `users/{uid}`.
- **Privilege Escalation Prevention:**
  - Standard users are strictly blocked from writing `role: 'admin'` or setting `verificationStatus: 'verified'` on their own `users/{uid}` doc, on both create and update. Only administrative roles can approve KYC transitions.
  - **Rule-writing gotcha (fixed Sep 2026):** the `users` create rule originally used `request.resource.data.keys().hasAny([...]) || request.resource.data.verificationStatus != 'verified'`. Directly dot-accessing a field that doesn't exist on the incoming write (`request.resource.data.verificationStatus`) *throws* rather than evaluating falsy, which silently denied every signup (signup only writes `role`, never `verificationStatus`). The fix uses the safe membership check `'verificationStatus' in request.resource.data` instead of `hasAny` + direct access. Apply the same `'field' in map` pattern for any future optional-field rule condition, on both `request.resource.data` and `resource.data`.
- **Ownership Verification:**
  - Property listings can only be updated or deleted by their registered `ownerId` / `userId` or a platform admin.
  - Users can only read and mutate their own profile documents (`isOwner(userId)`).
- **Friend Requests (`friend_requests/{fromUid}_{toUid}`):** only the sender can create (and only addressed to someone else, with `status == 'pending'`); only the two participants (or an admin) can read, update (accept), or delete (cancel/decline) a given request.
- **Communication Privacy:**
  - Direct and threaded messages are strictly restricted to the conversation participants. Unrelated users cannot read or inject messages.
- **Application, Agreement & Payment Immutability:**
  - Rental applications can only be created by the applicant.
  - Landlords may only create `agreements` in `'draft'` status; non-admin parties may only update lifecycle `status`, `updatedAt`, and their *own* signature timestamp (`signatures.landlordSignedAt` or `signatures.tenantSignedAt`), keeping rent, deposit, dates, and party IDs immutable to non-admins.
  - Payment records can be created by authenticated users for their own transactions, but can only be modified or deleted by administrators for reconciliation.
- **List-query gotcha:** Firestore denies an entire collection query outright — not just the unreadable documents — if its security rule can't be proven true for *every* potential matching document. Any client code that lists a per-user collection (e.g. `notifications`) must add a `where()` clause matching the rule's ownership field (e.g. `where('userId', '==', uid)`); an unscoped `collection()` scan will get `permission-denied` for any non-admin account. See [`NotificationDropdown.vue`](#55-shared-components--cross-cutting-services).

### 7.2 Cloud Storage Security Rules (`storage.rules`)
- **Profile Avatars (`/users/{userId}/*`):** Publicly readable; writable only by the account owner; max file size 5MB; image MIME type enforced.
- **Property Media (`/property_images/*`):** Publicly readable; writable by authenticated landlords; max file size 10MB; image MIME type enforced.
- **Social Feed Images (`/feed_images/*`):** Publicly readable; writable by authenticated authors; max file size 10MB; image MIME type enforced.
- **Confidential KYC Documents (`/verification_docs/{userId}/*`):**
  - **Strict Privacy:** Under no circumstances are national ID cards or verification selfies publicly accessible.
  - Accessible strictly and exclusively by the applicant (`request.auth.uid == userId`) and authorized platform administrators (`isAdmin()`).
  - Max file size 10MB; restricted to image and PDF formats.
- **Agreements & Contracts (`/agreement_docs/{agreementId}/*`):** Restricted to `isAdmin()` until per-party access is built; max file size 15MB.

---

## 8. Design System, Typography & CSS Architecture

The application design reflects an editorial, luxury residential visual aesthetic using vanilla CSS custom properties declared in `src/App.vue`.

### 8.1 CSS Token Dictionary
```css
:root {
  /* Color Palette */
  --color-primary: #5C4E4E;          /* Signature warm charcoal taupe */
  --color-primary-hover: #473B3B;    /* Darkened hover state */
  --color-primary-dark: #2A2421;     /* Deep espresso accent */
  --color-primary-light: #F2EDE9;    /* Warm pearl background fill */
  --color-text-primary: #2A2421;     /* Primary header & body text */
  --color-text-secondary: #5C4E4E;   /* Secondary descriptive text */
  --color-text-muted: #8C7E7E;       /* Subtle meta labels & captions */
  --color-bg-canvas: #faf8f5;        /* Platform background canvas */
  --color-bg-surface: #ffffff;       /* Pure white card surface */
  --color-border: #ede8e3;           /* Standard container border */
  --color-border-subtle: #f2eee9;    /* Hairline divider */
  --color-favorite: #E11D48;         /* Vibrant rose red for favorite interaction */
  
  /* Status Indicators */
  --color-success: #10B981;          /* Verified green */
  --color-success-bg: #ECFDF5;
  --color-warning: #F59E0B;          /* Pending review amber */
  --color-warning-bg: #FEF3C7;
  --color-error: #EF4444;            /* Rejection red */
  --color-error-bg: #FEE2E2;
  --color-info: #3B82F6;             /* Information blue */
  --color-info-bg: #EFF6FF;

  /* Spacing Scale */
  --spacing-2xs: 2px;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
  --spacing-3xl: 64px;
  --container-max: 1280px;
  --container-gutter: 24px;

  /* Corner Radii */
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --radius-2xl: 24px;
  --radius-pill: 50px;

  /* 5-Tier Spatial Elevation Scale (Dual Contact/Ambient Shadows & Specular Highlights) */
  --shadow-elevation-1: 0 1px 3px rgba(42, 36, 33, 0.05), 0 2px 8px rgba(42, 36, 33, 0.03);
  --shadow-elevation-1-specular: 0 1px 3px rgba(42, 36, 33, 0.05), 0 2px 8px rgba(42, 36, 33, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.9);

  --shadow-elevation-2: 0 3px 6px rgba(42, 36, 33, 0.05), 0 8px 24px rgba(42, 36, 33, 0.06);
  --shadow-elevation-2-specular: 0 3px 6px rgba(42, 36, 33, 0.05), 0 8px 24px rgba(42, 36, 33, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95);

  --shadow-elevation-3: 0 6px 12px rgba(42, 36, 33, 0.06), 0 16px 36px rgba(42, 36, 33, 0.08);
  --shadow-elevation-3-specular: 0 6px 12px rgba(42, 36, 33, 0.06), 0 16px 36px rgba(42, 36, 33, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95);

  --shadow-elevation-4: 0 12px 24px rgba(42, 36, 33, 0.08), 0 24px 48px rgba(42, 36, 33, 0.12);
  --shadow-elevation-4-specular: 0 12px 24px rgba(42, 36, 33, 0.08), 0 24px 48px rgba(42, 36, 33, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95);

  --shadow-elevation-5: 0 16px 32px rgba(42, 36, 33, 0.1), 0 32px 64px rgba(42, 36, 33, 0.16);
  --shadow-elevation-5-specular: 0 16px 32px rgba(42, 36, 33, 0.1), 0 32px 64px rgba(42, 36, 33, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95);

  /* Legacy Fallbacks */
  --shadow-sm: var(--shadow-elevation-1);
  --shadow-md: var(--shadow-elevation-2);
  --shadow-lg: var(--shadow-elevation-3);
  --shadow-dropdown: var(--shadow-elevation-4-specular);

  /* Typography */
  --font-body: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-serif: 'DM Serif Display', Georgia, serif;

  /* Transitions */
  --transition-fast: 0.15s cubic-bezier(0.16, 1, 0.3, 1);
  --transition-normal: 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
```

### 8.2 Typography Hierarchy
- **Editorial Headlines (`--font-serif`):** Used on hero sections, marketing callouts, and landing titles to create a warm, inviting residential atmosphere.
- **Functional Interface (`--font-body`):** High-legibility geometric sans-serif applied to navigation items, listing specs, form fields, and data tables.

### 8.3 Spatial Layering & Micro-Interactions Architecture
1. **Tier 1 (Surface/Tiles):** Subtle separation from background canvas (`--shadow-elevation-1-specular`), used on property card tiles, notification items, and filter pills.
2. **Tier 2 (Cards & Forms):** Prominent content containers (`--shadow-elevation-2-specular`), used on main settings cards, dashboard KPI cards, and application forms.
3. **Tier 3 (Floating & Sticky Elements):** Sticky booking card (`position: sticky; top: 90px`), hovered property cards (`transform: translateY(-4px)`), and active controls.
4. **Tier 4 (Dialogs & Drawers):** Modal windows, KYC verification dossier windows, and dropdown menus (`--shadow-elevation-4-specular`).
5. **Tier 5 (Toasts & Overlays):** Fixed system notifications and toast alerts.
6. **Keyframe Animations:**
   - `@keyframes heartPop`: Scaled elastic bounce animation (`scale(1.28) -> scale(1)`) triggered when saving properties to favorites.
   - 1.04x card zoom on hover with smooth cubic-bezier easing.

---

## 9. Local Development, Build & Environment Configuration

### 9.1 Prerequisites
- **Node.js:** v16.x to v20.x recommended.
- **npm:** v8.x or higher.
- **Operating System:** Windows, macOS, or Linux.

### 9.2 Environment Configuration (`.env`)
Create a `.env` file at the root of the project with the following keys:
```ini
VUE_APP_FIREBASE_API_KEY=your_firebase_api_key
VUE_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VUE_APP_FIREBASE_PROJECT_ID=your_project_id
VUE_APP_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VUE_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VUE_APP_FIREBASE_APP_ID=your_app_id
VUE_APP_KYC_MODE=test
```

### 9.3 Windows PowerShell Commands
On Windows environments, use `npm.cmd` rather than `npm` to respect execution policies:
```powershell
# 1. Install dependencies
npm.cmd install

# 2. Start local HTTPS development server
npm.cmd run serve
# Local URL: https://localhost:8080/
# Note: HTTPS is enabled by default in vue.config.js to allow WebRTC camera access!

# 3. Execute linter checks (0 warnings / 0 errors required)
npm.cmd run lint

# 4. Compile optimized production bundle
npm.cmd run build
```

### 9.3b Commands
- `npm test`: unit tests. `npm run test:rules`: 15 security-rule tests on the emulators (Java 21). `npm run test:functions`: Cloud Functions logic; `npm --prefix functions run test:emulator`: the functions on the emulators.

### 9.4 Testing without touching real data
Set `VUE_APP_USE_EMULATORS=on` (development builds only) with a `demo-` project id, and run the Firebase
emulators for auth (9099), Firestore (8085) and Storage (9199). Java 21 is needed. The app then reads and
writes nothing in the real project, and `firestore.rules` can be checked before deploying.

---

## 10. Known Technical Limitations, Edge Cases & Roadmap

### 10.1 Current Status & Fallbacks
- **2026-12-06, Part B (branch `feat/part-b`, not released):**
  1. *Security rules:* uploads only inside the uploader's own folder; applications can only be withdrawn (student) or decided (landlord); notifications are signed by their sender; chats are two people; email, gender and relationship status moved to the private document; 15 rule tests. **Needs `firebase deploy --only firestore:rules,storage`.**
  2. *ID details:* admin button and banner delete them 30 days after a decision; `functions/` has the daily job (not deployed).
  3. *Alerts:* `functions/` sends email (Resend) and push (FCM) for new notifications; Settings → Alerts. **Not deployed:** needs the Blaze plan, a budget alert and secrets (`functions/README.md`).
  4. *Payments:* research only (`docs/feco301/13_PAYMENT_OPTIONS.md`). No payment code.
  5. *Khmer/English:* login, search, property and application pages; machine-written Khmer, to be checked (`docs/feco301/14_KHMER_REVIEW.md`).
  6. *Roommate matching* by habits (6.10).
  7. *360°:* on a throttled slow 4G connection a 2 MB photo took 9.8 s; the lighter copy shows in 1.9 s. Fast 4G about 2.6 s.
  8. *Documents:* anti-scam policy (`/safety`), guides in `docs/guides/`.
- **2026-12-06:** made-up content and controls that did nothing were removed across the site; sample data now
  shows only with `VUE_APP_DEMO_DATA=on` (sample listings are always shown and labelled). Sign-up, publishing,
  applying, accepting, verification, listing checks, chat, feed, friends, 360° upload and deleting were run
  against the local emulators. Not tested: a real camera or phone, Google sign-in, email delivery, and the
  live database. **The feed like/comment rule needs `firestore.rules` deployed.**
1. **Google Maps Integration:**
   - *Status:* Works out-of-the-box without requiring an API key via the built-in **Interactive Vector Map Canvas**.
   - *Enhancement:* When a production Google Maps API key with Geocoding and Places API is injected into `index.html`, the system automatically activates Google Maps rendering.
2. **Webcam Permissions:**
   - *Status:* WebRTC `getUserMedia()` requires a secure context (`https://` or `localhost`). `vue.config.js` is pre-configured with `https: true`.
   - *Fallback:* If a user denies camera access during ID upload or selfie capture, the UI automatically provides a manual photo file upload fallback.
3. **face-api.js Model Serving:**
   - Neural network weights are committed directly to `/public/models/`. This eliminates external CDN dependencies and guarantees that facial verification operates even on offline or low-bandwidth networks.
4. **Admin Portal Authentication:**
   - *Current State:* Browser gate checks the signed-in account (verified admin email or role); `firestore.rules`/`storage.rules` enforce it on every request and require `email_verified` for the email match.
   - *Recommended Future Enhancement:* Implement Firebase Custom Claims via Cloud Functions (`admin: true`) for enterprise-tier token claims.
5. **Guest-Mode Chat:** Browsing as a guest never calls Firebase Auth, so `isAuthenticated()` fails on every chat write from a guest session. Chat (and any other authenticated-write feature) requires a real signed-in account; there is currently no guest-friendly messaging fallback.
6. **Notification Recipient Targeting:** *(partly fixed 2026-11-30)* Booking, roommate and demo-payment notifications now carry the landlord's `userId`, and the landlord dashboard reads only its own. Maintenance tickets still have no recipient, because tenancies are sample data.
7. **360° Room Photos:** *(upload added 2026-11-30)* Landlords can add one when publishing or from their Rental tab (`PanoramaPicker.vue`, `services/panorama.js`). It must be a full 2:1 photo. **Not yet tested with a real stored upload**; if the viewer cannot load it, set CORS on the Storage bucket.
8. **Verify-Account Dev QA Toolbar:** the "Step Bypass" toolbar shows in development builds only (hidden in production since 2026-11-16).
9. **Listing links:** pages load exactly the listing in the link (`composables/useListing.js`); unknown ids show "Listing not found".
10. **Listing reports:** signed-in users can report a real listing; admins see reports under *Listing checks*.
11. **Not built:** Khmer language, tenant reviews, real payments.

### 10.2 Planned: Web Scraping & Elasticsearch Search (Not Started)
The app is currently 100% client-side Vue talking directly to Firebase — no backend server exists. This feature needs one, so it's a bigger lift than a normal fix. Not yet built; captured here as the agreed plan for when it's picked up.

**What it's for:**
- **Scraper:** a scheduled job that pulls listings from other rental sites into a `scraped_listings` staging collection (`status: 'pending_review'`); an admin reviews and approves before anything copies into the live `properties` collection.
- **Search:** Elasticsearch/OpenSearch mirrors `properties` to power real full-text + geo + faceted search, replacing the client-side array filtering currently done in `SearchResultsView.vue` / `store.js`.

**Architecture:**
```
Scheduled scrape job → scraped_listings (Firestore, staging) → Admin approves → properties (Firestore, live)
                                                                                      │
                                                                  Firestore onWrite trigger (auto-sync)
                                                                                      ▼
                                                                              Elasticsearch index
                                                                                      ▲
                                                                        search query (HTTP function)
                                                                                      │
                                                                            SearchResultsView.vue
```

**What's needed before starting:**
1. Upgrade the Firebase project from the free **Spark** plan to pay-as-you-go **Blaze** — Cloud Functions (for the scraper schedule, the Firestore→ES sync trigger, and the search endpoint) require it.
2. A managed Elasticsearch/OpenSearch instance (e.g. Elastic Cloud or Bonsai) — recurring cost, avoids self-hosting/patching a server.
3. Pick which external rental sites to scrape, and confirm scraping their listings is compliant with each site's ToS/robots.txt (most listing platforms restrict scraping; some offer an official API/feed as an alternative worth checking first).

**Recommended build order:** search sync first (useful standalone, testable without any scraping), scraper second, feeding into the same reviewed-then-synced pipeline.

---

## 11. Workflow Guidelines & Engineering SOPs

### 11.1 Code Contributions & Standards
1. **Component Scoping:** All Vue components must utilize `<style scoped>` to prevent CSS selector leakage, referencing centralized tokens from `:root`.
2. **ESLint Cleanliness:** Run `npm.cmd run lint` prior to every commit. Zero lint errors are tolerated on `main`.
3. **State Management:**
   - Use `store.js` for universal cross-view state (`properties`, `globalSearchQuery`, `globalFilterState`).
   - Use scoped Composition API state for view-specific lifecycles.
4. **Git Commit Conventions:**
   - Format: `<type>(<scope>): <short summary>`
   - Types: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `perf`.
   - Example: `feat(verification): add liveness head turn challenge to kyc flow`

### 11.2 Multi-Agent / Parallel Development Workflow
When two engineers (or AI agents) work the codebase simultaneously, the repo uses **git worktrees** rather than long-lived feature branches:
- `Internship-Project-main` (branch `main`) is the integration workspace — treat it as the mainline that gets pushed to `origin/main`, which auto-deploys to production (homesweet.site).
- `Internship-Project-dev2` (branch `dev2`) is a second worktree checked out from the same repo for parallel work.
- **Golden rule:** never edit the same file in both worktrees at the same time — pick a clean split (e.g. by feature/view) before starting.
- **Sync protocol:** after every push to `main`, run `git merge main --ff-only` inside the `dev2` worktree so it never drifts. Completed work in `dev2` is merged back into `main` the same way once it's reviewed.

### 11.3 Deploying Firestore/Storage Rule Changes
Rule changes in `firestore.rules` / `storage.rules` are **not** picked up by the site until explicitly deployed:
```powershell
npx firebase-tools deploy --only firestore:rules
```
This requires an authenticated Firebase CLI session (`npx firebase-tools login`) and a `.firebaserc` pointing at the target project (`internship-project-e6db4`). Always test a rule change against a real signed-in account (not just lint/compile) before considering it done — several bugs in this codebase's history (see [§7](#7-security-architecture--access-control-policies)) only surfaced under live multi-account testing, not code review.

---
*HomeSweet Platform Architecture & State Documentation — Maintained by the Core Team.*
