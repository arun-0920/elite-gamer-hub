import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard, User, Trophy, Target, Users, Search,
  MessageSquare, BarChart2, Settings, LogOut, Bell,
  ChevronRight, Plus, Filter, MapPin, Calendar, Clock,
  Users2, DollarSign, Swords, CheckCircle, XCircle,
  RefreshCw, X, ChevronDown, AlertCircle, Zap,
  Award, Shield, Globe, Building2
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';

const GAME_EMOJI = { 'Valorant':'🔫','CS2':'💥','APEX Legends':'🚀','Rocket League':'🚗','Fortnite':'🏗️','Overwatch 2':'🦸','League of Legends':'⚔️','Dota 2':'🔮','PUBG':'🪖','Warzone':'☠️','Other':'🎮' };
const GAMES = ['All','Valorant','CS2','APEX Legends','Rocket League','Fortnite','Overwatch 2','League of Legends','Dota 2','PUBG','Warzone'];
const FORMATS = ['Single Elimination','Double Elimination','Round Robin','Battle Royale Points','Swiss'];
const SKILL_LEVELS = ['All','Iron-Gold','Platinum+','Diamond+','Immortal+','Global Elite','Predator','Radiant','Open'];

// ─── NavItem ──────────────────────────────────────────────────────────────────
const NavItem = ({ icon, label, to, active=false, badge=null, onClick=null }) => {
  const base = `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group`;
  const activeClass = `bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-white`;
  const inactiveClass = `text-gray-400 hover:text-white hover:bg-slate-800/60 border border-transparent`;
  const content = (<>
    <span className={`p-1.5 rounded-lg ${active ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-slate-700/60 group-hover:bg-slate-700'} transition-all`}>{icon}</span>
    <span className="flex-1">{label}</span>
    {badge && <span className="px-2 py-0.5 text-xs font-bold bg-pink-500 text-white rounded-full">{badge}</span>}
    {active && <ChevronRight className="w-3.5 h-3.5 text-blue-400" />}
  </>);
  if (onClick) return <button onClick={onClick} className={`w-full ${base} ${active ? activeClass : inactiveClass}`}>{content}</button>;
  return <Link to={to} className={`${base} ${active ? activeClass : inactiveClass}`}>{content}</Link>;
};

