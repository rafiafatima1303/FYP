import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { appointmentService, doctorService } from '../services/api' // ◄ Added doctorService Named Import
import { 
  Calendar, Clock, User, CheckCircle, XCircle, 
  Video, MapPin, LogOut, Stethoscope, Activity, ClipboardList
} from 'lucide-react'

export default function DoctorDashboardnewPage() {
  const { user, logout } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [meetingLinks, setMeetingLinks] = useState({}) 

  // Safely extract profile properties with robust fallback defenses
  const profile = user?.doctorProfile || {}
  const doctorName = user?.name || 'Practitioner'
  const specialty = profile.specialty || 'General Specialist'
  const hospital = profile.hospital || profile.hospitalName || 'Medical Center'
  const clinicArea = profile.area || 'Faisalabad'
  const activeSlots = profile.slots || []

  // Inside your src/pages/DoctorDashboardnewPage.jsx file:

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Dispatches the handshake request securely using the active session token configuration
        const res = await appointmentService.getDoctorAppointments()
        
        if (res.data.success) {
          setAppointments(res.data.appointments || [])
        }
      } catch (err) {
        console.error('Failed fetching specialized scheduling data stream:', err)
        setError(err.response?.data?.message || 'Could not sync appointments with the database.')
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchAppointments()
    }
  }, [user])

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      const payload = { status: newStatus }
      
      if (newStatus === 'confirmed' && meetingLinks[appointmentId]) {
        payload.meetingLink = meetingLinks[appointmentId]
      }

      const res = await appointmentService.approve(appointmentId, payload)
      
      if (res.data.success) {
        setAppointments(prev => 
          prev.map(app => app._id === appointmentId ? res.data.appointment : app)
        )
      }
    } catch (err) {
      alert('Failed to update appointment status.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-body">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Syncing practitioner workspace panel...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-bg font-body">
      {/* Top Professional Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white py-12 px-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Activity size={14} className="animate-pulse" /> Live Clinical Portal
            </div>
            <h1 className="font-display font-bold text-3xl">{doctorName}</h1>
            <p className="text-slate-400 text-xs mt-1">
              {specialty} • {hospital} ({clinicArea})
            </p>
          </div>
          <button 
            onClick={logout} 
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-xs font-semibold transition-all shadow-sm"
          >
            <LogOut size={14} /> Sign Out Workspace
          </button>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Core Consultation Queue Requests */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList className="text-indigo-600" size={18} />
            <h2 className="font-display font-bold text-xl text-brand-text">Patient Consultation Queue</h2>
            <span className="ml-2 bg-indigo-50 text-indigo-600 text-xs font-bold px-2 py-0.5 rounded-full">
              {appointments.length} total
            </span>
          </div>

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

          {appointments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
              <Calendar className="text-slate-300 mx-auto mb-3" size={40} />
              <h4 className="font-semibold text-slate-700 text-sm">No scheduled visits</h4>
              <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto">New patient booking entries will display inside this queue panel automatically.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {appointments.map((app) => (
                <div key={app._id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-500 flex-shrink-0">
                      <User size={20} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-brand-text">{app.patient?.name || 'Registered Patient'}</h4>
                      <p className="text-slate-400 text-xs mt-0.5 font-medium flex items-center gap-1">
                        <Clock size={12} /> {app.time} • {new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded tracking-wide ${
                          app.type === 'Online' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {app.type}
                        </span>
                        <span className={`text-[10px] font-bold uppercase ${
                          app.status === 'confirmed' ? 'text-emerald-600' : app.status === 'cancelled' ? 'text-red-500' : 'text-amber-500 animate-pulse'
                        }`}>
                          ● {app.status}
                        </span>
                      </div>
                      {app.reason && (
                        <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2 mt-3 italic border-l-2 border-slate-300">
                          "{app.reason}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Operational Action Handlers */}
                  {app.status === 'pending' && (
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      {app.type === 'Online' && (
                        <div className="relative flex items-center mb-1">
                          <Video size={12} className="absolute left-2.5 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Paste Meet / Zoom link"
                            value={meetingLinks[app._id] || ''}
                            onChange={(e) => setMeetingLinks(prev => ({ ...prev, [app._id]: e.target.value }))}
                            className="w-full pl-8 pr-2 py-1.5 border border-slate-200 rounded-lg text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'confirmed')}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                        >
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'cancelled')}
                          className="px-3 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 rounded-xl text-xs font-medium transition-all flex items-center justify-center"
                        >
                          <XCircle size={12} /> Decline
                        </button>
                      </div>
                    </div>
                  )}

                  {app.status === 'confirmed' && app.type === 'Online' && app.meetingLink && (
                    <a 
                      href={app.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Video size={14} /> Launch Live Room
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar Column: Unified Active Practice Manager Container */}
        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <div className="flex items-center gap-2">
                <Stethoscope size={16} className="text-indigo-600" />
                <h3 className="font-display font-bold text-sm text-brand-text">Active Practice Manager</h3>
              </div>
            </div>
            
            <div className="flex flex-col gap-5">
              {/* Live Fee Modifier Input */}
              <div>
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Consultation Fee (Rs.)</label>
                <div className="flex gap-2 mt-1.5">
                  <input 
                    type="number" 
                    id="feeModifierInput"
                    placeholder={profile.fee || "1500"} 
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button 
                    onClick={async () => {
                      const val = document.getElementById('feeModifierInput').value;
                      if(!val) return alert('Please enter a valid numeric amount');
                      try {
                        const res = await doctorService.updateProfile({ fee: val });
                        if(res.data.success) alert('Consultation fee updated instantly!');
                      } catch(e) { alert('Failed updating rate card.'); }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-sm"
                  >
                    Save
                  </button>
                </div>
              </div>

              {/* Day Shifts View */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">On-Duty Shifts</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
                    <span key={day} className="text-[11px] font-semibold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-emerald-700">
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              {/* Time Slots Toggle Matrix */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Live Availability Slots</p>
                <p className="text-[10px] text-slate-400 font-body mt-0.5">Click any slot to switch status allocation instantly.</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {activeSlots.length > 0 ? activeSlots.map((s, idx) => {
                    const isAvailable = typeof s.available !== 'undefined' ? s.available : true;
                    const displayTime = s.time || s;
                    return (
                      <button
                        key={idx}
                        onClick={async () => {
                          const updatedSlots = activeSlots.map((item, i) => 
                            i === idx ? { ...(typeof item === 'string' ? { time: item } : item), available: !isAvailable } : item
                          );
                          try {
                            const res = await doctorService.updateProfile({ slots: updatedSlots });
                            if(res.data.success) window.location.reload(); 
                          } catch(e) { alert('Could not sync slot change.'); }
                        }}
                        className={`p-2 border rounded-xl text-center text-[11px] font-semibold transition-all ${
                          isAvailable 
                            ? 'bg-indigo-50/50 border-indigo-100 text-indigo-600 font-bold hover:bg-red-50 hover:text-red-600 hover:border-red-100' 
                            : 'bg-slate-50 border-slate-100 text-slate-400 line-through hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100'
                        }`}
                      >
                        {displayTime} {isAvailable ? '• Open' : '• Full'}
                      </button>
                    )
                  }) : (
                    ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM'].map((s) => (
                      <div key={s} className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-center text-[11px] font-medium text-slate-700">
                        {s}
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  )
}