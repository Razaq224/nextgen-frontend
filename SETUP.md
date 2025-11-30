# Setup Guide - NextGen Healthcare Frontend

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Spring Boot backend running on `http://localhost:8080`

### Step 1: Install Dependencies
```powershell
cd C:\backend\frontend
npm install
```

### Step 2: Start Development Server
```powershell
npm run dev
```

The app will be available at: **http://localhost:3000**

## 📋 What's Included

### ✅ Fully Functional
- **Dashboard** - Overview with stats and quick actions
- **Patients** - Full CRUD operations
- **Doctors** - Full CRUD operations with filtering
- **Appointments** - Full CRUD with patient/doctor linking

### 🔮 Placeholder Components (Ready for Implementation)
- **SymptomChecker.jsx** - AI symptom analysis UI
- **VideoCall.jsx** - WebRTC video call interface

## 🎯 Testing the Application

1. **Ensure Backend is Running:**
   ```powershell
   # In a separate terminal
   cd C:\backend\backend
   mvn spring-boot:run
   ```

2. **Start Frontend:**
   ```powershell
   cd C:\backend\frontend
   npm run dev
   ```

3. **Access the App:**
   - Open browser: http://localhost:3000
   - Navigate through Dashboard, Patients, Doctors, Appointments

## 🐛 Troubleshooting

### "Cannot connect to backend"
- Ensure Spring Boot is running on port 8080
- Check `src/services/api.js` - base URL should be `http://localhost:8080`

### "No data showing"
- Make sure you have data in your MySQL database
- Check browser console for errors
- Verify backend endpoints are accessible

### Port already in use
- Change port in `vite.config.js`:
  ```js
  server: {
    port: 3001, // Change to another port
  }
  ```

## 📦 Build for Production

```powershell
npm run build
```

Output will be in the `dist` folder, ready to deploy.

## 🎨 Customization

### Change Colors
Edit `tailwind.config.js` - modify the `primary` color palette.

### Add New Pages
1. Create component in `src/pages/`
2. Add route in `src/App.jsx`
3. Add navigation item in `src/components/Layout.jsx`

## 📚 Next Steps

1. **Implement AI Symptom Checker:**
   - Create backend endpoint `/ai/symptom-check`
   - Integrate OpenAI API or ML model
   - Connect to `SymptomChecker.jsx` component

2. **Implement Video Calling:**
   - Set up WebRTC signaling server
   - Create backend WebSocket endpoints
   - Connect to `VideoCall.jsx` component

3. **Add Authentication:**
   - JWT tokens
   - Login page
   - Protected routes
   - Role-based access

## 💡 Tips

- Use React DevTools for debugging
- Check Network tab for API calls
- All API errors show toast notifications
- Forms have client-side validation


