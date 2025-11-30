# 🚀 How to Run the Frontend - Step by Step Guide

## ✅ Quick Answer: Admin Login

**Email:** `admin@nextgen.com`  
**Password:** `admin123`

---

## 📋 Complete Step-by-Step Guide

### **Step 1: Open PowerShell Terminal**

Open a **NEW PowerShell window** (keep your backend terminal running in another window).

### **Step 2: Navigate to Frontend Directory**

```powershell
cd C:\backend\frontend
```

**Verify you're in the right place:**
```powershell
Get-Location
```
Should show: `C:\backend\frontend`

### **Step 3: Check if Dependencies are Installed**

```powershell
Test-Path node_modules
```

If it returns `False`, you need to install dependencies:
```powershell
npm install
```
(This takes 1-2 minutes the first time)

### **Step 4: Start the Frontend Server**

```powershell
npm run dev
```

### **Step 5: What You Should See**

The output should look like this:
```
> nextgen-healthcare-frontend@1.0.0 dev
> vite

  VITE v5.4.21  ready in XXX ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**OR if port 3000 is busy:**
```
Port 3000 is in use, trying another one...

  ➜  Local:   http://localhost:3001/
```

### **Step 6: Open in Browser**

Open your web browser and go to:
- **If port 3000:** `http://localhost:3000`
- **If port 3001:** `http://localhost:3001`

You should see the **Login Page**! 🎉

---

## 🔐 Login Credentials Reference

### **Admin:**
- Email: `admin@nextgen.com`
- Password: `admin123`

### **Patient:**
- Email: Use any patient email from your database
- Example: `alice@example.com` (from your existing patients)
- No password needed (just email)

### **Doctor:**
- Email: Use any doctor email from your database
- Example: Email from your existing doctors
- No password needed (just email)

---

## 🛠️ Troubleshooting

### **Problem: Command doesn't work**

**Check Node.js is installed:**
```powershell
node --version
npm --version
```

Should show versions (like v22.12.0 and 10.9.0)

### **Problem: "npm is not recognized"**

Node.js is not installed. Download and install from: https://nodejs.org/

### **Problem: Port already in use**

Vite will automatically try the next available port (3001, 3002, etc.)
Just use the URL shown in the terminal output.

### **Problem: "Cannot find module" errors**

Run:
```powershell
cd C:\backend\frontend
npm install
```

### **Problem: Nothing happens when running `npm run dev`**

Check for errors in the terminal output. Common issues:
- Syntax errors in code
- Missing dependencies
- Port conflicts

---

## 📝 Quick Reference Commands

**Start Frontend:**
```powershell
cd C:\backend\frontend
npm run dev
```

**Stop Frontend:**
Press `Ctrl + C` in the PowerShell terminal

**Install Dependencies:**
```powershell
cd C:\backend\frontend
npm install
```

**Check if Frontend is Running:**
```powershell
netstat -ano | findstr :3000
```
Or check `http://localhost:3000` in browser

---

## 🎯 Complete Setup (Both Backend & Frontend)

### **Terminal 1 - Backend:**
```powershell
cd C:\backend\backend
mvn spring-boot:run
```
✅ Backend running on `http://localhost:8080`

### **Terminal 2 - Frontend:**
```powershell
cd C:\backend\frontend
npm run dev
```
✅ Frontend running on `http://localhost:3000` (or 3001)

### **Browser:**
Open: `http://localhost:3000` (or 3001 if shown in terminal)

---

## ✨ Success Indicators

✅ **Frontend is working if:**
- You see the Login Page
- Beautiful animated background
- Role selection buttons (Patient/Doctor/Admin)
- Login form appears

✅ **You're logged in if:**
- After entering credentials, you see a dashboard
- Sidebar navigation appears
- No error messages in browser console (F12)

---

## 🎉 You're All Set!

Now you can:
1. Login as Admin with `admin@nextgen.com` / `admin123`
2. Login as Patient using any patient email
3. Login as Doctor using any doctor email

**Enjoy your role-based healthcare system!** 🏥







