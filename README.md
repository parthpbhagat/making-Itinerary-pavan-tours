# Pavan Tours & Travels — Itinerary Builder, Receipt & Passenger Studio

> **"Dream It, Plan It, Live It"**

A complete, responsive, client-side **Tours & Travels Itinerary Builder, Quotation, Cash Receipt PDF, and Passenger Management Studio** built for **Pavan Tours & Travels (Ahmedabad)**.

---

## Key Features

### 1. Curated & Custom Tour Packages
- **4 Pre-Loaded Tour Packages** with complete itineraries, inclusions, exclusions, remarks, rules & regulations, and cancellation policies (with full **English & Gujarati** Unicode support via `Noto Sans Gujarati`):
  1. **Jaisalmer Desert Delight (3N / 4D)** — ₹9,999/person
  2. **Jaisalmer Golden City (2N / 3D)** — ₹6,999/person (Fix Departure: 13 January)
  3. **Amazing Nepal & Ayodhya (9N / 10D)** — ₹22,999/-* per person (Gujarati itinerary)
  4. **Jagannath - Puri - Kolkata - Gangasagar Tour (5N / 6D)** — ₹16,999/person (Gujarati itinerary, Special Note & 13 Terms & Conditions)
- **Search, Filter & Duplicate**: Filter by duration (`2N–4D`, `5N+`) or type (`Curated`, `Custom`), search by destination/route, duplicate any package, or create custom packages with local photo upload.
- **Import from PDF**: Drag & drop or browse text-based tour PDFs (`pdf.js`) to convert them into editable packages.

### 2. Instant Guest Quotation & Full Itinerary Editor
- Enter **Guest Name** (and optional mobile) to immediately personalize the A4 itinerary preview.
- Edit overview details, **drag-and-drop / reorder** day-wise items, toggle sections (`Inclusions`, `Exclusions`, `Remarks`, `Rules`, `Cancellation Policy`), and **Reset to Original** anytime.
- **Auto-Save on Download & Reset on Back**: Downloading or printing a PDF automatically saves that guest's customized itinerary into **Quotations**, while returning to **All Packages** resets the base package cleanly for the next guest.

### 3. Optional Cost Calculation, GST & UPI QR
- Toggle **Add Bill to Itinerary & PDF** ON/OFF.
- Calculate **Base Price + Train + Flight + Extra Add-ons − Discount**, **GST (%)**, **Advance Paid**, **Balance Due**, and **Total Group Bill**.
- Optional **Bank Details & Scannable UPI QR Code** (`QRCode.js`) in both Quotations and Receipts.

### 4. Official Cash Receipt PDF (`🧾 Receipt`)
- Branded **Cash / Payment Receipt** layout with outer border frame, agency watermark, Guest Name, Contact Number, Package, Booking Date, Journey & Return Dates, Total Amount, Advance Amount, and live **Pending Amount**.
- Export directly to **PDF** (`html2canvas` + `jsPDF`), save to receipt history, or share on **WhatsApp**.

### 5. Passenger Detail & Filtered Excel Export (`👤 Passenger Detail` & `📋 Passenger List`)
- Record traveller details including **Booking/Arrival Date**, **City**, **Booking Group / Family Name**, **Amount Breakdown**, **Advance**, **ID Proof**, **Sharing**, **Seat**, and **Meal Preference**.
- **Package & Travel Date Filter** + **First-Come (FIFO) Chronological Sorting**: View exact passenger counts per package & travel date, ordered by earliest booking date first.
- **Styled Excel (`.xlsx`) Export** (`ExcelJS`): Generates a formatted Excel sheet with yellow/red tour banner, column headers (`SR NO`, `NAME`, `MOBILE NO`, `CITY`, `AMOUNT`, `ADVANCE`, `PENDING AMOUNT`), and merged group billing cells, plus CSV and Manifest PDF exports.

### 6. UI, Navigation & Security
- **3-Line Hamburger Menu (`☰`)**: Quick access to *Packages*, *Receipt*, *Passenger Detail*, *Passenger List*, *Quotations*, *Bank & UPI Settings*, *New Package*, *Change Password*, and *Lock / Logout*.
- **Light & Dark Mode**: Persisted in `localStorage` while keeping A4 print/PDF previews on crisp white paper.
- **Responsive Design & Animations**: Optimized for desktop, tablet, and mobile screens with smooth transitions and `prefers-reduced-motion` support.
- **Login Security & Backup**: Protected by a branded Login screen backed by local `.env` / `env-config.js` (or First-Time Setup), plus full `.json` **Backup & Restore**.

---

## Project Structure

```text
pavan tours/
├── index.html                  # Complete single-file web application (HTML, CSS, JS)
├── image_c05de8.png            # Pavan Tours & Travels brand logo
├── jaisalmer_golden_poster.jpg # Tour poster image
├── pavan-logo.svg              # Vector logo asset
├── .env.example                # Template for local auth/security variables
├── .gitignore                  # Excludes .env, env-config.js, local DBs, and PDFs
└── README.md                   # Project documentation
```

---

## Setup & Running Locally

1. **Configure Security Variables (Optional for Local Use)**
   - Copy `.env.example` to `.env` and set your credentials (`APP_AUTH_USERNAME`, `APP_AUTH_PASSWORD`).
   - Create `env-config.js` (gitignored) exposing `window.__APP_ENV__` if running locally with `.env` credentials; otherwise, the app provides a **First-Time Setup** screen on first launch.

2. **Start a Local Server**
   Run any static server in the project folder, for example using Node.js or Python:
   ```powershell
   npx serve .
   ```
   Or open `index.html` directly in Chrome/Edge.

---

## Office Contact

**PAVAN TOURS & TRAVELS**  
205, Sunrise Mall, Nr. Swaminarayan Mandir, Mansi Circle, Judges Bunglow Road, Ahmedabad – 380015  
**Contact:** `9909900089` / `9913190089` / `99257 01525`
