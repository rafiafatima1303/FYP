import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Star,
  Clock,
  Users,
  Award,
  ChevronRight,
  Heart,
  Brain,
  Eye,
  Bone,
  Baby,
  Stethoscope,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import SearchBar from '../components/SearchBar'
import DoctorCard from '../components/DoctorCard'
import RecommendationCard from '../components/RecommendationCard'
import { doctors, getRecommendedDoctors } from '../data/doctors'
import api from '../services/api'

// ── Outside component: static data only ──────────
var featuredDoctors = doctors.filter(function (d) { return d.rating >= 4.8 }).slice(0, 3)

var specialties = [
  { name: 'Cardiology', icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100' },
  { name: 'Neurology', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-100' },
  { name: 'Ophthalmology', icon: Eye, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' },
  { name: 'Orthopedics', icon: Bone, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100' },
  { name: 'Pediatrics', icon: Baby, color: 'text-accent-600', bg: 'bg-accent-50', border: 'border-accent-100' },
  { name: 'General Medicine', icon: Stethoscope, color: 'text-primary-500', bg: 'bg-primary-50', border: 'border-primary-100' },
]

var stats = [
  { value: '500+', label: 'Expert Doctors', icon: Users },
  { value: '50k+', label: 'Happy Patients', icon: Heart },
  { value: '98%', label: 'Satisfaction Rate', icon: Award },
  { value: '24/7', label: 'Support', icon: Clock },
]

var fsdAreas = [
  'All Areas',
  'Jail Road',
  'Peoples Colony',
  'Satiana Road',
  'Gulberg Colony',
  'Susan Road',
  'Kotwali Road',
  'D Ground',
  'Millat Road',
  'Batala Colony',
  'Chenab Colony',
]

// ── Main component ────────────────────────────────
export default function HomePage() {
  var navigate = useNavigate()

  // All hooks must be INSIDE the component
  var selectedAreaState = useState('All Areas')
  var selectedArea = selectedAreaState[0]
  var setSelectedArea = selectedAreaState[1]

  var maxFeeState = useState('')
  var maxFee = maxFeeState[0]
  var setMaxFee = maxFeeState[1]

  var recommendedState = useState(getRecommendedDoctors(null, null, 4))
  var recommendedDoctors = recommendedState[0]
  var setRecommendedDoctors = recommendedState[1]

  useEffect(function () {
    var fetchRec = async function () {
      try {
        var params = { limit: 4 }
        if (selectedArea && selectedArea !== 'All Areas') params.area = selectedArea
        if (maxFee) params.maxFee = maxFee
        var res = await api.get('/recommendations', { params })
        setRecommendedDoctors(res.data.recommendations || getRecommendedDoctors(null, null, 4))
      } catch (err) {
        setRecommendedDoctors(getRecommendedDoctors(null, null, 4))
      }
    }
    fetchRec()
  }, [selectedArea, maxFee])

  function handleSearch(obj) {
    navigate('/doctors?search=' + encodeURIComponent(obj.query || ''))
  }

  return (
    <div className="overflow-x-hidden">

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-500" />
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-secondary-400/20 blur-3xl -translate-y-1/3 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-accent-500/15 blur-3xl translate-y-1/3 -translate-x-1/4" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-body mb-8">
              <Sparkles size={14} className="text-secondary-200" />
              Smart Healthcare Portal — Faisalabad
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-white leading-tight mb-6">
              Find the Right<br />
              <span className="text-secondary-200">Doctor,</span> Instantly.
            </h1>
            <p className="text-white/75 font-body text-xl leading-relaxed max-w-xl mb-10">
              MediSync connects you with top-rated specialists in Faisalabad.
              Book appointments in minutes, not days.
            </p>

            <SearchBar
              onSubmit={handleSearch}
              placeholder="Search doctors, specialties, conditions..."
              size="lg"
              showLocationFilter
              className="max-w-2xl shadow-2xl"
            />

            <p className="mt-3 text-white/50 text-xs font-body">
              Popular:
              <span
                className="text-white/70 cursor-pointer hover:text-white transition-colors ml-1"
                onClick={function () { navigate('/doctors?search=cardiologist') }}
              >
                Cardiologist
              </span>
              <span className="mx-1">·</span>
              <span
                className="text-white/70 cursor-pointer hover:text-white transition-colors"
                onClick={function () { navigate('/doctors?search=dermatologist') }}
              >
                Dermatologist
              </span>
              <span className="mx-1">·</span>
              <span
                className="text-white/70 cursor-pointer hover:text-white transition-colors"
                onClick={function () { navigate('/doctors?search=pediatrician') }}
              >
                Pediatrician
              </span>
            </p>
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0">
          <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,80 C240,20 480,60 720,40 C960,20 1200,60 1440,30 L1440,80 Z" fill="#F8FAFC" />
          </svg>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(function (s) {
              var Icon = s.icon
              return (
                <div key={s.label} className="stat-card flex items-center gap-4 group hover:-translate-y-1 transition-transform duration-300">
                  <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Icon size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-2xl text-brand-text">{s.value}</p>
                    <p className="text-slate-500 text-xs font-body">{s.label}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Specialties ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-heading">Browse by Specialty</h2>
            <p className="section-subheading mx-auto">Find specialists across every medical discipline in Faisalabad</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {specialties.map(function (s) {
              var Icon = s.icon
              return (
                <Link
                  key={s.name}
                  to={'/doctors?specialty=' + encodeURIComponent(s.name)}
                  className={'flex flex-col items-center gap-3 p-5 rounded-2xl ' + s.bg + ' border ' + s.border + ' hover:shadow-card hover:-translate-y-1 transition-all duration-300 group'}
                >
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <Icon size={22} className={s.color} />
                  </div>
                  <span className="text-xs font-semibold text-center text-slate-700 font-body leading-tight">{s.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Featured Doctors ── */}
      <section className="py-20 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="section-heading">Top-Rated Doctors</h2>
              <p className="section-subheading">Trusted specialists in Faisalabad with verified credentials</p>
            </div>
            <Link to="/doctors" className="hidden sm:flex items-center gap-2 text-primary-600 font-semibold text-sm font-body hover:gap-3 transition-all">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDoctors.map(function (doc) {
              return (
                <div key={doc.id} className="relative">
                  <DoctorCard doctor={doc} />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Smart AI Recommendations ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-secondary-600 bg-secondary-50 px-3 py-1.5 rounded-full mb-3 font-body">
              <TrendingUp size={13} />
              AI-Powered Smart Recommendations
            </div>
            <h2 className="section-heading">Best Doctors Near You</h2>
            <p className="section-subheading">Personalized recommendations based on your area and budget in Faisalabad</p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-600 font-body mb-2">
                Your Area in Faisalabad
              </label>
              <select
                value={selectedArea}
                onChange={function (e) { setSelectedArea(e.target.value) }}
                className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-body text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
              >
                {fsdAreas.map(function (area) {
                  return <option key={area} value={area}>{area}</option>
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 font-body mb-2">
                Max Consultation Fee (Rs.)
              </label>
              <select
                value={maxFee}
                onChange={function (e) { setMaxFee(e.target.value) }}
                className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-body text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
              >
                <option value="">Any Fee</option>
                <option value="1000">Up to Rs. 1,000</option>
                <option value="1500">Up to Rs. 1,500</option>
                <option value="2000">Up to Rs. 2,000</option>
                <option value="3000">Up to Rs. 3,000</option>
                <option value="5000">Up to Rs. 5,000</option>
              </select>
            </div>
          </div>

          {/* Recommendation Cards */}
          <div className="grid sm:grid-cols-2 gap-4 max-w-3xl">
            {recommendedDoctors.map(function (doc, index) {
              var docId = doc._id || doc.id
              return (
                <div key={docId || index} className="relative">
                  {doc.isBestMatch ? (
                    <div className="absolute -top-3 left-4 z-10">
                      <span className="bg-gradient-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-button">
                        Best Match
                      </span>
                    </div>
                  ) : null}
                  <RecommendationCard doctor={doc} />
                  {doc.recommendationScore ? (
                    <div className="mt-2 px-3 py-2 bg-slate-50 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500 font-body">Match Score</span>
                        <span className="text-xs font-bold text-primary-600 font-display">
                          {doc.recommendationScore}/17
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className="bg-gradient-primary h-1.5 rounded-full transition-all"
                          style={{ width: ((doc.recommendationScore / 17) * 100) + '%' }}
                        />
                      </div>
                      {doc.recommendationReason ? (
                        <p className="text-xs text-slate-500 font-body mt-1.5 italic">
                          {doc.recommendationReason}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 bg-gradient-to-br from-slate-900 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-secondary-500/10 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-bold text-4xl text-white mb-4">How MediSync Works</h2>
          <p className="text-slate-400 font-body text-lg mb-16">Three simple steps to better healthcare in Faisalabad</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Search', desc: 'Find doctors by name, specialty, or area in Faisalabad using our smart search.' },
              { step: '02', title: 'Choose', desc: 'Review profiles, ratings, and availability. Pick in-person or online consultation.' },
              { step: '03', title: 'Book', desc: 'Select your time slot and confirm your appointment in seconds.' },
            ].map(function (item) {
              return (
                <div key={item.step} className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                    <span className="font-display font-bold text-white text-lg">{item.step}</span>
                  </div>
                  <h3 className="font-display font-semibold text-xl text-white mb-3">{item.title}</h3>
                  <p className="text-slate-400 font-body leading-relaxed">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-br from-primary-600 to-secondary-500 rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-accent-300 blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="font-display font-bold text-4xl text-white mb-4">
                Ready to take charge of your health?
              </h2>
              <p className="text-white/80 font-body text-lg mb-8">
                Join thousands of patients in Faisalabad who trust MediSync for their healthcare needs.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="bg-white text-primary-600 font-semibold px-8 py-4 rounded-xl hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-body"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/doctors"
                  className="border-2 border-white/50 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors font-body flex items-center justify-center gap-2"
                >
                  Browse Doctors <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
