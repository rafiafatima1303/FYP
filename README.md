# 🏥 MediSync — Smart Healthcare Portal

> A premium, modern healthcare web application frontend built with React + Vite + Tailwind CSS.

![MediSync Banner](https://via.placeholder.com/1200x400/4F46E5/ffffff?text=MediSync+–+Smart+Healthcare+Portal)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 Doctor Search | Full-text search with specialty & location filters |
| 👨‍⚕️ Doctor Profiles | Detailed profiles with slots, bio, education |
| 📅 Appointment Booking | Interactive calendar + slot selection |
| 🤖 Smart Recommendations | AI-style recommendations by specialty & rating |
| 🔐 Authentication | Login & Register with form validation |
| 📊 User Dashboard | Appointments, stats, health profile |
| 📱 Fully Responsive | Mobile-first, works on all screen sizes |
| 🎨 Premium UI | Glassmorphism, gradients, smooth animations |

---

## 🛠️ Tech Stack

- **React 18** — UI library
- **Vite 5** — Lightning-fast build tool
- **React Router DOM 6** — Client-side routing
- **Tailwind CSS 3** — Utility-first styling
- **Axios** — HTTP client for API calls
- **Context API** — Global state (Auth + Appointments)
- **Lucide React** — Beautiful icon library
- **Google Fonts** — Sora (display) + DM Sans (body)

---

## 🚀 Getting Started

### Prerequisites

- Node.js **18+**
- npm **9+** (or yarn / pnpm)

### Installation

```bash
# 1. Unzip the project and navigate to the folder
cd medisync

# 2. Install dependencies
npm install

# 3. (Optional) Copy environment file
cp .env.example .env

# 4. Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
medisync/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/              # Static assets (images, etc.)
│   ├── components/          # Reusable UI components
│   │   ├── Logo.jsx         # Custom MediSync logo (SVG)
│   │   ├── Navbar.jsx       # Responsive navigation bar
│   │   ├── Footer.jsx       # Site footer
│   │   ├── DoctorCard.jsx   # Doctor listing card
│   │   ├── RecommendationCard.jsx  # Compact recommendation card
│   │   ├── SearchBar.jsx    # Search input component
│   │   ├── LoadingSpinner.jsx      # Loading states + skeletons
│   │   ├── EmptyState.jsx   # Empty/error state display
│   │   └── ProtectedRoute.jsx      # Auth guard wrapper
│   ├── context/
│   │   ├── AuthContext.jsx  # Authentication state
│   │   └── AppointmentContext.jsx  # Appointment state
│   ├── data/
│   │   ├── doctors.js       # 12 dummy doctor records
│   │   └── user.js          # Dummy user + appointment data
│   ├── hooks/
│   │   └── useDoctors.js    # Doctor search/filter hook
│   ├── layouts/
│   │   ├── MainLayout.jsx   # Navbar + Footer wrapper
│   │   └── AuthLayout.jsx   # Split-panel auth layout
│   ├── pages/
│   │   ├── HomePage.jsx     # Hero, search, featured doctors
│   │   ├── LoginPage.jsx    # Sign-in with validation
│   │   ├── RegisterPage.jsx # Sign-up with validation
│   │   ├── DoctorsPage.jsx  # Searchable doctor listing
│   │   ├── DoctorDetailPage.jsx    # Full doctor profile
│   │   ├── BookAppointmentPage.jsx # Booking calendar + slots
│   │   ├── DashboardPage.jsx       # User dashboard
│   │   └── NotFoundPage.jsx # 404 page
│   ├── services/
│   │   └── api.js           # Axios instance + API services
│   ├── utils/
│   │   └── helpers.js       # Utility functions
│   ├── App.jsx              # Root component + routing
│   ├── main.jsx             # React entry point
│   └── index.css            # Global styles + Tailwind
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── README.md
```

---

## 🎨 Color System

| Token | Hex | Usage |
|---|---|---|
| Primary | `#4F46E5` | Buttons, links, accents |
| Secondary | `#06B6D4` | Highlights, gradients |
| Accent | `#22C55E` | Success, availability |
| Background | `#F8FAFC` | Page background |
| Text | `#0F172A` | Body text |

**Gradients:**
- `Indigo → Cyan` — Hero sections, primary buttons
- `Cyan → Green` — Accent elements, recommendations

---

## 🔌 API Integration

The app uses an Axios service layer with automatic fallback to dummy data when no backend is available.

**Endpoints expected:**
```
GET    /api/doctors              → list all doctors
GET    /api/doctors/:id          → single doctor
POST   /api/auth/login           → authenticate user
POST   /api/auth/register        → create account
POST   /api/appointments         → book appointment
GET    /api/appointments/me      → user's appointments
GET    /api/recommendations      → smart recommendations
```

To connect your backend, set `VITE_API_URL` in `.env`.

---

## 🧩 Key Components

### `<Logo />`
Custom SVG logo with medical cross + heartbeat line + smart signal dots. Fully gradient-colored, used in Navbar, AuthLayout, and 404 page.

```jsx
<Logo size="sm" | "md" | "lg" | "xl" variant="full" | "icon" />
```

### `<DoctorCard />`
Full doctor listing card with avatar, rating, experience, tags, availability status, and booking CTA.

### `<RecommendationCard />`
Compact horizontal card for the AI-powered recommendations section and dashboard sidebar.

### `<SearchBar />`
Controlled search input with optional location filter, clear button, and submit handler.

---

## 🎓 Final Year Project Notes

This project demonstrates:
- **Component Architecture** — Reusable, composable React components
- **State Management** — Context API for global auth + appointment state
- **Custom Hooks** — `useDoctors` encapsulates filter/search logic
- **Service Layer** — Axios with interceptors for auth token injection
- **Responsive Design** — Mobile-first Tailwind CSS layout
- **Route Protection** — `ProtectedRoute` redirects unauthenticated users
- **UX Patterns** — Loading skeletons, empty states, error handling, form validation

---

## 📝 License

This project is created for educational purposes (Final Year Project).

---

**Built with ❤️ using React + Vite + Tailwind CSS**
