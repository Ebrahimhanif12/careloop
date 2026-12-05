# CareLoop

**Multi-tenant chronic-care follow-up and patient retention workspace for clinics and diagnostic centers in Bangladesh — by Team Continuum.**

> **Live Prototype:** https://careloopv1.vercel.app/

---

## Clinical Safety Boundary

CareLoop strictly assists reception and operations teams with **follow-up scheduling, dropout risk prioritization, and Bangla reminder outreach**. It does **not** diagnose conditions, prescribe treatments, or provide medical or medicine advice, and patient records exclude diagnosis, prescription, and dosage fields.

---

## Demo Login Credentials

Use the 1-click **Use Demo** buttons on the login screen or sign in directly with either demo facility:

| Facility | Mode | Email | Password |
| :--- | :--- | :--- | :--- |
| **Uttara Care Clinic** | Clinic | `admin@uttaraclinic.bd` | `careloop123` |
| **Metro Diagnostic Center** | Diagnostic | `admin@metrodiagnostic.bd` | `careloop123` |

*Click **Reset Demo** in the top bar at any time to restore sample patient queues, recovered visits, and SMS credits.*

---

## Why CareLoop?

Chronic-care patients (diabetes, hypertension, routine diagnostic follow-ups) frequently miss scheduled visits because clinics rely on manual registers and patients often use basic feature phones rather than smartphone apps. CareLoop bridges that gap by ranking overdue and at-risk patients each morning, letting staff log follow-up calls in one click, and dispatching personalized Bangla SMS reminders at zero cost to the patient.

---

## Key Features

### Staff Workspace
* **Daily Priority Call List:** Ranked follow-up queue with 4 live filter tabs (`All`, `Needs Call`, `High Risk`, `Confirmed`), instant search by patient name or BD mobile number, and scannable 2-line rows.
* **Sticky Patient Inspector:** Displays explainable risk scores with inline reason tags and **1-Click Call Outcome** actions (`Confirmed Visit`, `Rescheduled` with quick date chips, and `No Answer`) plus optional scheduling notes.
* **Feature-Phone Bangla SMS Simulator:** Live Bangla Unicode SMS preview with three selectable tones (`Friendly · বিনয়ী`, `Urgent · জরুরি`, `Lab Test · ল্যাব টেস্ট`), sender ID, Bangla date formatting, and character counter.
* **Smart Bulk Bangla SMS Dispatch:** Filter unconfirmed patients by risk band (`High`, `Medium`, `Low`) with an anti-spam toggle to skip previously messaged patients. Automatically assigns the appropriate Bangla tone per patient (`Urgent` for High Risk; `Friendly` for Clinic Medium/Low; `Lab Test` for Diagnostic Medium/Low) and deducts SMS credits live.
* **Patient Intake Drawer:** Quick `+ Add Patient` workflow for onboarding new chronic-care follow-ups.

### Manager Dashboard
* **Live Operational KPIs:** Tracks recovery performance and **Staff Calls Saved**, updating automatically as staff confirm visits or dispatch single and bulk Bangla SMS reminders.
* **SMS Credit Balance & BDT Packs:** Per-facility credit counter with a **Buy SMS** top-up modal featuring three clinic-sized BDT bundles (`Starter Pack` 500 SMS / BDT 250, `Clinic Growth` 2,000 SMS / BDT 900, and `Diagnostic Pro` 5,000 SMS / BDT 2,000).
* **Recovered Visits Ledger, ROI Calculator & Retention Charts:** Connects daily reception follow-ups directly to clinic retention and recovered revenue.



---

## How This Prototype Works

This frontend prototype currently runs entirely in browser `localStorage` with multi-tenant demo accounts and sample data—no live database, external authentication service, or live AI/ML API yet. Follow-up risk scores use deterministic rule-based logic, and Bangla SMS delivery and credit top-ups are simulated locally so the full workflow can be tested immediately in any browser.

---

## Next Phase Roadmap

* **Backend & Access Controls:** Connect a hosted PostgreSQL database with Prisma, real authentication, and role-based multi-tenant facility access controls.
* **AI Risk Engine:** Upgrade rule-based scoring with a trained ML model and/or AI API integration for smarter dropout prediction based on real attendance and response patterns.
* **Automated Bangla SMS & Billing:** Integrate a local Bangladesh Bangla SMS gateway and self-serve SMS credit top-ups via bKash, Nagad, and SSLCommerz.
* **Partner Pharmacy Integration:** Add scheduled refill reminder workflows with partner pharmacies while strictly maintaining the non-clinical safety boundary.

---

## Tech Stack

* **Framework:** Next.js (App Router) & React
* **Language:** TypeScript
* **Styling:** Tailwind CSS (Flat Clean Clinical Minimalism — zero gradients, `#0F766E` clinical teal accent, `tabular-nums`)
* **Icons:** Lucide React
* **Prototype State:** Client-side React Context + `localStorage` persistence

---


## AI Tools & API Disclosure

To keep the prototype transparent for reviewers and judges, CareLoop clearly separates **runtime application behavior** from **development tools**:

### Runtime AI Models & External APIs
* **No live AI/ML APIs at runtime:** This frontend prototype does not connect to any external LLM, generative AI endpoint, or hosted ML API.
* **Dropout Risk Scoring:** Runs locally using deterministic, rule-based TypeScript logic based on overdue days, missed follow-ups, and reminder history.
* **Bangla SMS Templates & Auto-Tone Selection:** Generated locally from structured templates (`src/lib/smsTemplates.ts`) and facility/risk rules—eliminating hallucination risk and keeping every patient message strictly within the non-clinical safety boundary.
* **Next Phase:** Evaluating either a trained ML model (using real clinic attendance data) or a controlled AI API integration for dropout risk scoring and reminder personalization, alongside external local Bangla SMS gateway and payment gateway APIs (bKash, Nagad, SSLCommerz).

### AI Tools Used During Development

* **Antigravity CLI (`agy`):** Used for AI-assisted component scaffolding, TypeScript refactoring, and rapid UI prototyping.
* **Human Oversight:** All system architecture, clinical safety guardrails, code reviews, pull requests, and build checks (`tsc`, `eslint`, `next build`) were verified and merged by Team Continuum.

## Getting Started Locally

```bash
# 1. Clone the repository
git clone [https://github.com/Ebrahimhanif12/careloop.git](https://github.com/Ebrahimhanif12/careloop.git)
cd careloop

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Team Continuum

* **Ebrahim Hanif** (`@Ebrahimhanif12`)
* **Farhan Azad** (`@farhanazad`)
* **Somaiya Moriom Rumi** (`@somaiyarumi97-art`)