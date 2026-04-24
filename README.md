# BFHL Full Stack Challenge

## Project Structure

```
bfhl-project/
├── backend/
│   ├── index.js        ← Express REST API
│   └── package.json
├── frontend/
│   └── index.html      ← Single-page frontend
└── README.md
```

---

## 🚀 Quick Start (Local)

### 1. Backend

```bash
cd backend
npm install
node index.js
# → Server running on port 3001
```

Test it:
```bash
curl -X POST http://localhost:3001/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","hello"]}'
```

### 2. Frontend

Open `frontend/index.html` directly in your browser (no build needed).

Set the **API URL** field to `http://localhost:3001/bfhl` and click **Analyse**.

---

## ⚙️ Before You Deploy — Fill in Your Details

Open `backend/index.js` and update lines 7–9:

```js
const USER_ID       = "yourname_ddmmyyyy";       // e.g. "johndoe_17091999"
const EMAIL_ID      = "you@college.edu";
const COLLEGE_ROLL  = "RA2211003010001";          // your actual roll number
```

---

## ☁️ Deploy to Render (Backend) — Recommended Free Tier

1. Push this repo to GitHub (make it public).
2. Go to [https://render.com](https://render.com) → New → Web Service.
3. Connect your GitHub repo.
4. Settings:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `node index.js`
   - **Environment**: Node
5. Click **Deploy**. Render gives you a URL like `https://bfhl-api.onrender.com`.

## ☁️ Deploy to Vercel (Frontend)

1. Go to [https://vercel.com](https://vercel.com) → New Project.
2. Connect your repo.
3. Set **Root directory** to `frontend`.
4. Deploy. You get a URL like `https://bfhl-frontend.vercel.app`.
5. In the live frontend, update the **API URL** input to your Render API URL.

> **Or** serve `frontend/index.html` from Netlify Drop — just drag and drop the file.

---

## 📋 API Specification

**POST** `/bfhl`

Request:
```json
{ "data": ["A->B", "A->C", "B->D", "hello"] }
```

Response:
```json
{
  "user_id": "johndoe_17091999",
  "email_id": "john@college.edu",
  "college_roll_number": "RA2211003010001",
  "hierarchies": [
    { "root": "A", "tree": { "A": { "B": {}, "C": {} } }, "depth": 2 }
  ],
  "invalid_entries": ["hello"],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

### Validation rules enforced
| Input     | Why invalid            |
|-----------|------------------------|
| `hello`   | Not X->Y format        |
| `1->2`    | Not uppercase letters  |
| `AB->C`   | Multi-char parent      |
| `A-B`     | Wrong separator        |
| `A->`     | Missing child          |
| `A->A`    | Self-loop              |
| `""`      | Empty string           |
| ` A->B `  | Trimmed then validated |

### Cycle detection
If any group contains a cycle, `has_cycle: true` is returned and `tree: {}`. No `depth` field is added.

### Diamond rule
If a node has two possible parents, only the first-encountered parent edge wins. Subsequent edges for that child are silently discarded.

---

## Notes
- CORS is enabled for all origins.
- API responds in well under 1 second for 50 nodes.
- No hardcoded responses — all logic is computed per request.
