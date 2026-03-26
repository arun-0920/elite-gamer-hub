import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Search, MessageSquare, Settings, LogOut,
  Bell, ChevronRight, Target, Plus, TrendingUp, Eye,
  DollarSign, Zap, Star, Filter, MapPin, BarChart2,
  Users, Trophy, Megaphone, CheckCircle, Clock, XCircle, Gem
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';

const NavItem = ({ icon, label, to, active = false, badge = null, onClick = null }) => {
  const base = `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group`;
  const activeClass = `bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 text-white`;
  const inactiveClass = `text-gray-400 hover:text-white hover:bg-slate-800/60 border border-transparent`;
  const content = (
    <>
      <span className={`p-1.5 rounded-lg ${active ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-slate-700/60 group-hover:bg-slate-700'} transition-all`}>{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && <span className="px-2 py-0.5 text-xs font-bold bg-yellow-500 text-black rounded-full">{badge}</span>}
      {active && <ChevronRight className="w-3.5 h-3.5 text-yellow-400" />}
    </>
  );
  if (onClick) return <button onClick={onClick} className={`w-full ${base} ${active ? activeClass : inactiveClass}`}>{content}</button>;
  return <Link to={to} className={`${base} ${active ? activeClass : inactiveClass}`}>{content}</Link>;
};

