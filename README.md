# BiteKeep 🌿

> **"Your kitchen remembers. You just talk."**  
> *BiteKeep stops you from running out, and stops you from buying what you already have.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-blue.svg)](https://react.dev/)
[![Gemini](https://img.shields.io/badge/Powered%20By-Google%20Gemini%203.1%20Flash--Lite-orange.svg)](https://ai.google.dev/)
[![Languages](https://img.shields.io/badge/Languages-English%20%7C%20Hinglish%20%7C%20Telugu-crimson.svg)](#multilingual-support)

---

## 📸 App Showcase

| Overview & Smart Voice Entry | Byte AI Copilot (Gemini 3.1 Flash-Lite) |
|:---:|:---:|
| ![Overview](docs/screenshots/overview-hero.jpg) | ![Byte AI Copilot](docs/screenshots/byte-ai-copilot.jpg) |

| Multi-Modal Intake (Camera, Voice, Receipt) | My Kitchen & Freshness Life Gauges |
|:---:|:---:|
| ![Smart Kitchen Intake](docs/screenshots/smart-intake-modal.jpg) | ![My Kitchen](docs/screenshots/my-kitchen-inventory.jpg) |

| Multi-Day Rescue Hub & Expiry Radar | Shopping List & WhatsApp Kirana Restock |
|:---:|:---:|
| ![Rescue Hub](docs/screenshots/rescue-hub-radar.jpg) | ![Shopping List](docs/screenshots/shopping-restock.jpg) |

---

## ✨ Key Capabilities

1. **Multimodal Food Intake**
   - **Voice**: Speak groceries naturally in English, Hinglish, or Telugu (*"I bought 1L milk, 4 tomatoes and 6 eggs"*).
   - **Vision & Receipts**: Snap or upload receipts and pantry photos; AI isolates grocery items and filters non-food lines.
   - **Video Sweeps**: Pan across your fridge or pantry for rapid inventory capture.

2. **Byte AI Copilot (Google Gemini 3.1 Flash-Lite)**
   - Context-aware floating assistant tuned to your current screen.
   - Real-time substitutions during cooking (*"What can I substitute for spinach?"*).
   - Natural conversational support in **English**, **Hinglish**, and **Telugu** (`నమస్కారం! అవును, నాకు తెలుగు వచ్చు...`).

3. **Multi-Day Food Rescue Plans & Expiry Radar**
   - Deterministic urgency scoring prioritizing ingredients before they spoil.
   - Automatic 3-day meal plans targeting expiring produce and saving real household budget (₹1,450+ avg/month).
   - Focused cooking mode with voice guidance, step timers, and automatic inventory deduction.

4. **Zero-Waste Shopping & WhatsApp Kirana Ordering**
   - **"Wait! You already have this" Safeguard**: Auto-checks your pantry before you place an order to eliminate accidental duplicates.
   - 1-Click WhatsApp Kirana Restock with formatted local units in English, Hinglish, and native Telugu (`నమస్కారం అండి! 🙏`).

5. **Pitch Deck**
   - Executive 12-page vector pitch deck: [`BiteKeep_Executive_Pitch_Deck.pdf`](./BiteKeep_Executive_Pitch_Deck.pdf).

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### 2. Installation
```bash
git clone https://github.com/ReZo-s4m/BiteKeep.git
cd BiteKeep
npm install
```

### 3. Environment Setup
Create a `.env.local` file (optional for live Gemini AI):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Without an API key, BiteKeep runs seamlessly on its built-in offline deterministic intelligence engine.)*

### 4. Running the App
Run both frontend and backend concurrently:
```bash
npm run dev:all
```
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:4000](http://localhost:4000)

---

## 🌐 Multilingual Support

BiteKeep dynamically translates UI, inventory items, categories, storage locations, and recipes across 3 active languages:
- **English**
- **Hinglish** (*Aapka kitchen yaad rakhta hai. Bas boliye.*)
- **Telugu** (*మీ వంటగది గుర్తుంచుకుంటుంది. మీరు మాట్లాడితే చాలు.*)

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, Lucide Icons
- **AI & Speech**: `@google/genai` (Gemini 3.1 Flash-Lite), Web Speech Recognition API
- **Backend**: Node.js HTTP Server, Prisma ORM
- **Testing**: End-to-End automated integration test suite (`tests/`)

---

## 📄 License
MIT License. Built for the Scalar Hackathon.
