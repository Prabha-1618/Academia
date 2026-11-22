# Academia — Your Student Life, Organized.

> **Academia** is a clean, modern, client-side academic productivity and workspace platform engineered specifically for college students navigating demanding university coursework, lab sessions, dynamic timetables, and strict attendance requirements.

---

## 🌟 Overview

College schedules are volatile: lab classes run over time, assignments overlap, and attendance criteria demand continuous vigilance. Traditional productivity tools either require complex cloud accounts or fail to account for the reality of college life.

**Academia** solves this by providing an all-in-one, privacy-first workspace that runs entirely in your browser without requiring account creation, subscriptions, or external servers.

---

## 🚀 Core Modules

Academia includes six dedicated, integrated modules designed to keep your academic life completely structured:

### 1. 📊 Dashboard
- **Daily Focus Sprint:** Real-time view of today's study blocks and urgent academic deadlines.
- **Academic Header:** Dynamic greeting, current semester context, and immediate task completion metrics.
- **Attendance Summary Pill:** Clickable live attendance metric that routes directly to your subject breakdown.
- **Quick Actions:** Instant modals to log tasks, record notes, and toggle visual modes on the fly.

### 2. ✅ Task Manager
- **Coursework Queue:** Categorized priority tracking (**P1 High**, **P2 Medium**, **P3 Low**) with tags like `Active`, `Next`, `Review`, and `Done`.
- **Course Code Association:** Attach tasks to specific subjects (e.g., *CS 302: DBMS*, *MA 201: Engg Maths*).
- **Inline Operations:** Mark complete, edit task details, adjust due dates, or remove completed assignments.
- **Persistence:** Automatically synced with client storage so your task list is always ready.

### 3. 📅 Study Planner 2.0
- **Adaptive Study Blocks:** Structured study sprints mapped to your daily free hours and subject difficulty.
- **Buffer-First Methodology:** Built-in catch-up buffers to ensure an unexpected lab overshoot never derails your whole week.
- **Weekly Schedule Distribution:** Visual overview of daily allocated study hours across your entire subject roster.

### 4. 📈 Smart Attendance Tracker
- **Manual Timetable Setup:** Configure your college's exact weekly schedule (Monday–Saturday) with custom periods, timing slots, lunch breaks, and lab blocks.
- **Daily Period Attendance:** One-click attendance logging (`Present`, `Absent`, `Cancelled`, `College Holiday`).
- **Target Attendance Thresholds:** Set university requirements (e.g., 75% or 80%) to calculate real-time compliance.
- **Bunk & Recovery Calculator:** Instant, accurate advice telling you:
  - *How many consecutive classes you can safely skip* while staying above your target.
  - *How many consecutive classes you must attend* to recover if your attendance dips below criteria.
- **Subject History & Details Modal:** In-depth log displaying every recorded date, status badge, attendance percentage, and class count for any subject.

### 5. 📝 Smart Notes (with File & Image Attachments)
- **Subject-Wise Note Organization:** Filter and categorize lecture summaries, formula sheets, and lab instructions.
- **IndexedDB Attachment Engine:** Securely attach images (`PNG`, `JPG`, `WEBP`) and documents (`PDF`, `TXT`, `DOCX`) with instant thumbnails, file size indicators, and direct download/preview.
- **Fast Search & Tag Filtering:** Quickly surface notes by keyword or subject tag.

### 6. ⚙️ Settings & Theme Customization
- **6 Appearance Combinations:** Full matrix supporting 3 accent colors and 2 display modes:
  - **Blue Theme** (Default: `#2563EB`)
  - **Teal Green Theme** (`#0D9488`)
  - **Red Theme** (`#DC2626`)
  - **Light Mode** (Clean, warm off-white editorial aesthetic)
  - **Dark Mode** (Deep slate dark theme designed for night study)
- **Zero-Flash Theme Bootloader:** Theme preferences load before rendering to prevent white flash on refresh.
- **Student Profile Management:** Configure your name, university, degree, semester, section, and roll number with instant persistence.
- **Application Info:** Built-in "About Academia" system documentation and privacy assurance.

---

## 🛠️ Architecture & Technology Stack

Academia is intentionally built with zero heavy frameworks, ensuring blistering performance and 100% offline reliability:

- **HTML5:** Semantic, accessible layout with modular view panels and accessible modals.
- **Modern CSS3:** CSS Custom Properties (Variables), CSS Grid, Flexbox, smooth transitions, and responsive breakpoints.
- **Vanilla JavaScript (ES6+):** Pure object-oriented and modular state controllers without external runtime overhead.
- **IndexedDB (`notes-attachments-db.js`):** High-capacity client-side binary storage for note attachments and images.
- **LocalStorage:** Instant state management for tasks, attendance timetables, daily logs, and visual theme choices.

---

## 🔒 Privacy & Data Sovereignty

- **100% On-Device:** All data, schedules, notes, and attachments remain strictly on your local machine.
- **No Cloud Tracking:** Zero third-party trackers, zero external analytics, and zero credential requirements.
- **Export & Reset:** Full control to inspect your local storage status or clear data anytime directly from the UI.

---

## 💻 How to Run Locally

Because Academia has no build step or node dependencies, running it is as simple as opening a file:

### Option 1: Direct Browser Launch (Simplest)
1. Clone or download this repository.
2. Double-click **`index.html`** (Landing page) or **`dashboard.html`** (Student Workspace) in file explorer.
3. That's it! It runs directly in any modern browser (Chrome, Edge, Firefox, Safari, Brave).

### Option 2: Using a Local HTTP Server (Recommended)
If you prefer running via a local server:

**Using Python:**
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000/dashboard.html`.

**Using Node.js (`npx serve`):**
```bash
npx serve .
```

**Using VS Code:**
- Install the **Live Server** extension.
- Right-click `index.html` or `dashboard.html` and choose **"Open with Live Server"**.

---

## 📂 Project Structure

```text
├── index.html                 # Landing page & feature introduction
├── dashboard.html             # Student Workspace & 6 Core Modules
├── dashboard.js               # Dashboard, Task Manager, Attendance & Profile controller
├── script.js                  # Landing page interactions & preview controller
├── notes-attachments-db.js    # IndexedDB storage layer for Smart Notes attachments
├── style.css                  # Production design system, responsive rules & 6-theme matrix
├── .gitignore                 # Clean repository ignore rules
└── README.md                  # Complete project documentation
```

---

## 📜 License

Created as an open academic productivity tool for students worldwide. Free to use, adapt, and build upon.