// ─── Coming soon toast helper ─────────────────────────────────────────────────
const soon = (label) => toast(label, { icon:'🚧', style:{ background:'#1e293b', color:'#fff' }});

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    open:      { label:'🟢 Open',      cls:'bg-green-500/15 text-green-400 border-green-500/30' },
    ongoing:   { label:'🔴 Live',      cls:'bg-red-500/15 text-red-400 border-red-500/30 animate-pulse' },
    completed: { label:'⚫ Ended',     cls:'bg-gray-500/15 text-gray-400 border-gray-500/30' },
    cancelled: { label:'❌ Cancelled', cls:'bg-red-900/20 text-red-500 border-red-900/30' },
  };
  const s = map[status] || map.open;
  return <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${s.cls}`}>{s.label}</span>;
};

// ─── Tournament Detail Modal ──────────────────────────────────────────────────
const TournamentModal = ({ tournament, onClose, isRegistered, onRegister, onUnregister, registering, regCount }) => {
  const daysLeft = tournament.registration_deadline
    ? Math.max(0, Math.ceil((new Date(tournament.registration_deadline) - Date.now()) / 86400000))
    : null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-gradient border border-slate-700/50 rounded-2xl w-full max-w-2xl my-4">
        {/* Banner */}
        <div className={`h-28 bg-gradient-to-r ${tournament.banner_color || 'from-blue-600 to-purple-600'} rounded-t-2xl relative flex items-end p-5`}>
          <div className="absolute inset-0 opacity-20 rounded-t-2xl"
            style={{backgroundImage:'repeating-linear-gradient(45deg,transparent,transparent 20px,rgba(255,255,255,0.05) 20px,rgba(255,255,255,0.05) 40px)'}} />
          <div className="relative z-10 flex items-end justify-between w-full">
            <div>
              <div className="text-3xl mb-1">{GAME_EMOJI[tournament.game] || '🎮'}</div>
              <h2 className="text-xl font-black text-white">{tournament.title}</h2>
            </div>
            <button onClick={onClose} className="p-2 bg-black/30 hover:bg-black/50 rounded-xl transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Status + game row */}
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={tournament.status} />
            <span className="text-sm text-blue-400 font-semibold">{tournament.game}</span>
            <span className="text-sm text-gray-500">{tournament.format}</span>
            {daysLeft !== null && tournament.status === 'open' && (
              <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full font-semibold">
                ⏰ {daysLeft === 0 ? 'Closes today!' : `${daysLeft} days to register`}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-400 text-sm leading-relaxed">{tournament.description}</p>

          {/* Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { icon:<DollarSign className="w-4 h-4 text-yellow-400"/>, label:'Prize Pool', value: tournament.prize_pool || 'No prize' },
              { icon:<Users2 className="w-4 h-4 text-blue-400"/>, label:'Team Size', value: `${tournament.team_size}v${tournament.team_size}` },
              { icon:<Shield className="w-4 h-4 text-purple-400"/>, label:'Skill Level', value: tournament.skill_level || 'All' },
              { icon:<Globe className="w-4 h-4 text-green-400"/>, label:'Region', value: tournament.region || 'Global' },
              { icon:<Users className="w-4 h-4 text-pink-400"/>, label:'Teams', value: `${regCount} / ${tournament.max_teams}` },
              { icon:<Award className="w-4 h-4 text-orange-400"/>, label:'Entry Fee', value: tournament.entry_fee || 'Free' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl">
                {item.icon}
                <div>
                  <div className="text-xs text-gray-500">{item.label}</div>
                  <div className="text-sm font-bold text-white">{item.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            {tournament.registration_deadline && (
              <div className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl">
                <Clock className="w-4 h-4 text-red-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">Registration Deadline</div>
                  <div className="text-sm font-bold text-white">{new Date(tournament.registration_deadline).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</div>
                </div>
              </div>
            )}
            {tournament.start_date && (
              <div className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl">
                <Calendar className="w-4 h-4 text-green-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">Tournament Start</div>
                  <div className="text-sm font-bold text-white">{new Date(tournament.start_date).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</div>
                </div>
              </div>
            )}
          </div>

          {/* Rules */}
          {tournament.rules && (
            <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Rules</h4>
              <p className="text-sm text-gray-400">{tournament.rules}</p>
            </div>
          )}

          {/* Register / Unregister */}
          <div className="pt-2">
            {tournament.status === 'open' ? (
              isRegistered ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-green-400">You're registered!</div>
                      <div className="text-xs text-gray-500">You'll receive updates as the tournament progresses.</div>
                    </div>
                  </div>
                  <button onClick={onUnregister} disabled={registering}
                    className="w-full py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {registering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                    Cancel Registration
                  </button>
                </div>
              ) : (
                <button onClick={onRegister} disabled={registering || regCount >= tournament.max_teams}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                  {registering
                    ? <><RefreshCw className="w-4 h-4 animate-spin" /> Registering...</>
                    : regCount >= tournament.max_teams
                    ? '⛔ Tournament Full'
                    : <><Trophy className="w-4 h-4" /> Register Now {tournament.entry_fee && tournament.entry_fee !== 'Free' ? `(${tournament.entry_fee})` : '(Free)'}</>
                  }
                </button>
              )
            ) : (
              <div className="p-4 bg-slate-800/40 rounded-xl text-center text-sm text-gray-500">
                {tournament.status === 'ongoing' ? '🔴 Tournament is currently live' : '⚫ Registration closed'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Create Tournament Modal (Org only) ───────────────────────────────────────
const CreateTournamentModal = ({ onClose, onCreate, creating }) => {
  const [form, setForm] = useState({
    title:'', game:'Valorant', description:'', format:'Single Elimination',
    max_teams:16, team_size:5, prize_pool:'', entry_fee:'Free',
    region:'India', skill_level:'All', start_date:'', registration_deadline:'',
    rules:'', banner_color:'from-blue-600 to-purple-600',
  });
  const set = (k, v) => setForm(p => ({...p, [k]: v}));

  const colors = [
    'from-blue-600 to-purple-600','from-red-600 to-orange-600',
    'from-green-600 to-teal-600','from-purple-600 to-pink-600',
    'from-yellow-600 to-orange-600','from-cyan-600 to-blue-600',
  ];

  const handleSubmit = () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (!form.game) { toast.error('Select a game'); return; }
    if (!form.start_date) { toast.error('Set a start date'); return; }
    onCreate({
      ...form,
      max_teams: parseInt(form.max_teams) || 16,
      team_size: parseInt(form.team_size) || 5,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-gradient border border-slate-700/50 rounded-2xl w-full max-w-xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl">
              <Trophy className="w-5 h-5 text-white" />
            </span>
            <div>
              <h3 className="font-bold text-white">Create Tournament</h3>
              <p className="text-xs text-gray-500">Fill in the details below</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-xl"><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Banner color picker */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Banner Color</label>
            <div className="flex gap-2">
              {colors.map(c => (
                <button key={c} type="button" onClick={() => set('banner_color', c)}
                  className={`w-8 h-8 rounded-lg bg-gradient-to-r ${c} border-2 transition-all ${form.banner_color === c ? 'border-white scale-110' : 'border-transparent'}`} />
              ))}
            </div>
          </div>

          {[
            { key:'title', label:'Tournament Title *', placeholder:'e.g. Valorant Champions Cup', type:'text' },
            { key:'description', label:'Description', placeholder:'Describe your tournament...', type:'textarea' },
            { key:'prize_pool', label:'Prize Pool', placeholder:'e.g. ₹50,000 or No prize', type:'text' },
            { key:'entry_fee', label:'Entry Fee', placeholder:'e.g. Free or ₹500/team', type:'text' },
            { key:'region', label:'Region', placeholder:'e.g. India, Asia, Global', type:'text' },
            { key:'rules', label:'Rules (optional)', placeholder:'Tournament rules and regulations...', type:'textarea' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">{f.label}</label>
              {f.type === 'textarea'
                ? <textarea value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} rows={2}
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-emerald-500/50 focus:outline-none resize-none" />
                : <input type="text" value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder}
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-emerald-500/50 focus:outline-none" />
              }
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Game *</label>
              <select value={form.game} onChange={e => set('game', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none">
                {GAMES.filter(g => g !== 'All').map(g => <option key={g} value={g}>{GAME_EMOJI[g]} {g}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Format</label>
              <select value={form.format} onChange={e => set('format', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none">
                {FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Max Teams</label>
              <input type="number" min="2" max="128" value={form.max_teams} onChange={e => set('max_teams', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none text-center" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Team Size</label>
              <input type="number" min="1" max="10" value={form.team_size} onChange={e => set('team_size', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none text-center" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Skill Level</label>
              <select value={form.skill_level} onChange={e => set('skill_level', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none">
                {SKILL_LEVELS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Registration Deadline</label>
              <input type="datetime-local" value={form.registration_deadline} onChange={e => set('registration_deadline', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Start Date *</label>
              <input type="datetime-local" value={form.start_date} onChange={e => set('start_date', e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-emerald-500/50 focus:outline-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-6 py-4 border-t border-slate-700/50">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-600 text-gray-400 text-sm font-semibold">Cancel</button>
          <button onClick={handleSubmit} disabled={creating}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {creating ? <><RefreshCw className="w-4 h-4 animate-spin" />Creating...</> : <><Trophy className="w-4 h-4" />Create Tournament</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Tournament Card ──────────────────────────────────────────────────────────
const TournamentCard = ({ tournament, isRegistered, regCount, onClick }) => {
  const daysLeft = tournament.registration_deadline
    ? Math.max(0, Math.ceil((new Date(tournament.registration_deadline) - Date.now()) / 86400000))
    : null;
  const spotsLeft = tournament.max_teams - regCount;

  return (
    <div onClick={onClick}
      className="card-gradient border border-slate-700/50 hover:border-blue-500/30 rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl group">
      {/* Banner */}
      <div className={`h-24 bg-gradient-to-r ${tournament.banner_color || 'from-blue-600 to-purple-600'} relative flex items-end p-4`}>
        <div className="absolute inset-0 opacity-20"
          style={{backgroundImage:'repeating-linear-gradient(45deg,transparent,transparent 15px,rgba(255,255,255,0.05) 15px,rgba(255,255,255,0.05) 30px)'}} />
        <div className="relative z-10 flex items-end justify-between w-full">
          <span className="text-3xl">{GAME_EMOJI[tournament.game] || '🎮'}</span>
          <StatusBadge status={tournament.status} />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-white text-sm leading-tight group-hover:text-blue-300 transition-colors">{tournament.title}</h3>
          {isRegistered && (
            <span className="flex-shrink-0 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-3.5 h-3.5 text-white" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 flex-wrap">
          <span className="text-blue-400 font-semibold">{tournament.game}</span>
          <span>·</span>
          <span>{tournament.format}</span>
          {tournament.skill_level && tournament.skill_level !== 'All' && (
            <><span>·</span><span className="text-purple-400">{tournament.skill_level}</span></>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <DollarSign className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
            <span className="font-semibold text-yellow-400">{tournament.prize_pool || 'No prize'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <span>{regCount}/{tournament.max_teams} teams</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <MapPin className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
            <span>{tournament.region || 'Global'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Award className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
            <span>{tournament.entry_fee || 'Free'}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-700/40">
          {tournament.status === 'open' && daysLeft !== null ? (
            <span className={`text-xs font-semibold ${daysLeft <= 1 ? 'text-red-400' : 'text-yellow-400'}`}>
              ⏰ {daysLeft === 0 ? 'Closes today' : `${daysLeft}d left`}
            </span>
          ) : tournament.status === 'ongoing' ? (
            <span className="text-xs font-semibold text-red-400 animate-pulse">🔴 Live now</span>
          ) : (
            <span className="text-xs text-gray-600">Ended</span>
          )}
          <span className={`text-xs font-semibold ${spotsLeft <= 3 ? 'text-red-400' : 'text-gray-500'}`}>
            {spotsLeft <= 0 ? 'Full' : `${spotsLeft} spots left`}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── TOURNAMENTS PAGE ─────────────────────────────────────────────────────────
const Tournaments = () => {
  const { user, profile, logout, loading: authLoading } = useAuth();
  const [tournaments, setTournaments]       = useState([]);
  const [registrations, setRegistrations]   = useState([]);  // user's own registrations
  const [regCounts, setRegCounts]           = useState({});   // count per tournament
  const [loading, setLoading]               = useState(true);
  const [selected, setSelected]             = useState(null); // open modal
  const [registering, setRegistering]       = useState(false);
  const [showCreate, setShowCreate]         = useState(false);
  const [creating, setCreating]             = useState(false);

  // Filters
  const [filterGame, setFilterGame]         = useState('All');
  const [filterStatus, setFilterStatus]     = useState('All');
  const [searchQuery, setSearchQuery]       = useState('');

  const username = profile?.username || user?.email?.split('@')[0] || 'Gamer';
  const userType = profile?.user_type || 'player';
  const isOrg    = userType === 'organization';

  // ── Fetch all tournaments ────────────────────────────────────────────────────
  const fetchTournaments = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);
    try {
      // Get tournaments
      const { data: tData, error: tErr } = await supabase
        .from('tournaments')
        .select('*')
        .order('created_at', { ascending: false });
      if (tErr) throw tErr;

      // Get registration counts
      const { data: rData, error: rErr } = await supabase
        .from('tournament_registrations')
        .select('tournament_id');
      if (rErr) throw rErr;

      // Get user's own registrations
      const { data: myRegs, error: myErr } = await supabase
        .from('tournament_registrations')
        .select('tournament_id')
        .eq('user_id', user.id);
      if (myErr) throw myErr;

      // Build count map
      const counts = {};
      (rData || []).forEach(r => {
        counts[r.tournament_id] = (counts[r.tournament_id] || 0) + 1;
      });

      setTournaments(tData || []);
      setRegCounts(counts);
      setRegistrations((myRegs || []).map(r => r.tournament_id));
    } catch (err) {
      toast.error('Failed to load tournaments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    if (user?.id) fetchTournaments();
    else setLoading(false);
  }, [user?.id, authLoading, fetchTournaments]);

  // ── Register ─────────────────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!user?.id || !selected) return;
    setRegistering(true);
    try {
      const { error } = await supabase.from('tournament_registrations').insert({
        tournament_id: selected.id,
        user_id: user.id,
        team_name: username,
      });
      if (error) throw error;

      toast.success(`Registered for ${selected.title}! 🏆`, {
        style: { background: '#1e293b', color: '#fff', border: '1px solid #3b82f6' }
      });
      setRegistrations(prev => [...prev, selected.id]);
      setRegCounts(prev => ({ ...prev, [selected.id]: (prev[selected.id] || 0) + 1 }));
    } catch (err) {
      if (err.code === '23505') toast.error('Already registered!');
      else toast.error(err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  // ── Unregister ────────────────────────────────────────────────────────────────
  const handleUnregister = async () => {
    if (!user?.id || !selected) return;
    setRegistering(true);
    try {
      const { error } = await supabase
        .from('tournament_registrations')
        .delete()
        .eq('tournament_id', selected.id)
        .eq('user_id', user.id);
      if (error) throw error;

      toast.success('Registration cancelled');
      setRegistrations(prev => prev.filter(id => id !== selected.id));
      setRegCounts(prev => ({ ...prev, [selected.id]: Math.max(0, (prev[selected.id] || 1) - 1) }));
    } catch (err) {
      toast.error('Failed to cancel registration');
    } finally {
      setRegistering(false);
    }
  };

  // ── Create tournament (org only) ─────────────────────────────────────────────
  const handleCreate = async (formData) => {
    if (!user?.id) return;
    setCreating(true);
    try {
      const { error } = await supabase.from('tournaments').insert({
        ...formData,
        created_by: user.id,
        start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
        registration_deadline: formData.registration_deadline ? new Date(formData.registration_deadline).toISOString() : null,
      });
      if (error) throw error;

      toast.success('Tournament created! 🏆', {
        style: { background: '#1e293b', color: '#fff', border: '1px solid #10b981' }
      });
      setShowCreate(false);
      fetchTournaments();
    } catch (err) {
      toast.error(err.message || 'Failed to create tournament');
    } finally {
      setCreating(false);
    }
  };

  // ── Filtered tournaments ──────────────────────────────────────────────────────
  const filtered = tournaments.filter(t => {
    if (filterGame !== 'All' && t.game !== filterGame) return false;
    if (filterStatus !== 'All' && t.status !== filterStatus) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !t.game.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const myTournaments = tournaments.filter(t => registrations.includes(t.id));

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">
      {selected && (
        <TournamentModal
          tournament={selected}
          isRegistered={registrations.includes(selected.id)}
          regCount={regCounts[selected.id] || 0}
          onClose={() => setSelected(null)}
          onRegister={handleRegister}
          onUnregister={handleUnregister}
          registering={registering}
        />
      )}
      {showCreate && (
        <CreateTournamentModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
          creating={creating}
        />
      )}

      <Sidebar />

      {/* ── MAIN ── */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">Tournaments</h1>
            <p className="text-xs text-gray-500">{filtered.length} tournaments · {myTournaments.length} registered</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {isOrg && (
              <button onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold transition-all">
                <Plus className="w-4 h-4"/> Create Tournament
              </button>
            )}
            <button onClick={fetchTournaments} className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors">
              <RefreshCw className="w-4 h-4 text-gray-400"/>
            </button>
            <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Bell className="w-4 h-4 text-gray-400"/>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border border-slate-900"/>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">

          {/* My registrations strip */}
          {myTournaments.length > 0 && (
            <div className="card-gradient border border-green-500/20 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-4 h-4 text-green-400"/>
                <h3 className="text-sm font-bold text-white">Your Registrations</h3>
                <span className="px-2 py-0.5 text-xs font-bold bg-green-500/20 text-green-400 rounded-full">{myTournaments.length}</span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {myTournaments.map(t => (
                  <button key={t.id} onClick={() => setSelected(t)}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${t.banner_color || 'from-blue-600 to-purple-600'} rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity`}>
                    <span>{GAME_EMOJI[t.game] || '🎮'}</span>
                    <span className="max-w-32 truncate">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search tournaments..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-800/60 border border-slate-700/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none"/>
            </div>
            <select value={filterGame} onChange={e => setFilterGame(e.target.value)}
              className="px-4 py-2.5 bg-slate-800/60 border border-slate-700/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none">
              {GAMES.map(g => <option key={g} value={g}>{g === 'All' ? '🎮 All Games' : `${GAME_EMOJI[g]} ${g}`}</option>)}
            </select>
            <div className="flex gap-1">
              {['All','open','ongoing','completed'].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                    filterStatus === s ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-gray-500 hover:text-white border border-transparent hover:border-slate-600'
                  }`}>{s === 'open' ? '🟢 Open' : s === 'ongoing' ? '🔴 Live' : s === 'completed' ? '⚫ Ended' : 'All'}</button>
              ))}
            </div>
          </div>

          {/* Tournament Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-blue-400 animate-spin"/>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Trophy className="w-16 h-16 text-gray-700 mb-4"/>
              <h3 className="text-lg font-bold text-gray-400 mb-2">No tournaments found</h3>
              <p className="text-sm text-gray-600">
                {searchQuery || filterGame !== 'All' || filterStatus !== 'All'
                  ? 'Try adjusting your filters'
                  : isOrg ? 'Create the first tournament!' : 'Check back soon!'}
              </p>
              {(searchQuery || filterGame !== 'All' || filterStatus !== 'All') && (
                <button onClick={() => { setSearchQuery(''); setFilterGame('All'); setFilterStatus('All'); }}
                  className="mt-4 text-sm text-blue-400 hover:text-blue-300">Clear filters</button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(t => (
                <TournamentCard
                  key={t.id}
                  tournament={t}
                  isRegistered={registrations.includes(t.id)}
                  regCount={regCounts[t.id] || 0}
                  onClick={() => setSelected(t)}
                />
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default Tournaments;