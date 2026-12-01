# 🎓 Avanthi Polytechnic College — Smart Campus Lost & Found Portal

🌐 **Live Website:** [https://jasuz18.github.io/avanthi/](https://jasuz18.github.io/avanthi/)

A centralized, role-based web portal built for **Avanthi Polytechnic College (Bhogapuram)** to digitize campus lost-and-found reporting, track live item recovery status, and automate student notifications via WhatsApp and Google Sheets.

---

A centralized, role-based web portal built for **Avanthi Polytechnic College (Bhogapuram)** to digitize campus lost-and-found reporting, track live item recovery status, and automate student notifications via WhatsApp and Google Sheets.

---

## ✨ Key Features

- **Role-Based Access Control (Student & Admin):**
  - **Student Portal (`avanthi` / `1234`):** Allows students to log in and register complaints for lost belongings with item category, campus location, roll number/branch, and description.
  - **Admin Control Panel:** Enables college staff/administrators to log recovered items submitted to the Admin Office and verify when a student's lost item is found.
- **Automated WhatsApp Integration (`wa.me`):**
  - Generates pre-formatted WhatsApp confirmation receipts immediately upon complaint submission.
  - Sends instant **"Item Found"** alert messages directly to the student's registered `+91` mobile number when an Admin marks a lost report as resolved.
- **Official Printable Digital Receipt:**
  - Generates a stamped acknowledgement modal with a unique Reference ID (e.g., `#APCB-1042`), timestamp, and one-click Print / WhatsApp sharing.
- **Live Cloud Database Sync:**
  - Powered by a **Google Apps Script & Google Sheets** REST API backend to persist reports in real time, with automatic local fallback support for offline demos.
- **Custom Campus Branding:**
  - Features a custom-coded inline SVG emblem for Avanthi Polytechnic College (APCB) and responsive multi-step UI transitions.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+), Inline SVG Graphics
- **Backend & Database:** Google Apps Script Web App (`fetch` GET/POST) + Google Sheets
- **Integrations:** WhatsApp Click-to-Chat API (`wa.me`), Browser Print API

---

## 🚀 How It Works

1. **Welcome & Authentication:** Users enter through the campus welcome screen and sign in using either Student or Admin credentials.
2. **Submit / Publish Report:** 
   - Students submit lost item details; Admins publish recovered items.
   - A unique `#APCB-XXXX` Receipt ID is generated, synced to Google Sheets, and displayed as an official printable receipt.
3. **Live Campus Feed & Recovery:** 
   - All active reports appear in the **Recent Campus Reports** feed.
   - Once an item is recovered, the Admin clicks **"Mark as Item Founded"**, updating the database and launching a WhatsApp notification to alert the student to collect their item from the Admin Office.
