# TestGenie AI 🚀
### *AI-Powered Multi-Agent Test Case Generation Workspace for QA Teams*

TestGenie AI is a production-grade hackathon project built to automate complex test generation. It coordinates five specialized AI sub-agents to analyze requirements, OpenAPI schemas, or code repositories, and streams robust testing suites, compliance audits, and executable scripts in real time.

---

## 🤖 Multi-Agent Architecture
TestGenie orchestrates five specialized agents to produce a unified output:
1. **Requirement Analyzer Agent**: Identifies system boundaries, endpoints, variables, and logic rules.
2. **Security Testing Agent**: Targets vulnerabilities, input sanitation (SQL/XSS), JWT bypasses, and data leaks.
3. **Edge Case Agent**: Highlights boundary conditions, unicode local strings, decimal rounding, and concurrency limits.
4. **Coverage Analysis Agent**: Gauges test coverage percentages and calculates logic pathways.
5. **Export Agent**: Compiles scenarios into working PyTest, Jest, Cypress, and Postman scripts.

---

## 🛠️ Technology Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, SVG progress rings (optimized for Next.js hydration).
- **Backend**: FastAPI (Python), Uvicorn, SQLAlchemy (SQLite storage), Google Generative AI SDK (Gemini API Integration).
- **Fallback Engine**: A high-fidelity simulated streaming system when `GEMINI_API_KEY` is not provided in `.env`.

---

## 📂 Project Structure
```
testgenie-ai/
├── README.md
├── .env.example
├── .env                  # Environment values
├── backend/
│   ├── main.py           # FastAPI entrypoint
│   ├── config.py         # Settings loader
│   ├── database.py       # SQLite connection/models
│   ├── parser.py         # Swagger / OpenAPI parser
│   ├── templates.py      # Prebuilt templates & mock results
│   ├── agent/
│   │   ├── coordinator.py# Multi-agent flow coordinator
│   │   ├── prompts.py    # Sub-agent prompts
│   │   └── service.py    # Gemini API / streaming service
│   └── routers/
│       ├── stream.py     # SSE Stream Endpoint
│       ├── projects.py   # DB Project history
│       └── export.py     # Download file downloads
└── frontend/
    ├── package.json
    ├── tailwind.config.ts
    ├── next.config.mjs
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx          # Marketing Landing Page
        │   ├── (app)/
        │   │   ├── layout.tsx    # Sidebar offsets layout
        │   │   ├── dashboard/    # Main workspace dashboard
        │   │   ├── assistant/    # Conversational Chatbot
        │   │   ├── architecture/ # Architecture diagrams
        │   │   └── history/      # Database saved runs list
```

---

## 🚀 Installation & Local Run

### Prerequisites
- Node.js (v18 or higher)
- Python (v3.9 or higher)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Gemini API Key if available:
```bash
cp .env.example .env
```
*(If `GEMINI_API_KEY` is left blank, TestGenie AI will stream high-fidelity pre-computed mock responses for the demo templates so judges can test instantly without keys).*

---

### 2. Start the Backend API (FastAPI)
Navigate to the `backend/` directory:
```bash
cd backend
```
Create a virtual environment:
```bash
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate
```
Install requirements:
```bash
pip install -r requirements.txt
```
Start the FastAPI server:
```bash
python main.py
```
The backend API will run at `http://localhost:8000`. You can inspect docs at `http://localhost:8000/docs`.

---

### 3. Start the Frontend App (Next.js)
Navigate to the `frontend/` directory in a new terminal window:
```bash
cd frontend
```
Install dependencies:
```bash
npm install
```
Start the Next.js development server:
```bash
npm run dev
```
The app will be running at `http://localhost:3000`. Open it in your browser and click **Try Demo Instantly**!

---

## 🎨 UI/UX Features
- **Modern Dark Theme**: Glassmorphism cards, glowing purple gradients, sleek dashboard layouts.
- **Real-Time Token Stream**: Text streams chunk-by-chunk with typing effects mimicking ChatGPT.
- **Dynamic Steps Tracker**: Highlights which agent is active during generation.
- **Visual Confidence & Coverage Rings**: Responsive SVG progress circles with real-time percentages.
- **Interactive QA Chatbot**: Maintains conversation thread context with copy-to-clipboard utilities.
