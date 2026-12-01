# 🏛️ GramEase - Smart Digital Gram Panchayat Management System

A production-ready full-stack E-Governance platform designed for rural village administration, empowering Citizens, Gram Panchayats, and State Administrators with real-time approvals, activity analytics, and digital certificate allocation.

---

## 🌟 Role-Based Portals & Core Features

### 1. 🛡️ Chief Administrator Portal
- **Global Control:** Full governance oversight over all Gram Panchayats and Citizens statewide.
- **Panchayat Approval Engine:**
  - Receive registration requests from newly registered Gram Panchayats.
  - Review details and 1-click **Approve** or **Reject** with reasons.
  - Directly create and activate Panchayats without approval delay.
- **Citizen Enrollment & Management:**
  - View all citizens across all Panchayats with status and contact details.
  - Directly enrol and activate citizens under any Panchayat.
- **Analysis Dashboard:**
  - Real-time statistics: Total Panchayats, Active vs Pending, Citizen counts, Total applications, and Issued certificates.
  - Analytics charts for certificate application demands (Citizenship, House Ownership, Birth, Death, etc.).
  - Gram Panchayat performance table (citizens count, applications, issued certs).
  - Real-time system activity audit trail.

---

### 2. 🏛️ Gram Panchayat Portal
- **Panchayat Registration & Workflow:**
  - Gram Panchayats can self-register with Sarpanch and Gram Sevak particulars.
  - Status is set to `Pending Approval` until approved by the Chief Administrator.
- **Citizen Approvals & Jurisdiction:**
  - Citizens who register under this specific Panchayat are routed here for approval.
  - 1-click **Approve** or **Reject** citizen residency applications.
  - Enrol citizens directly on-desk.
- **Certificate Allocation & Review:**
  - **Certificate of Citizenship & Domicile**
  - **Certificate of House Ownership & Property Assessment (Ghar Patti / Form 8)**
  - **Official Certificate of Birth** (Registration of Births & Deaths Act)
  - **Official Certificate of Death**
  - Income and Caste Certificates
  - Review applicant data, proof files, address, and particulars.
  - **Approve & Allocate Certificate:** Automatically generates official certificate number (e.g. `GP-CIT-2026-0042`), sets validity, and generates a digital seal.
  - **Direct On-Desk Certificate Allocation:** Issue certificates immediately to walk-in citizens.
  - **Official PDF Generation:** Download tamper-evident certificates with official Government & Panchayat seals.

---

### 3. 👤 Citizen Portal
- **Registration & Village Selection:**
  - Citizens register by selecting their designated Gram Panchayat from the approved directory.
  - Registration is routed to their Panchayat for verification and approval.
- **Certificate Application Desk:**
  - Apply online for Citizenship, House Ownership (Ghar Patti), Birth, and Death certificates.
  - Fill guided digital forms with purpose, property boundaries, and birth/death details.
- **Live Application Tracker:**
  - Real-time status stream: `Pending Review at Gram Panchayat`, `Approved & Allocated`, or `Rejected`.
  - View official Gram Panchayat notes and review remarks.
- **Digital Certificates Download Center:**
  - 1-click **Download Official Certificate PDF** with verification codes, Gram Sevak signatory, and official formatting.

---

## 🔑 Default Test Credentials

| Role | Username / Email | Password | Access & Purpose |
| :--- | :--- | :--- | :--- |
| **Chief Administrator** | `admin@gramease.gov.in` | `admin123` | Full system control, approve Panchayats, view analysis |
| **Panchayat Official** | `panchayat1@gramease.gov.in` | `panchayat123` | Shivaji Nagar GP: allocate certificates & approve citizens |
| **Pending Panchayat** | `panchayat2@gramease.gov.in` | `panchayat123` | Rampur GP: testing Admin approval workflow |
| **Citizen (Approved)** | `rahul@gmail.com` | `citizen123` | Rahul Gaikwad: apply for certificates, download issued PDFs |
| **Citizen (Pending)** | `sunita@gmail.com` | `citizen123` | Sunita Patil: testing Panchayat approval workflow |

---

## 🚀 Deploying to Render

GramEase is built for **1-click zero-config deployment on Render**.

### Method 1: Using Render Web Service (Recommended)
1. Fork or push this repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com), click **New +** &rarr; **Web Service**.
3. Select your repository.
4. Configure settings:
   - **Name:** `gramease`
   - **Runtime:** `Node`
   - **Root Directory:** `GramEase` (or leave empty if repo root is the app)
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `PORT` = `10000` (or leave to Render's default)
   - `JWT_SECRET` = `(generate any random string or click generate)`
   - `DATA_DIR` = `./data`
6. Click **Deploy Web Service**!

### Method 2: Using Render Blueprint (`render.yaml`)
1. Click **New +** &rarr; **Blueprint**.
2. Select your repository. Render will automatically detect `render.yaml` and configure the Web Service with the exact build and start commands.

---

## ▲ Deploying to Vercel (Frontend + Render Backend)

Because GramEase uses a stateful Express backend with JSON file persistence (`./data/gramease_db.json`), the recommended Vercel setup is **Frontend on Vercel** connected to your **Backend on Render**:

### Step 1: Deploy Backend on Render
Follow the **Deploying to Render** steps above and copy your Render service URL (e.g., `https://gramease.onrender.com`).

### Step 2: Deploy Frontend on Vercel
1. Go to the [Vercel Dashboard](https://vercel.com/new) and import `Paras2611/GramEase`.
2. Vercel will automatically detect `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://your-render-app.onrender.com/api`
4. Click **Deploy**!

> **Note:** `vercel.json` is pre-configured with SPA route rewrites so `/login/citizen`, `/login/panchayat`, `/login/admin`, and dashboard routes work on page refresh.

### Alternative: Proxy `/api/*` via `vercel.json`
If you prefer same-origin `/api` requests without setting `VITE_API_URL`, add an API rewrite above the SPA rewrite in `vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-render-app.onrender.com/api/$1"
    },
    {
      "source": "/((?!api/).*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 💻 Local Development

### 1. Install Dependencies
\`\`\`bash
cd GramEase
npm install
\`\`\`

### 2. Start Full-Stack Application
\`\`\`bash
# Run production build & server
npm run build
npm start

# Or run Vite dev server + backend concurrently
npm run dev
# In another terminal:
npm run server
\`\`\`

Open [http://localhost:3000](http://localhost:3000) for frontend development, or [http://localhost:5000](http://localhost:5000) when running the integrated full-stack server.
