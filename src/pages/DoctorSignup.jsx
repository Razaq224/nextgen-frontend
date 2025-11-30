import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Stethoscope } from 'lucide-react';
import { toast } from 'react-hot-toast';

const DoctorSignup = () => {
  const { signupDoctor } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', confirm: '', name: '', qualifications: '', specialization: '', experienceYears: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setSubmitting(true);
    try {
      await signupDoctor({ 
        email: form.email, password: form.password, name: form.name,
        qualifications: form.qualifications, specialization: form.specialization, experienceYears: form.experienceYears
      });
      toast.success('Application submitted. Await admin approval.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  const input = (label, key, props={}) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <input className="input" value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})} {...props} />
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="w-full max-w-2xl card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center text-white">
            <Stethoscope size={20} />
          </div>
          <h1 className="text-2xl font-bold">Doctor Sign Up (Approval Required)</h1>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {input('Full Name','name',{placeholder:'Dr. John Doe'})}
          {input('Email','email',{type:'email',placeholder:'dr@example.com', required:true})}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <div className="relative">
              <input className="input pr-12" type={showPwd? 'text':'password'} value={form.password} onChange={(e)=>setForm({...form, password:e.target.value})} required />
              <button type="button" onClick={()=>setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                {showPwd ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
            <div className="relative">
              <input className="input pr-12" type={showConfirm? 'text':'password'} value={form.confirm} onChange={(e)=>setForm({...form, confirm:e.target.value})} required />
              <button type="button" onClick={()=>setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                {showConfirm ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
          </div>
          {input('Qualifications','qualifications',{placeholder:'MBBS, MD (Cardiology)', required:true})}
          {input('Specialization','specialization',{placeholder:'Cardiology', required:true})}
          {input('Years of Experience','experienceYears',{type:'number', min:0, placeholder:'5', required:true})}

          <div className="md:col-span-2">
            <button className="btn btn-primary w-full" disabled={submitting}>{submitting? 'Submitting...' : 'Submit for Approval'}</button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-600">Already applied? <a href="/login" className="text-primary-600 font-semibold hover:underline">Go to login</a></p>
        </div>
      </div>
    </div>
  );
};

export default DoctorSignup;


