# 🚀 AI Resume Builder

A stunning, full-stack AI-powered Resume Builder with a modern glassmorphism UI, 3D animated login/signup, ATS-friendly templates, and a FastAPI backend.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

---

## ✨ Features

- **🎨 Glassmorphism UI** — Premium dark-mode interface with frosted glass panels, gradient backgrounds, and smooth animations.
- **🔐 3D Flip Auth Card** — A visually stunning login/signup experience with a 3D card flip animation.
- **📝 4 ATS-Friendly Resume Templates**:
  - **Modern** — Clean sans-serif with blue accent borders.
  - **Classic** — Traditional serif with centered headers.
  - **Minimalist** — Grayscale, high-whitespace, maximum readability.
  - **Executive** — Bold uppercase headers with full-width borders.
- **🖨️ Export to PDF** — One-click browser print to save your resume as a PDF.
- **🔑 Change Password** — Full-stack password change with a beautiful floating modal.
- **📱 Responsive Design** — Optimized for desktop, tablet, and mobile (including iPhone 16 Pro).
- **🌌 3D Animated Background** — Interactive Three.js particle scene on the landing page.

---

## 📁 Project Structure

```
ai-resume-builder/
├── backend/                # FastAPI Backend
│   ├── main.py             # API routes & app entry point
│   ├── auth.py             # JWT authentication helpers
│   ├── database.py         # SQLAlchemy database setup
│   ├── models.py           # SQLAlchemy ORM models
│   ├── schemas.py          # Pydantic request/response schemas
│   ├── requirements.txt    # Python dependencies
│   └── resume_app.db       # SQLite database (auto-created)
│
├── frontend/               # React + Vite Frontend
│   ├── public/
│   │   ├── auth-bg.png     # Auth page background image
│   │   ├── favicon.svg     # Browser tab icon
│   │   └── icons.svg       # UI icons
│   ├── src/
│   │   ├── App.jsx         # Main application component
│   │   ├── App.css         # Component-specific styles
│   │   ├── Scene.jsx       # Three.js 3D background scene
│   │   ├── index.css       # Global design system & responsive styles
│   │   └── main.jsx        # React entry point
│   ├── index.html          # HTML template
│   ├── package.json        # Node.js dependencies
│   └── vite.config.js      # Vite configuration
│
├── .gitignore
└── README.md
```

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite 8, Three.js         |
| Styling    | Vanilla CSS (Glassmorphism)         |
| Backend    | FastAPI, Uvicorn                    |
| Database   | SQLite + SQLAlchemy                 |
| Auth       | JWT (JSON Web Tokens)               |
| 3D Engine  | React Three Fiber + Drei            |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+** — [Download](https://www.python.org/downloads/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **Git** — [Download](https://git-scm.com/)

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/anku1395/ai-resume-builder.git
cd ai-resume-builder
```

---

### 2️⃣ Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Start the Backend Server

```bash
uvicorn main:app --reload
```

The API will be running at: **http://localhost:8000**

> 💡 The `--reload` flag enables hot-reloading during development.

#### Key API Endpoints

| Method | Endpoint              | Description                |
|--------|-----------------------|----------------------------|
| POST   | `/api/signup`         | Register a new user        |
| POST   | `/api/login`          | Login & receive JWT token  |
| POST   | `/api/change-password`| Change user password       |

---

### 3️⃣ Frontend Setup

Open a **new terminal** window:

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be running at: **http://localhost:5173**

---

### 4️⃣ Open the App

1. Make sure **both** the backend (`http://localhost:8000`) and frontend (`http://localhost:5173`) servers are running.
2. Open your browser and go to **http://localhost:5173**.
3. Sign up for a new account, log in, and start building your resume!

---

## 📸 App Walkthrough

| Page             | Description                                               |
|------------------|-----------------------------------------------------------|
| **Landing Page** | Hero section with 3D animated particles and feature cards |
| **Login/Signup**  | 3D flip card with custom icon-bordered inputs             |
| **Builder Studio**| Fill in your details and preview across 4 templates       |
| **PDF Export**    | Click "Export to PDF" for a clean printable resume        |

---

## 🏗️ Build for Production

### Frontend

```bash
cd frontend
npm run build
```

The production bundle will be output to `frontend/dist/`.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Anku** — [@anku1395](https://github.com/anku1395)

---

> Built with ❤️ using React, FastAPI, and a passion for beautiful design.
