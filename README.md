# NextGen Healthcare - Frontend

A modern, responsive React frontend for the NextGen Healthcare patient management system.

## 🚀 Tech Stack

- **React 18** - UI Library
- **Vite** - Build Tool
- **TailwindCSS** - Styling
- **React Query** - Data Fetching & State Management
- **React Router DOM** - Routing
- **Axios** - HTTP Client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## 📦 Installation

```bash
cd frontend
npm install
```

## 🏃 Running the Application

1. **Make sure your Spring Boot backend is running on `http://localhost:8080`**

2. **Start the development server:**
```bash
npm run dev
```

3. **Open your browser:**
Navigate to `http://localhost:3000`

## 🎯 Features

### ✅ Implemented

- **Dashboard**
  - Overview statistics (Patients, Doctors, Appointments)
  - Quick action cards
  - Upcoming appointments list

- **Patient Management**
  - View all patients in a table
  - Create new patients
  - Edit existing patients
  - Delete patients
  - Form validation

- **Doctor Management**
  - View all doctors in a table
  - Create new doctors
  - Edit existing doctors
  - Delete doctors
  - Filter by specialization

- **Appointment Management**
  - View all appointments
  - Schedule new appointments (links patients & doctors)
  - Edit appointments (supports partial updates)
  - Update appointment status
  - Filter by doctor and status
  - Delete appointments

### 🔮 Future Features (Placeholders Created)

- **AI Symptom Checker** - `/src/components/SymptomChecker.jsx`
- **Video Call Component** - `/src/components/VideoCall.jsx`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Layout.jsx      # Main layout with sidebar
│   │   ├── Modal.jsx       # Reusable modal component
│   │   ├── Table.jsx       # Reusable table component
│   │   └── LoadingSpinner.jsx
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Patients.jsx
│   │   ├── Doctors.jsx
│   │   └── Appointments.jsx
│   ├── services/           # API services
│   │   ├── api.js          # Axios instance
│   │   ├── patientService.js
│   │   ├── doctorService.js
│   │   └── appointmentService.js
│   ├── App.jsx             # Main app with routing
│   ├── main.jsx            # Entry point
│   └── index.css            # Global styles
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🔌 API Integration

The frontend connects to the Spring Boot backend at `http://localhost:8080`.

### Base URL
Configured in `/src/services/api.js`

### Endpoints Used
- `GET /patients` - Get all patients
- `POST /patients` - Create patient
- `PUT /patients/{id}` - Update patient
- `DELETE /patients/{id}` - Delete patient

- `GET /doctors` - Get all doctors
- `POST /doctors` - Create doctor
- `PUT /doctors/{id}` - Update doctor
- `DELETE /doctors/{id}` - Delete doctor

- `GET /appointments` - Get all appointments
- `GET /appointments/patient/{id}` - Get by patient
- `GET /appointments/doctor/{id}` - Get by doctor
- `POST /appointments` - Create appointment
- `PUT /appointments/{id}` - Update appointment (partial updates supported)
- `DELETE /appointments/{id}` - Delete appointment

## 🎨 Styling

- Uses TailwindCSS for utility-first styling
- Custom color scheme with primary blue theme
- Responsive design (mobile-friendly)
- Modern UI with cards, modals, and clean tables

## 🛠️ Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 📝 Notes

- All API calls use React Query for caching and state management
- Error handling with toast notifications
- Loading states for better UX
- Form validation on client side
- Confirmation dialogs for destructive actions

## 🔮 Future Enhancements

1. **AI Symptom Checker**
   - Integration with OpenAI or local ML model
   - Chat-like interface for symptom input
   - AI-generated health insights
   - "Book Appointment" CTA

2. **Video Calling**
   - WebRTC implementation
   - Real-time video consultations
   - Session management
   - Chat sidebar

3. **Authentication** (Optional)
   - JWT-based login
   - Role-based access (Patient/Doctor/Admin)
   - Protected routes


