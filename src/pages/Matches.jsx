import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard, User, Trophy, Target, Users, Search,
  MessageSquare, BarChart2, Settings, LogOut, Bell,
  ChevronRight, Plus, Swords, TrendingUp, Filter,
  CheckCircle, XCircle, Minus, Clock, Trash2, X,
  Gamepad2, MapPin, Calendar, ChevronDown, Award,
  AlertCircle, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';

// ─── Game options ─────────────────────────────────────────────────────────────
const GAMES = ['Valorant', 'CS2', 'APEX Legends', 'Rocket League', 'Fortnite', 'Overwatch 2', 'League of Legends', 'Dota 2', 'PUBG', 'Warzone', 'Other'];
const GAME_EMOJI = { 'Valorant':'🔫','CS2':'💥','APEX Legends':'🚀','Rocket League':'🚗','Fortnite':'🏗️','Overwatch 2':'🦸','League of Legends':'⚔️','Dota 2':'🔮','PUBG':'🪖','Warzone':'☠️','Other':'🎮' };
const RANKS = ['Iron','Bronze','Silver','Gold','Platinum','Diamond','Ascendant','Immortal','Radiant','Global Elite','Predator','Grand Champion','Master','Challenger','Other'];

// ─── Log Match Modal ──────────────────────────────────────────────────────────
const LogMatchModal = ({ onClose, onSave, saving }) => {
  const [form, setForm] = useState({
    game: 'Valorant', map: '', result: 'win',
    kills: '', deaths: '', assists: '',
    score: '', duration_minutes: '',
    rank_before: '', rank_after: '', notes: '',
    played_at: new Date().toISOString().slice(0, 16),
  });

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = () => {
    if (!form.game) { toast.error('Select a game'); return; }
    if (!form.result) { toast.error('Select a result'); return; }
    onSave({
      ...form,
      kills: parseInt(form.kills) || 0,
      deaths: parseInt(form.deaths) || 0,
      assists: parseInt(form.assists) || 0,
      duration_minutes: parseInt(form.duration_minutes) || null,
      played_at: form.played_at ? new Date(form.played_at).toISOString() : new Date().toISOString(),
    });
  };

  const resultOptions = [
    { value: 'win',  label: 'Win',  icon: <CheckCircle className="w-5 h-5" />, color: 'border-green-500 bg-green-500/10 text-green-400' },
    { value: 'loss', label: 'Loss', icon: <XCircle className="w-5 h-5" />,     color: 'border-red-500 bg-red-500/10 text-red-400' },
    { value: 'draw', label: 'Draw', icon: <Minus className="w-5 h-5" />,       color: 'border-yellow-500 bg-yellow-500/10 text-yellow-400' },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-gradient border border-slate-700/50 rounded-2xl w-full max-w-xl my-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
              <Swords className="w-5 h-5 text-white" />
            </span>
            <div>
              <h3 className="font-bold text-white text-lg">Log a Match</h3>
              <p className="text-xs text-gray-500">Record your performance</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Result — big prominent buttons */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block">Result *</label>
            <div className="grid grid-cols-3 gap-3">
              {resultOptions.map(opt => (
                <button key={opt.value} type="button"
                  onClick={() => set('result', opt.value)}
                  className={`flex flex-col items-center gap-2 py-4 rounded-xl border-2 font-bold text-sm transition-all ${
                    form.result === opt.value ? opt.color + ' scale-[1.03]' : 'border-slate-700 text-gray-500 hover:border-slate-500'
                  }`}>
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Game + Map */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Game *</label>
              <div className="relative">
                <select value={form.game} onChange={e => set('game', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none pr-10">
                  {GAMES.map(g => <option key={g} value={g}>{GAME_EMOJI[g]} {g}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Map / Mode</label>
              <input value={form.map} onChange={e => set('map', e.target.value)}
                placeholder="e.g. Ascent, Dust2"
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none" />
            </div>
          </div>

          {/* KDA */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">KDA</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'kills',   label: 'Kills',   color: 'text-green-400',  border: 'focus:border-green-500/50' },
                { key: 'deaths',  label: 'Deaths',  color: 'text-red-400',    border: 'focus:border-red-500/50' },
                { key: 'assists', label: 'Assists', color: 'text-blue-400',   border: 'focus:border-blue-500/50' },
              ].map(f => (
                <div key={f.key} className="relative">
                  <input type="number" min="0" value={form[f.key]}
                    onChange={e => set(f.key, e.target.value)}
                    placeholder="0"
                    className={`w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm text-center placeholder-gray-600 focus:outline-none ${f.border}`} />
                  <span className={`absolute -top-1.5 left-1/2 -translate-x-1/2 text-xs font-bold px-2 bg-slate-900 ${f.color}`}>{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Score + Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Score</label>
              <input value={form.score} onChange={e => set('score', e.target.value)}
                placeholder="e.g. 13-7, #1"
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Duration (mins)</label>
              <input type="number" min="1" value={form.duration_minutes}
                onChange={e => set('duration_minutes', e.target.value)}
                placeholder="e.g. 35"
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none" />
            </div>
          </div>

          {/* Rank Change */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Rank Before</label>
              <div className="relative">
                <select value={form.rank_before} onChange={e => set('rank_before', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none pr-10">
                  <option value="">Select...</option>
                  {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Rank After</label>
              <div className="relative">
                <select value={form.rank_after} onChange={e => set('rank_after', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none pr-10">
                  <option value="">Select...</option>
                  {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Date + Notes */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Played At</label>
            <input type="datetime-local" value={form.played_at}
              onChange={e => set('played_at', e.target.value)}
              className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Notes (optional)</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
              placeholder="What happened? Key plays, mistakes, teammates..."
              rows={2}
              className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none resize-none" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-slate-700/50">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-600 text-gray-400 hover:text-white text-sm font-semibold transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {saving ? <><RefreshCw className="w-4 h-4 animate-spin" /> Saving...</> : <><Swords className="w-4 h-4" /> Log Match</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
const DeleteModal = ({ match, onClose, onConfirm, deleting }) => (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="card-gradient border border-red-500/20 rounded-2xl p-6 w-full max-w-sm">
      <div className="flex items-center gap-3 mb-4">
        <span className="p-2 bg-red-500/20 rounded-xl"><Trash2 className="w-5 h-5 text-red-400" /></span>
        <h3 className="font-bold text-white">Delete Match?</h3>
      </div>
      <p className="text-sm text-gray-400 mb-6">
        This will permanently delete your <span className="text-white font-semibold">{match?.game}</span> match
        {match?.map ? ` on ${match.map}` : ''}. Your stats will be recalculated. This cannot be undone.
      </p>
      <div className="flex gap-3">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-600 text-gray-400 text-sm font-semibold">Cancel</button>
        <button onClick={onConfirm} disabled={deleting}
          className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {deleting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Delete
        </button>
      </div>
    </div>
  </div>
);

// ─── Stats Bar ────────────────────────────────────────────────────────────────
const StatPill = ({ label, value, color }) => (
  <div className="text-center px-4 py-3 bg-slate-800/60 rounded-xl border border-slate-700/50">
    <div className={`text-xl font-black ${color}`}>{value}</div>
    <div className="text-xs text-gray-500 mt-0.5">{label}</div>
  </div>
);

// ─── Match Row ────────────────────────────────────────────────────────────────
const MatchRow = ({ match, onDelete }) => {
  const kd = match.deaths > 0 ? (match.kills / match.deaths).toFixed(2) : match.kills.toFixed(1);
  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    if (d === 1) return 'Yesterday';
    return `${d} days ago`;
  };

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/30 transition-colors group border-b border-slate-700/20 last:border-0">
      {/* Result bar */}
      <div className={`w-1.5 h-12 rounded-full flex-shrink-0 ${
        match.result === 'win' ? 'bg-green-500' : match.result === 'loss' ? 'bg-red-500' : 'bg-yellow-500'
      }`} />

      {/* Game emoji + info */}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl bg-slate-800/60 flex-shrink-0">
        {GAME_EMOJI[match.game] || '🎮'}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-white text-sm">{match.game}</span>
          {match.map && <span className="text-xs text-gray-500 bg-slate-800/60 px-2 py-0.5 rounded-full">{match.map}</span>}
          {match.rank_after && match.rank_before && match.rank_after !== match.rank_before && (
            <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
              {match.rank_before} → {match.rank_after}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(match.played_at)}</span>
          {match.duration_minutes && <span>{match.duration_minutes}m</span>}
          {match.notes && <span className="truncate max-w-xs italic">"{match.notes}"</span>}
        </div>
      </div>

      {/* KDA */}
      <div className="text-center flex-shrink-0">
        <div className="text-sm font-bold text-white">
          <span className="text-green-400">{match.kills}</span>
          <span className="text-gray-500">/</span>
          <span className="text-red-400">{match.deaths}</span>
          <span className="text-gray-500">/</span>
          <span className="text-blue-400">{match.assists}</span>
        </div>
        <div className="text-xs text-gray-500">KD: {kd}</div>
      </div>

      {/* Score */}
      {match.score && (
        <div className="text-center flex-shrink-0">
          <div className="text-sm font-bold text-white">{match.score}</div>
          <div className="text-xs text-gray-500">Score</div>
        </div>
      )}

      {/* Result badge */}
      <span className={`px-3 py-1.5 text-xs font-black rounded-xl flex-shrink-0 uppercase tracking-wide ${
        match.result === 'win'  ? 'bg-green-500/15 text-green-400 border border-green-500/20' :
        match.result === 'loss' ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                                  'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20'
      }`}>{match.result}</span>

      {/* Delete */}
      <button onClick={() => onDelete(match)}
        className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0">
        <Trash2 className="w-4 h-4 text-red-400" />
      </button>
    </div>
  );
};

// ─── MAIN MATCHES PAGE ────────────────────────────────────────────────────────
const Matches = () => {
  const { user, profile, logout, loading: authLoading } = useAuth();
  const [matches, setMatches]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [saving, setSaving]         = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [filterGame, setFilterGame] = useState('All');
  const [filterResult, setFilterResult] = useState('All');

  const username = profile?.username || user?.email?.split('@')[0] || 'Gamer';
  const userType = profile?.user_type || 'player';

  // ── Fetch matches from Supabase ─────────────────────────────────────────────
  const fetchMatches = useCallback(async () => {
    // Guard: don't fetch if user not loaded yet
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('user_id', user.id)
        .order('played_at', { ascending: false });

      if (error) throw error;
      setMatches(data || []);
    } catch (err) {
      toast.error('Failed to load matches');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    if (user?.id) fetchMatches();
    else setLoading(false);
  }, [user?.id, authLoading, fetchMatches]);

  // ── Save match ──────────────────────────────────────────────────────────────
  const handleSave = async (formData) => {
    if (!user?.id) { toast.error('Not logged in'); return; }
    setSaving(true);
    try {
      const { error } = await supabase.from('matches').insert({
        ...formData,
        user_id: user.id,
      });
      if (error) throw error;

      toast.success('Match logged! 🎮', {
        icon: '✅',
        style: { background: '#1e293b', color: '#fff', border: '1px solid #3b82f6' }
      });
      setShowModal(false);
      fetchMatches();
    } catch (err) {
      toast.error(err.message || 'Failed to save match');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete match ────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget || !user?.id) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('matches')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('user_id', user.id);
      if (error) throw error;

      toast.success('Match deleted');
      setDeleteTarget(null);
      fetchMatches();
    } catch (err) {
      toast.error('Failed to delete match');
    } finally {
      setDeleting(false);
    }
  };

  // ── Computed stats ──────────────────────────────────────────────────────────
  const stats = {
    total:   matches.length,
    wins:    matches.filter(m => m.result === 'win').length,
    losses:  matches.filter(m => m.result === 'loss').length,
    draws:   matches.filter(m => m.result === 'draw').length,
    winRate: matches.length > 0 ? Math.round((matches.filter(m => m.result === 'win').length / matches.length) * 100) : 0,
    totalKills:   matches.reduce((s, m) => s + (m.kills || 0), 0),
    totalDeaths:  matches.reduce((s, m) => s + (m.deaths || 0), 0),
    totalAssists: matches.reduce((s, m) => s + (m.assists || 0), 0),
    kd: (() => {
      const k = matches.reduce((s, m) => s + (m.kills || 0), 0);
      const d = matches.reduce((s, m) => s + (m.deaths || 0), 0);
      return d > 0 ? (k / d).toFixed(2) : k.toFixed(1);
    })(),
  };

  // ── Filtered matches ────────────────────────────────────────────────────────
  const filtered = matches.filter(m => {
    if (filterGame !== 'All' && m.game !== filterGame) return false;
    if (filterResult !== 'All' && m.result !== filterResult.toLowerCase()) return false;
    return true;
  });

  // ── Games played (for filter dropdown) ─────────────────────────────────────
  const gamesPlayed = ['All', ...new Set(matches.map(m => m.game))];

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">

      {showModal && <LogMatchModal onClose={() => setShowModal(false)} onSave={handleSave} saving={saving} />}
      {deleteTarget && <DeleteModal match={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} deleting={deleting} />}

      <Sidebar />

      {/* ── MAIN ── */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">My Matches</h1>
            <p className="text-xs text-gray-500">{stats.total} matches logged · {stats.winRate}% win rate</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => fetchMatches()} className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors" title="Refresh">
              <RefreshCw className="w-4 h-4 text-gray-400" />
            </button>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-bold transition-all">
              <Plus className="w-4 h-4" /> Log Match
            </button>
            <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border border-slate-900" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">

          {/* Stats Row */}
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
            <StatPill label="Total"   value={stats.total}            color="text-white" />
            <StatPill label="Wins"    value={stats.wins}             color="text-green-400" />
            <StatPill label="Losses"  value={stats.losses}           color="text-red-400" />
            <StatPill label="Draws"   value={stats.draws}            color="text-yellow-400" />
            <StatPill label="Win Rate" value={`${stats.winRate}%`}   color="text-blue-400" />
            <StatPill label="K/D"     value={stats.kd}               color="text-pink-400" />
            <StatPill label="Kills"   value={stats.totalKills}       color="text-orange-400" />
            <StatPill label="Assists" value={stats.totalAssists}     color="text-purple-400" />
          </div>

          {/* Match List */}
          <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">

            {/* Filters */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-700/50 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-xs font-semibold text-gray-400">Filter:</span>
              </div>

              {/* Game filter */}
              <div className="relative">
                <select value={filterGame} onChange={e => setFilterGame(e.target.value)}
                  className="px-3 py-1.5 bg-slate-800/60 border border-slate-600/50 rounded-lg text-white text-xs focus:border-blue-500/50 focus:outline-none appearance-none pr-7">
                  {gamesPlayed.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
              </div>

              {/* Result filter */}
              <div className="flex gap-1">
                {['All', 'Win', 'Loss', 'Draw'].map(r => (
                  <button key={r} onClick={() => setFilterResult(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      filterResult === r
                        ? r === 'Win' ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : r === 'Loss' ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : r === 'Draw' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'text-gray-500 hover:text-white border border-transparent hover:border-slate-600'
                    }`}>
                    {r}
                  </button>
                ))}
              </div>

              <span className="ml-auto text-xs text-gray-500">{filtered.length} match{filtered.length !== 1 ? 'es' : ''}</span>
            </div>

            {/* Match rows */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Loading matches...</p>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                {matches.length === 0 ? (
                  <>
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl flex items-center justify-center mb-4 border border-slate-700">
                      <Swords className="w-10 h-10 text-gray-600" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">No matches yet</h3>
                    <p className="text-gray-500 text-sm mb-6 max-w-sm">
                      Start logging your matches to track your progress, see real stats on your dashboard, and unlock achievements.
                    </p>
                    <button onClick={() => setShowModal(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all">
                      <Plus className="w-5 h-5" /> Log Your First Match
                    </button>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-10 h-10 text-gray-600 mb-3" />
                    <p className="text-gray-500 text-sm">No matches match your filters.</p>
                    <button onClick={() => { setFilterGame('All'); setFilterResult('All'); }}
                      className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div>
                {filtered.map(match => (
                  <MatchRow key={match.id} match={match} onDelete={setDeleteTarget} />
                ))}
              </div>
            )}
          </div>

          {/* Info banner */}
          {matches.length > 0 && (
            <div className="flex items-start gap-3 px-4 py-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <Award className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-300">
                Your Dashboard and Profile stats are now powered by these {matches.length} logged matches. Keep logging to unlock achievements!
              </p>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default Matches;