const StatCard = ({ label, value, sub, icon, colorClass, trend }) => (
  <div className="card-gradient border border-slate-700/50 rounded-2xl p-5 hover:border-slate-600/80 transition-all hover:scale-[1.02] group">
    <div className="flex items-start justify-between mb-3">
      <span className={`p-2.5 rounded-xl ${colorClass}`}>{icon}</span>
      {trend && <span className="text-xs font-semibold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full flex items-center gap-1"><TrendingUp className="w-3 h-3" />{trend}</span>}
    </div>
    <div className="text-2xl font-bold text-white mb-1 group-hover:text-yellow-300 transition-colors">{value}</div>
    <div className="text-sm font-semibold text-gray-300">{label}</div>
    {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
  </div>
);

const CampaignCard = ({ title, budget, game, requirements, applicants, status }) => (
  <div className="p-4 bg-slate-800/40 rounded-xl border border-transparent hover:border-yellow-500/20 transition-all">
    <div className="flex items-start justify-between mb-2">
      <div>
        <div className="font-bold text-white text-sm mb-0.5">{title}</div>
        <div className="text-xs text-yellow-400 font-semibold">{budget}</div>
      </div>
      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-gray-500/15 text-gray-400'}`}>
        {status === 'active' ? '🟢 Active' : '⚫ Closed'}
      </span>
    </div>
    <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
      <span className="text-blue-400">{game}</span>
      <span>{requirements}</span>
    </div>
    <div className="flex items-center justify-between">
      <span className="text-xs text-yellow-400 font-semibold">{applicants} applicants</span>
      <button className="text-xs text-gray-500 hover:text-white transition-colors">View →</button>
    </div>
  </div>
);

const StreamerCard = ({ name, game, viewers, followers, rank, region, gameId }) => {
  const [status, setStatus] = useState('none');
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-800/40 hover:bg-slate-800/60 rounded-xl border border-transparent hover:border-yellow-500/20 transition-all">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center font-bold text-sm flex-shrink-0">
        {name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-white text-sm">{name}</span>
          <span className="text-xs text-gray-500 bg-slate-700/50 px-2 py-0.5 rounded-full">{rank}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="text-blue-400">{game}</span>
          <span>👁 {viewers} avg viewers</span>
          <span>👥 {followers}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{region}</span>
        </div>
        {gameId && <div className="mt-1 text-xs text-purple-400 font-mono">🎮 {gameId}</div>}
      </div>
      <div className="flex-shrink-0">
        {status === 'none' && (
          <button onClick={() => { setStatus('sent'); toast.success(`Deal sent to ${name}!`, { icon: '🤝', style: { background: '#1e293b', color: '#fff', border: '1px solid #eab308' } }); }}
            className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-black text-xs font-bold rounded-lg transition-colors">
            Contact
          </button>
        )}
        {status === 'sent' && <span className="text-xs font-bold text-yellow-400 bg-yellow-500/10 px-3 py-1.5 rounded-lg flex items-center gap-1"><Clock className="w-3 h-3" />Sent</span>}
      </div>
    </div>
  );
};

const SponsorDashboard = () => {
  const { user, profile, logout, loading: authLoading } = useAuth();
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [campaignForm, setCampaignForm] = useState({ title: '', budget: '', game: '', requirements: '' });
  const [campaigns, setCampaigns] = useState([
    { title: 'Brand Ambassador — Q1 2026', budget: '₹50,000/month', game: 'Valorant', requirements: 'Diamond+, 1K+ viewers', applicants: 18, status: 'active' },
    { title: 'Tournament Sponsor', budget: '₹1,00,000 one-time', game: 'CS2', requirements: 'Any rank, streamer', applicants: 9, status: 'active' },
    { title: 'Product Placement', budget: '₹20,000/video', game: 'APEX', requirements: 'Predator, YouTube', applicants: 6, status: 'closed' },
  ]);

  const sponsorName = profile?.username || user?.email?.split('@')[0] || 'Sponsor';

  const handleSignOut = () => { logout(); };

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">

      <Sidebar />

      {/* ── MAIN ── */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">Sponsor Dashboard</h1>
            <p className="text-xs text-gray-500">Find talent, run campaigns, track ROI</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setShowCampaignModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black text-sm font-bold transition-all">
              <Plus className="w-4 h-4" /> New Campaign
            </button>
            <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-yellow-500/40 transition-colors">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-yellow-500 rounded-full border border-slate-900" />
            </button>
          </div>
        </header>

        {/* Campaign Modal */}
        {showCampaignModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card-gradient border border-slate-700/50 rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white">Create Campaign</h3>
                <button onClick={() => setShowCampaignModal(false)} className="p-1.5 hover:bg-slate-700 rounded-lg">✕</button>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Campaign Title', key: 'title', placeholder: 'e.g. Brand Ambassador Q1 2026' },
                  { label: 'Budget', key: 'budget', placeholder: 'e.g. ₹50,000/month or one-time' },
                  { label: 'Game / Platform', key: 'game', placeholder: 'e.g. Valorant, Twitch, YouTube' },
                  { label: 'Requirements', key: 'requirements', placeholder: 'e.g. Diamond+, 1K+ viewers' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs font-semibold text-gray-400 mb-1.5 block">{f.label}</label>
                    <input value={campaignForm[f.key]} onChange={e => setCampaignForm({...campaignForm, [f.key]: e.target.value})}
                      placeholder={f.placeholder}
                      className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-yellow-500/50 focus:outline-none" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowCampaignModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-600 text-gray-400 text-sm font-semibold">Cancel</button>
                <button onClick={() => {
                  if (!campaignForm.title || !campaignForm.budget) { toast.error('Title and budget required'); return; }
                  setCampaigns(prev => [{...campaignForm, applicants: 0, status: 'active'}, ...prev]);
                  setShowCampaignModal(false);
                  setCampaignForm({ title: '', budget: '', game: '', requirements: '' });
                  toast.success('Campaign live! Players can now apply.', { icon: '🚀', style: { background: '#1e293b', color: '#fff', border: '1px solid #eab308' } });
                }} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-sm font-bold">
                  Launch Campaign
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-6 space-y-6">

          {/* Welcome Banner */}
          <div className="relative overflow-hidden card-gradient border border-yellow-500/20 rounded-2xl p-6">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl" />
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  Welcome, <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">{sponsorName}</span> 💎
                </h2>
                <p className="text-gray-400 text-sm">You have <span className="text-yellow-400 font-bold">3 active campaigns</span> reaching <span className="text-emerald-400 font-bold">50K+ gamers</span>.</p>
              </div>
              <div className="text-center px-5 py-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                <div className="text-2xl font-black text-yellow-400">Gold</div>
                <div className="text-xs text-gray-500">Sponsor Tier</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Active Campaigns" value="3" sub="Currently running" icon={<Megaphone className="w-5 h-5 text-yellow-400" />} colorClass="bg-yellow-500/15" />
            <StatCard label="Total Reach" value="50K+" sub="Gamers exposed" icon={<Eye className="w-5 h-5 text-blue-400" />} colorClass="bg-blue-500/15" trend="+12K this week" />
            <StatCard label="Active Deals" value="2" sub="Ongoing contracts" icon={<CheckCircle className="w-5 h-5 text-green-400" />} colorClass="bg-green-500/15" />
            <StatCard label="Budget Spent" value="₹1.7L" sub="This quarter" icon={<DollarSign className="w-5 h-5 text-pink-400" />} colorClass="bg-pink-500/15" trend="on track" />
          </div>

          {/* Campaigns + Streamers */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2">
              <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-yellow-500/20 rounded-lg"><Megaphone className="w-4 h-4 text-yellow-400" /></span>
                    <h3 className="font-bold text-white text-sm">My Campaigns</h3>
                  </div>
                  <button onClick={() => setShowCampaignModal(true)} className="text-xs text-yellow-400 hover:text-yellow-300 flex items-center gap-1">+ New</button>
                </div>
                <div className="p-4 space-y-3">
                  {campaigns.map((c, i) => <CampaignCard key={i} {...c} />)}
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-blue-500/20 rounded-lg"><Star className="w-4 h-4 text-blue-400" /></span>
                    <h3 className="font-bold text-white text-sm">Recommended Streamers / Players</h3>
                  </div>
                  <button className="text-xs text-yellow-400 hover:text-yellow-300 flex items-center gap-1">Browse All <ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
                <div className="p-5 space-y-3">
                  <StreamerCard name="ProStreamer_Raj" game="Valorant" viewers="2,400" followers="45K" rank="Immortal" region="India" gameId="ProRaj#0011" />
                  <StreamerCard name="TechGamer_Priya" game="CS2" viewers="1,800" followers="32K" rank="Global Elite" region="India" gameId="Priya#4477" />
                  <StreamerCard name="NightOwl_Dev" game="APEX" viewers="3,100" followers="67K" rank="Predator" region="India" gameId="NightD#8833" />
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default SponsorDashboard;