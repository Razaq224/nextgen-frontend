import React, { createContext, useState, useContext, useEffect } from 'react';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('user');
    const savedRole = localStorage.getItem('role');
    
    if (savedUser && savedRole) {
      setUser(JSON.parse(savedUser));
      setRole(savedRole);
    }
    setLoading(false);
  }, []);

  const getPendingDoctors = () => {
    try {
      return JSON.parse(localStorage.getItem('pendingDoctors')) || [];
    } catch {
      return [];
    }
  };

  const setPendingDoctors = (list) => {
    localStorage.setItem('pendingDoctors', JSON.stringify(list));
  };

  const getRegisteredUsers = () => {
    try {
      return JSON.parse(localStorage.getItem('registeredUsers')) || { patients: [], doctors: [] };
    } catch {
      return { patients: [], doctors: [] };
    }
  };

  const setRegisteredUsers = (data) => {
    localStorage.setItem('registeredUsers', JSON.stringify(data));
  };

  const login = async (email, password, selectedRole) => {
    try {
      let userData = null;

      if (selectedRole === 'PATIENT') {
        // check local registered users list for email+password
        const reg = getRegisteredUsers();
        const match = reg.patients.find(p => p.email === email && p.password === password);
        if (!match) throw new Error('Invalid email or password');
        // hydrate with patient profile if exists
        const patients = await patientService.getAll().catch(() => []);
        const profile = patients.find(p => p.email === email);
        userData = profile || { id: match.id || 0, name: match.name || 'Patient', email };
        if (!userData) {
          throw new Error('Patient not found with this email');
        }
      } else if (selectedRole === 'DOCTOR') {
        const pending = getPendingDoctors();
        console.log('Checking pending doctors:', pending);
        const isPending = pending.some(d => d.email === email);
        if (isPending) throw new Error('Approval Pending');
        const reg = getRegisteredUsers();
        console.log('Checking registered doctors:', reg.doctors);
        const match = reg.doctors.find(d => d.email === email && d.password === password && d.approved);
        console.log('Login match:', match);
        if (!match) throw new Error('Invalid credentials or not approved');
        const doctors = await doctorService.getAll().catch(() => []);
        const profile = doctors.find(d => d.email === email);
        userData = profile || { id: match.id || 0, name: match.name || 'Doctor', email, specialization: match.specialization };
      } else if (selectedRole === 'ADMIN') {
        // Admin login (mock - in production, use proper authentication)
        if (email === 'nextgenhealthcareofficial@gmail.com' && password === 'admin@nextgen1986') {
          userData = { id: 0, name: 'Admin', email: 'nextgenhealthcareofficial@gmail.com', role: 'ADMIN' };
        } else {
          throw new Error('Invalid admin credentials');
        }
      }

      if (userData) {
        setUser(userData);
        setRole(selectedRole);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('role', selectedRole);
        return { success: true };
      }

      throw new Error('Invalid credentials');
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Sign up APIs (persist to backend + local mock for credentials)
  const signupPatient = async ({ email, password, name }) => {
    const reg = getRegisteredUsers();
    if (reg.patients.some(p => p.email === email)) throw new Error('Email already registered');
    const newPatient = { id: Date.now(), email, password, name };
    // persist basic profile to backend so admin lists update
    try {
      await patientService.create({ name, email, age: null });
    } catch (e) {
      // keep going but surface minimal info in console; UI handles toast upstream
      console.warn('Failed to persist patient to backend. They will still be able to login (local only).', e);
    }
    reg.patients.push(newPatient);
    setRegisteredUsers(reg);
    return true;
  };

  const signupDoctor = async ({ email, password, name, qualifications, specialization, experienceYears }) => {
    const pending = getPendingDoctors();
    if (pending.some(d => d.email === email)) throw new Error('Already submitted for approval');
    const reg = getRegisteredUsers();
    if (reg.doctors.some(d => d.email === email)) throw new Error('Email already registered');
    pending.push({ id: Date.now(), email, password, name, qualifications, specialization, experienceYears, submittedAt: new Date().toISOString() });
    setPendingDoctors(pending);
    return true;
  };

  const listPendingDoctors = () => getPendingDoctors();
  const approveDoctor = async (email) => {
    try {
      const pending = getPendingDoctors();
      console.log('Pending doctors:', pending);
      const idx = pending.findIndex(d => d.email === email);
      if (idx === -1) {
        console.log('Doctor not found in pending list');
        return false;
      }
      const doc = pending.splice(idx, 1)[0];
      console.log('Approving doctor:', doc);
      setPendingDoctors(pending);
      const reg = getRegisteredUsers();
      const newDoctor = { 
        id: doc.id, 
        email: doc.email, 
        password: doc.password, 
        name: doc.name || 'Doctor', 
        specialization: doc.specialization || 'General', 
        approved: true 
      };
      // persist to backend so doctor lists update
      try {
        await doctorService.create({
          name: newDoctor.name,
          email: newDoctor.email,
          specialization: newDoctor.specialization,
        });
      } catch (e) {
        console.warn('Failed to persist approved doctor to backend. They will still be approved locally.', e);
      }
      reg.doctors.push(newDoctor);
      setRegisteredUsers(reg);
      console.log('Doctor approved and added:', newDoctor);
      console.log('All registered doctors:', reg.doctors);
      return true;
    } catch (error) {
      console.error('Error in approveDoctor:', error);
      return false;
    }
  };

  const rejectDoctor = (email) => {
    const pending = getPendingDoctors().filter(d => d.email !== email);
    setPendingDoctors(pending);
    return true;
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  };

  const value = {
    user,
    role,
    login,
    logout,
    signupPatient,
    signupDoctor,
    listPendingDoctors,
    approveDoctor,
    rejectDoctor,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


