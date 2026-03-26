import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import { Bell, Users, Briefcase, UserCheck, Eye, TrendingUp, Plus, MapPin, CheckCircle, XCircle, Clock, X, Building2, ChevronRight, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

const StatCard = ({ label, value, sub, icon, color, trend }) => (
  <div className="card-gradient border border-slate-700/50 rounded-2xl p-5 hover:border-slate-600 transition-all hover:scale-[1.02] group">
    <div className="flex items-start justify-between mb-3">
      <span className={`p-2.5 rounded-xl ${color}`}>{icon}</span>
      {trend && <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">{trend}</span>}
    </div>
    <div className="text-2xl font-bold text-white mb-0.5 group-hover:text-emerald-300 transition-colors">{value}</div>
    <div className="text-sm font-semibold text-gray-300">{label}</div>
    {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
  </div>
)

const ApplicationCard = ({ name, game, rank, position, time, gameId }) => {
  const [status, setStatus] = useState('pending')
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-800/40 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-all">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center font-bold text-sm flex-shrink-0 text-white">
        {name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-white text-sm">{name}</span>
          <span className="text-xs text-gray-500">→</span>
          <span className="text-xs text-emerald-400 font-semibold">{position}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="text-blue-400">{game}</span>
          <span>{rank}</span>
          {gameId && <span className="text-purple-400 font-mono">🎮 {gameId}</span>}
          <span>{time}</span>
        </div>
      </div>
      {status === 'pending' && (
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => { setStatus('accepted'); toast.success(`${name} accepted!`) }}
            className="p-2 bg-green-500/20 hover:bg-green-500/40 rounded-lg transition-colors">
            <CheckCircle className="w-4 h-4 text-green-400" />
          </button>
          <button onClick={() => { setStatus('rejected'); toast.error(`${name} rejected`) }}
            className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg transition-colors">
            <XCircle className="w-4 h-4 text-red-400" />
          </button>
        </div>
      )}
      {status === 'accepted' && <span className="text-xs font-bold text-green-400 bg-green-500/10 px-3 py-1.5 rounded-lg flex-shrink-0">✅ Accepted</span>}
      {status === 'rejected' && <span className="text-xs font-bold text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg flex-shrink-0">❌ Rejected</span>}
    </div>
  )
}

export default function OrgDashboard() {
  const { user, profile } = useAuth()
  const orgName = profile?.username || user?.email?.split('@')[0] || 'Organization'
  const [showPostModal, setShowPostModal] = useState(false)
  const [postForm, setPostForm] = useState({ position: '', game: '', rank: '', region: '' })
  const [jobPostings, setJobPostings] = useState([
    { position: 'IGL / In-Game Leader', game: 'Valorant', rank: 'Diamond+', region: 'Asia', applicants: 12, active: true },
    { position: 'Entry Fragger',        game: 'CS2',      rank: 'Global Elite', region: 'Global', applicants: 8, active: true },
    { position: 'Support Player',       game: 'APEX',     rank: 'Predator', region: 'India', applicants: 5, active: false },
  ])

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">
      <Sidebar />

      {/* Post Position Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card-gradient border border-slate-700/50 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">Post Open Position</h3>
              <button onClick={() => setShowPostModal(false)} className="p-1.5 hover:bg-slate-700 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Position / Role', key: 'position', placeholder: 'e.g. IGL, Entry Fragger, Support' },
                { label: 'Game', key: 'game', placeholder: 'e.g. Valorant, CS2' },
                { label: 'Minimum Rank', key: 'rank', placeholder: 'e.g. Diamond+, Immortal' },
                { label: 'Region', key: 'region', placeholder: 'e.g. India, Asia, Global' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-semibold text-gray-400 mb-1.5 block">{f.label}</label>
                  <input value={postForm[f.key]} onChange={e => setPostForm({ ...postForm, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-emerald-500/50 focus:outline-none" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowPostModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-600 text-gray-400 text-sm font-semibold">Cancel</button>
              <button onClick={() => {
                if (!postForm.position || !postForm.game) { toast.error('Position and game required'); return }
                setJobPostings(prev => [{ ...postForm, applicants: 0, active: true }, ...prev])
                setShowPostModal(false)
                setPostForm({ position: '', game: '', rank: '', region: '' })
                toast.success('Position posted!', { style: { background: '#1e293b', color: '#fff', border: '1px solid #10b981' } })
              }} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold">
                Post Position
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 ml-60 flex flex-col">
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center">
          <div>
            <h1 className="text-base font-bold text-white">Organization Dashboard</h1>
            <p className="text-xs text-gray-500">Recruit, manage and grow your esports team</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setShowPostModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90 text-white text-sm font-semibold transition-all">
              <Plus className="w-4 h-4" /> Post Position
            </button>
            <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full border border-slate-900" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">
          {/* Banner */}
          <div className="relative overflow-hidden card-gradient border border-emerald-500/20 rounded-2xl p-6">
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white mb-1">
                  Welcome, <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">{orgName}</span> 🏢
                </h2>
                <p className="text-gray-400 text-sm">You have <span className="text-yellow-400 font-bold">7 new applications</span> and <span className="text-emerald-400 font-bold">3 active positions</span>.</p>
              </div>
              <div className="text-center px-5 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <div className="text-2xl font-black text-emerald-400">Pro</div>
                <div className="text-xs text-gray-500">Org Tier</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Roster Size"      value="4"   sub="Active members"     icon={<Users className="w-5 h-5 text-emerald-400" />}    color="bg-emerald-500/15" trend="+1 this month" />
            <StatCard label="Open Positions"   value="3"   sub="Actively recruiting" icon={<Briefcase className="w-5 h-5 text-blue-400" />}   color="bg-blue-500/15" />
            <StatCard label="Applications"     value="25"  sub="Total received"     icon={<UserCheck className="w-5 h-5 text-purple-400" />}  color="bg-purple-500/15" trend="7 new" />
            <StatCard label="Players Scouted"  value="142" sub="Viewed profiles"    icon={<Eye className="w-5 h-5 text-yellow-400" />}        color="bg-yellow-500/15" />
          </div>

          {/* Roster + Job Postings */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                <div className="flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /><h3 className="font-bold text-white text-sm">Current Roster</h3></div>
              </div>
              <div className="p-4 space-y-3">
                {[
                  { name: 'ShadowStrike', role: 'IGL',     game: 'Valorant', rank: 'Radiant',      since: 'Jan 2025', gameId: 'Shadow#1337' },
                  { name: 'NightPhantom', role: 'AWPer',   game: 'CS2',      rank: 'Global Elite', since: 'Mar 2025', gameId: 'NightP#7291' },
                  { name: 'VoidWalker',   role: 'Entry',   game: 'Valorant', rank: 'Immortal 3',   since: 'Jun 2025', gameId: 'Void#4422' },
                  { name: 'ThunderAxe',   role: 'Support', game: 'APEX',     rank: 'Predator',     since: 'Aug 2025', gameId: 'Thunder#9910' },
                ].map((m, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl hover:bg-slate-800/60 transition-all border border-transparent hover:border-emerald-500/20">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">{m.name.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-white text-sm">{m.name}</span>
                        <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">{m.role}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="text-blue-400">{m.game}</span>
                        <span>{m.rank}</span>
                        <span className="text-purple-400 font-mono">🎮 {m.gameId}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-gray-500">Since</div>
                      <div className="text-xs font-semibold text-white">{m.since}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-400" /><h3 className="font-bold text-white text-sm">Active Positions</h3></div>
                <button onClick={() => setShowPostModal(true)} className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">+ New</button>
              </div>
              <div className="p-4 space-y-3">
                {jobPostings.map((j, i) => (
                  <div key={i} className="p-3 bg-slate-800/40 rounded-xl border border-transparent hover:border-slate-600/50 transition-all">
                    <div className="flex items-start justify-between mb-1">
                      <span className="font-bold text-white text-sm">{j.position}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${j.active ? 'bg-green-500/15 text-green-400' : 'bg-gray-500/15 text-gray-400'}`}>
                        {j.active ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                      <span className="text-blue-400">{j.game}</span>
                      <span>{j.rank}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{j.region}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-400 font-semibold">{j.applicants} applicants</span>
                      <button className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors">View <ArrowRight className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Applications */}
          <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
              <div className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-purple-400" /><h3 className="font-bold text-white text-sm">Recent Applications</h3></div>
            </div>
            <div className="p-4 space-y-3">
              <ApplicationCard name="SniperGod99" game="CS2"      rank="Global Elite" position="Entry Fragger" time="2h ago"    gameId="SniperG#0099" />
              <ApplicationCard name="PhantomX"    game="Valorant" rank="Immortal 2"   position="IGL"          time="5h ago"    gameId="PhantomX#2211" />
              <ApplicationCard name="BlazeFire"   game="APEX"     rank="Predator"     position="Support"      time="Yesterday" gameId="Blaze#5500" />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}