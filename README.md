# CivicSense AI — Citizen Call Intelligence Platform

A modern, production-quality government operations platform that converts citizen helpline calls into structured complaints using AI, automatically classifies grievances, detects emergencies and duplicate incidents, recommends departments, tracks SLA/resolution progress, and provides executive analytics to government officials.

---

## 🏗 Project Architecture

The repository is divided into two main applications:

- **`client/`**: React + Vite + Tailwind CSS single-page application with 16 government operations modules.
- **`server/`**: Node.js + TypeScript + Express + Prisma ORM (SQLite/PostgreSQL) + Socket.IO real-time backend API.

---

## 🚀 How to Run the Project

### 1. Start Both Applications from Root:
```bash
# Terminal 1: Start Backend API (Port 4000)
npm run dev:server

# Terminal 2: Start Frontend Application (Port 5173)
npm run dev:client
```

### 2. Access Ports in Browser:
- **Frontend Command Center**: [http://localhost:5173/](http://localhost:5173/)
- **Backend API Health Check**: [http://localhost:4000/api/health](http://localhost:4000/api/health)

---

## 🔑 Demo Account Credentials

Log in with any of these pre-seeded government roles:

| Role | Email / Employee ID | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@civicsense.gov.in` | `admin123` | Full System Access |
| **Officer** | `arun.kumar@civicsense.gov.in` | `officer123` | Field Maintenance Lead (Zone 4) |
| **Call Center Agent** | `agent@civicsense.gov.in` | `agent123` | Live Call Transcription & Ticket Creation |
| **Executive** | `executive@civicsense.gov.in` | `exec123` | Executive Analytics & SLA Monitoring |

---

## 🏛️ Platform Features & 16 Core Modules

1. **Executive Dashboard**: City-wide KPI widgets, 30-day intake line charts, department distribution, SLA progress, and AI Executive Insights.
2. **Live Call Center Dashboard**: Incoming call queue, audio waveform simulator, play/pause controls, live Tamil/English speech transcription, and one-click complaint generation.
3. **Live AI Pipeline**: Visual step-by-step neural model execution (Voice Received → STT → Language → Entity Extraction → Classification → Priority → Duplicate → Department Recommendation).
4. **Complaint Management**: Sortable & filterable table with priority badges, department filters, and live search.
5. **Complaint Details**: Ticket inspection view with SLA countdown timers, raw/translated audio transcripts, duplicate cluster incident links, and resolution timelines.
6. **Incident & Duplicate Detection**: Cluster INC-104 view, vector spatial map grid, similarity matching percentages (94%, 91%), and response team dispatch.
7. **Heatmap & Analytics**: Geospatial density map with zone hotspot markers (Zone 4 Anna Nagar), risk level legend, and spatial forecasting.
8. **SLA Monitoring**: SLA compliance scorecards, department progress bars, and countdown queues.
9. **Officer Dashboard**: Personalized field hub for Officer Arun Kumar (Zone 4 Water Board Lead) with active caseload and AI recommendations.
10. **Citizen Portal**: Microphone voice recorder simulator, text grievance intake, live AI classification preview, and ticket tracker.
11. **Citizen AI Chatbot**: Multilingual conversational AI assistant (`CivicSense Assistant`) for ticket tracking and department FAQs.
12. **AI Insights Radar**: Governance intelligence forecasting emerging issues and preventive inspection recommendations.
13. **Notifications**: Categorized alert center (Emergency, SLA, AI Alert, Complaint, System).
14. **Administration**: Department registry, officer access table, and SLA target configuration.
15. **Emergency Alert Modal**: Level-1 fire/police emergency pop-over with immediate unit dispatch.
16. **Role Switching**: Instant persona switching menu in the topbar header.
