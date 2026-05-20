import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Stethoscope, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DoctorLoginPage() {
  const navigate = useNavigate();
  const { loginContext } = useAuth(); // Ensure your context maps login state mutations
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await authService.login({ email, password, role: 'doctor' });
      if (res.data && res.data.success) {
        if (loginContext) {
          loginContext(res.data.user, res.data.token);
        } else {
          localStorage.setItem('medisync_user', JSON.stringify({ token: res.data.token, ...res.data.user }));
        }
        alert('Welcome back, Doctor!');
        navigate('/doctor/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid doctor credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-card border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Stethoscope size={24} />
          </div>
          <h1 className="font-display font-bold text-2xl text-slate-800">MediSync for Doctors</h1>
          <p className="text-slate-400 font-body text-xs mt-1">Log in to manage your medical practice panel</p>
        </div>

        {error && (
          <div className="p-3.5 mb-5 bg-red-50 text-red-600 rounded-xl font-body text-xs flex items-center gap-2">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 font-body">Professional Email Address</label>
            <div className="relative flex items-center">
              <Mail size={14} className="absolute left-3.5 text-slate-400" />
              <input 
                type="email" 
                required
                placeholder="doctor@medisync.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 font-body">Password</label>
            <div className="relative flex items-center">
              <Lock size={14} className="absolute left-3.5 text-slate-400" />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-body text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : 'Access Portal'}
          </button>
        </form>

        <p className="text-center text-xs font-body text-slate-400 mt-6">
          New to the platform?{' '}
          <Link to="/doctor/register" className="text-indigo-600 font-semibold hover:underline">
            Register your clinic here
          </Link>
        </p>
      </div>
    </div>
  );
}