# ⚡ BFHL Node Hierarchy Explorer

> A blazing-fast, full-stack application that parses raw parent-child edge data to build acyclic trees, isolate duplicate/invalid entries, and intelligently detect cyclic graphs. Built for the Bajaj Finserv Health (BFHL) Full Stack Challenge.

**🌐 Live Frontend:** [https://whimsical-lamington-1e9d90.netlify.app](https://whimsical-lamington-1e9d90.netlify.app/)  
**⚙️ Live API:** [https://bajaj-finserv-health-bfhl-hierarchy.onrender.com](https://bajaj-finserv-health-bfhl-hierarchy.onrender.com)  

---

## 🚀 Features

- **Algorithmic Graph Parsing:** Automatically constructs adjacency lists and processes raw node edges (e.g., `A->B`) into grouped, disconnected forest components.
- **Cycle Detection (DFS):** Runs a Depth-First Search over grouped components. If an infinite loop or cyclic relationship is found (e.g., `A->B`, `B->A`), it is safely quarantined, preventing stack overflows.
- **Data Validation & Sanitization:** Filters out improper string structures, whitespace anomalies, and perfectly handles and stores duplicate edges.
- **Terminal-Grade Visualizer:** A stunning, responsive Vanilla HTML Dark Mode User Interface built with dynamic CSS and subtle neon-glass aesthetics. It visualizes the JSON trees into an "ASCII-like" cascading tree design.

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express.js, CORS
- **Frontend:** Vanilla JS, HTML5, CSS3, Space Mono / Syne Typography
- **Deployment:** Render.com (API), Netlify (Frontend)

---

## 🚦 Local Setup

### 1. Clone & Install
```bash
git clone https://github.com/geethikagattu/Bajaj-Finserv-Health-BFHL-Hierarchy-Processor.git
cd Bajaj-Finserv-Health-BFHL-Hierarchy-Processor
npm install
```

### 2. Run Backend
Starts the Express API on `localhost:3001`
```bash
npm start
```

### 3. Run Frontend
Open `frontend/index.html` directly in your browser, or run a simple local server:
```bash
npx serve frontend
```

*Note: In local development, ensure the `API URL` field on the frontend is set to `http://localhost:3001/bfhl`.*

---

## 📖 API Documentation

### `POST /bfhl`
Processes a payload of string relationships.

**Request Body:**
```json
{
  "data": ["M->E", "M->F", "E->H", "M->N"]
}
```

**Response:**
```json
{
  "user_id": "yourname_ddmmyyyy",
  "email_id": "you@srmist.edu.in",
  "college_roll_number": "RA2211XXXXXXX",
  "hierarchies": [
    {
      "root": "M",
      "tree": {
        "M": {
          "E": { "H": {} },
          "F": {},
          "N": {}
        }
      },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": { "total_trees": 1, "total_cycles": 0, "largest_tree_root": "M" }
}
```

---
*Developed by Geethika Gattu.*
