import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../services/authService';
import {
  LayoutDashboard, User, Trophy, Target, Users, Search,
  MessageSquare, BarChart2, Settings, LogOut, Bell,
  ChevronRight, Edit3, MapPin, Calendar, ExternalLink,
  Twitter, Youtube, Twitch, Globe, Star, Swords,
  TrendingUp, Zap, CheckCircle, Plus, Camera, Share2,
  X, Save, Video, Upload, Play, Trash2, Link as LinkIcon,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import { supabase } from '../lib/supabase';

// ─── Modal Wrapper ────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children, onConfirm, confirmText = 'Save', confirmColor = 'from-blue-600 to-purple-600' }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="card-gradient border border-slate-700/50 rounded-2xl p-6 w-full max-w-md">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors"><X className="w-4 h-4 text-gray-400" /></button>
      </div>
      {children}
      <div className="flex gap-3 mt-6">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-600 text-gray-400 hover:text-white text-sm font-semibold transition-colors">Cancel</button>
        <button onClick={onConfirm} className={`flex-1 py-2.5 rounded-xl bg-gradient-to-r ${confirmColor} text-white text-sm font-semibold transition-all flex items-center justify-center gap-2`}>{confirmText}</button>
      </div>
    </div>
  </div>
);

// ─── Field ────────────────────────────────────────────────────────────────────
const Field = ({ label, children }) => (
  <div>
    <label className="text-xs font-semibold text-gray-400 mb-1.5 block">{label}</label>
    {children}
  </div>
);

const Input = (props) => (
  <input {...props} className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none" />
);

const Select = ({ options, ...props }) => (
  <select {...props} className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none">
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);

// ─── Add Game Modal ───────────────────────────────────────────────────────────
const AddGameModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ name: '', rank: '', winRate: '', hours: '' });
  const gameOptions = ['Valorant','CS2','APEX Legends','Rocket League','Fortnite','Overwatch 2','League of Legends','Dota 2','PUBG','Warzone'];
  const gameEmojis = { 'Valorant':'🔫','CS2':'💥','APEX Legends':'🚀','Rocket League':'🚗','Fortnite':'🏗️','Overwatch 2':'🦸','League of Legends':'⚔️','Dota 2':'🔮','PUBG':'🪖','Warzone':'☠️' };
  const gameColors = { 'Valorant':'bg-red-500/15','CS2':'bg-orange-500/15','APEX Legends':'bg-blue-500/15','Rocket League':'bg-purple-500/15' };

  const handleConfirm = () => {
    if (!form.name || !form.rank) { toast.error('Game and rank are required'); return; }
    onAdd({ ...form, emoji: gameEmojis[form.name] || '🎮', color: gameColors[form.name] || 'bg-slate-500/15' });
    onClose();
    toast.success(`${form.name} added!`);
  };

  return (
    <Modal title="Add Game" onClose={onClose} onConfirm={handleConfirm} confirmText="Add Game">
      <div className="space-y-4">
        <Field label="Game">
          <select value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none">
            <option value="">Select a game...</option>
            {gameOptions.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
        <Field label="Your Rank"><Input value={form.rank} onChange={e => setForm({...form, rank: e.target.value})} placeholder="e.g. Diamond III, Global Elite" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Win Rate %"><Input value={form.winRate} onChange={e => setForm({...form, winRate: e.target.value})} placeholder="e.g. 63" type="number" min="0" max="100" /></Field>
          <Field label="Hours Played"><Input value={form.hours} onChange={e => setForm({...form, hours: e.target.value})} placeholder="e.g. 1240" type="number" /></Field>
        </div>
      </div>
    </Modal>
  );
};

// ─── Add Social Modal ─────────────────────────────────────────────────────────
const AddSocialModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ platform: 'Twitch', handle: '' });
  const platforms = ['Twitch','YouTube','Twitter / X','Instagram','TikTok','Discord','Website'];

  const handleConfirm = () => {
    if (!form.handle.trim()) { toast.error('Enter your handle or URL'); return; }
    onAdd(form);
    onClose();
    toast.success(`${form.platform} added!`);
  };

  return (
    <Modal title="Add Social Link" onClose={onClose} onConfirm={handleConfirm} confirmText="Add Link">
      <div className="space-y-4">
        <Field label="Platform"><Select value={form.platform} onChange={e => setForm({...form, platform: e.target.value})} options={platforms} /></Field>
        <Field label="Handle / URL"><Input value={form.handle} onChange={e => setForm({...form, handle: e.target.value})} placeholder="e.g. twitch.tv/yourusername" /></Field>
      </div>
    </Modal>
  );
};

// ─── Add Video Modal ──────────────────────────────────────────────────────────
const AddVideoModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ title: '', url: '', game: '', desc: '' });
  const games = ['Valorant','CS2','APEX Legends','Rocket League','Fortnite','Other'];

  const handleConfirm = () => {
    if (!form.title.trim() || !form.url.trim()) { toast.error('Title and URL are required'); return; }
    onAdd(form);
    onClose();
    toast.success('Video posted! 🎬');
  };

  return (
    <Modal title="Post Highlight Video" onClose={onClose} onConfirm={handleConfirm} confirmText={<><Upload className="w-4 h-4" /> Post Video</>} confirmColor="from-blue-600 to-purple-600">
      <div className="space-y-4">
        <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-300">Paste a YouTube, Twitch clip, or Medal.tv URL. Scouts and teams will be able to view your highlights.</p>
        </div>
        <Field label="Video Title"><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. 1v5 Clutch on Ascent" /></Field>
        <Field label="Video URL"><Input value={form.url} onChange={e => setForm({...form, url: e.target.value})} placeholder="https://youtube.com/watch?v=..." /></Field>
        <Field label="Game">
          <Select value={form.game} onChange={e => setForm({...form, game: e.target.value})} options={['Select game...', ...games]} />
        </Field>
        <Field label="Description (optional)">
          <textarea value={form.desc} onChange={e => setForm({...form, desc: e.target.value})}
            placeholder="Tell scouts what makes this clip special..."
            rows={3} className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none resize-none" />
        </Field>
      </div>
    </Modal>
  );
};

// ─── Cancel Edit Confirmation Modal ──────────────────────────────────────────
const CancelConfirmModal = ({ onClose, onConfirm }) => (
  <Modal title="Discard Changes?" onClose={onClose} onConfirm={onConfirm} confirmText="Discard Changes" confirmColor="from-red-600 to-red-700">
    <p className="text-sm text-gray-400">You have unsaved changes. Are you sure you want to discard them? This cannot be undone.</p>
  </Modal>
);

// ─── Skill Bar ────────────────────────────────────────────────────────────────
const SkillBar = ({ label, score, color }) => (
  <div>
    <div className="flex justify-between mb-1.5">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-xs font-bold text-white">{score}/100</span>
    </div>
    <div className="h-2 bg-slate-700/60 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
    </div>
  </div>
);

// ─── Achievement Badge ────────────────────────────────────────────────────────
const AchievementBadge = ({ emoji, title, desc, rare = false }) => (
  <div className={`p-4 rounded-xl border transition-all hover:scale-[1.03] cursor-default ${rare ? 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30' : 'bg-slate-800/40 border-slate-700/40'}`}>
    <div className="text-3xl mb-2">{emoji}</div>
    <div className={`text-xs font-bold mb-0.5 ${rare ? 'text-yellow-400' : 'text-white'}`}>{title}</div>
    <div className="text-xs text-gray-500">{desc}</div>
    {rare && <div className="mt-2 text-xs text-yellow-500 font-semibold">✦ Rare</div>}
  </div>
);

const INITIAL_LOOKING_FOR = ['Competitive Team', 'Scrimmages', 'Tournaments', 'Coaching'];

// ─── Game helpers (module level — stable references) ─────────────────────────
const GAME_EMOJIS = { 'Valorant':'🔫','CS2':'💥','APEX Legends':'🚀','Rocket League':'🚗','Fortnite':'🏗️','Overwatch 2':'🦸','League of Legends':'⚔️','Dota 2':'🔮','PUBG':'🪖','Warzone':'☠️' };
const GAME_COLORS = { 'Valorant':'bg-red-500/15','CS2':'bg-orange-500/15','APEX Legends':'bg-blue-500/15','Rocket League':'bg-purple-500/15','Fortnite':'bg-yellow-500/15','Overwatch 2':'bg-orange-500/15','PUBG':'bg-green-500/15','Warzone':'bg-gray-500/15' };

// Safely extract game name whether stored as string or object
const getGameName = (g) => typeof g === 'object' && g !== null ? (g.name || '') : (g || '');

// ─── MAIN PROFILE PAGE ────────────────────────────────────────────────────────
const Profile = () => {
  const { user, profile, logout, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Modals
  const [showAddGame, setShowAddGame] = useState(false);
  const [showAddSocial, setShowAddSocial] = useState(false);
  const [showAddVideo, setShowAddVideo] = useState(false);

  // Live editable data — loaded from Supabase
  const [bio, setBio]           = useState('');
  const [location, setLocation] = useState('');
  const [rank, setRank]         = useState('');
  const [lookingFor, setLookingFor] = useState(INITIAL_LOOKING_FOR);
  const [newTag, setNewTag]     = useState('');
  const [games, setGames]       = useState([]);
  const [socials, setSocials]   = useState([]);
  const [videos, setVideos]     = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [matchStats, setMatchStats] = useState({ total: 0, winRate: '0', kd: '0', totalKills: 0 });

  // Snapshot for cancel
  const [snapshot, setSnapshot] = useState(null);



  // ── Load from Supabase ────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading || !user?.id) return;
    const load = async () => {
      setDataLoading(true);
      try {
        // Load profile
        const { data: p, error: pErr } = await supabase
          .from('profiles')
          .select('bio, rank, region, games')
          .eq('id', user.id)
          .single();

        if (pErr) { console.error('Profile load error:', pErr.message); }
        if (p) {
          setBio(p.bio || '');
          setLocation(p.region || '');
          setRank(p.rank || '');
          // games is text[] — comes as JS array from Supabase JS client
          if (Array.isArray(p.games) && p.games.length > 0) {
            // games stored as jsonb — each item is either a full object or a plain string (old format)
            setGames(p.games.map(g => {
              if (typeof g === 'string') {
                // old text[] format — migrate to object
                return {
                  name:    g,
                  rank:    p.rank || '',
                  winRate: '',
                  hours:   '',
                  emoji:   GAME_EMOJIS[g] || '🎮',
                  color:   GAME_COLORS[g]  || 'bg-slate-500/15',
                };
              }
              // new jsonb format — full object with all fields
              return {
                name:    g.name    || '',
                rank:    g.rank    || '',
                winRate: g.winRate || '',
                hours:   g.hours   || '',
                emoji:   GAME_EMOJIS[g.name] || '🎮',
                color:   GAME_COLORS[g.name]  || 'bg-slate-500/15',
              };
            }));
          } else {
            setGames([]);
          }
        }

        // Load match stats
        const { data: matches } = await supabase
          .from('matches')
          .select('result, kills, deaths')
          .eq('user_id', user.id);

        if (matches && matches.length > 0) {
          const wins   = matches.filter(m => m.result === 'win').length;
          const kills  = matches.reduce((s, m) => s + (m.kills  || 0), 0);
          const deaths = matches.reduce((s, m) => s + (m.deaths || 0), 0);
          setMatchStats({
            total:      matches.length,
            winRate:    ((wins / matches.length) * 100).toFixed(1),
            kd:         deaths > 0 ? (kills / deaths).toFixed(2) : kills.toFixed(1),
            totalKills: kills,
          });
        }
      } finally {
        setDataLoading(false);
      }
    };
    load();
  }, [authLoading, user?.id]);

  const username = profile?.username || user?.email?.split('@')[0] || 'Gamer';
  const userType = profile?.user_type || 'player';

  const handleSignOut = () => { logout(); };

  // Start editing — save snapshot
  const handleStartEdit = () => {
    setSnapshot({ bio, location, rank, lookingFor: [...lookingFor], games: [...games], socials: [...socials], videos: [...videos] });
    setIsEditing(true);
  };

  // Save to Supabase
  const handleSave = async () => {
    if (!user?.id) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          bio,
          rank,
          region:     location,
          // Save full game objects as jsonb so winRate and hours persist
          games: games.map(g => ({
            name:    g.name,
            rank:    g.rank    || '',
            winRate: g.winRate || '',
            hours:   g.hours   || '',
          })),
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) {
        toast.error(`Save failed: ${error.message}`);
        return;
      }
      setIsEditing(false);
      setSnapshot(null);
      toast.success('Profile saved!', {
        icon: '✅',
        style: { background: '#1e293b', color: '#fff', border: '1px solid #3b82f6' }
      });
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    }
  };

  // Cancel — ask for confirmation, then restore snapshot
  const handleCancelClick = () => setShowCancelConfirm(true);

  const handleConfirmCancel = useCallback(() => {
    if (snapshot) {
      setBio(snapshot.bio);
      setLocation(snapshot.location);
      setRank(snapshot.rank || '');
      setLookingFor(snapshot.lookingFor);
      setGames(snapshot.games);
      setSocials(snapshot.socials);
      setVideos(snapshot.videos);
    }
    setIsEditing(false);
    setShowCancelConfirm(false);
    setSnapshot(null);
    toast('Changes discarded', { icon: '↩️', style: { background: '#1e293b', color: '#fff', border: '1px solid #475569' } });
  }, [snapshot]);

  const handleCopyProfile = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Profile link copied!', { icon: '🔗', style: { background: '#1e293b', color: '#fff', border: '1px solid #3b82f6' } });
  };

  const platformIcon = (p) => {
    if (p === 'Twitch') return <Twitch className="w-4 h-4" />;
    if (p === 'YouTube') return <Youtube className="w-4 h-4" />;
    if (p === 'Twitter / X') return <Twitter className="w-4 h-4" />;
    return <Globe className="w-4 h-4" />;
  };
  const platformColor = (p) => {
    if (p === 'Twitch') return 'text-purple-400';
    if (p === 'YouTube') return 'text-red-400';
    if (p === 'Twitter / X') return 'text-blue-400';
    return 'text-gray-400';
  };

  const tabs = ['overview', 'videos', 'matches', 'achievements', 'stats'];

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">

      {/* Modals */}
      {showAddGame    && <AddGameModal   onClose={() => setShowAddGame(false)}   onAdd={g => setGames(prev => [...prev, g])} />}
      {showAddSocial  && <AddSocialModal onClose={() => setShowAddSocial(false)} onAdd={s => setSocials(prev => [...prev, s])} />}
      {showAddVideo   && <AddVideoModal  onClose={() => setShowAddVideo(false)}  onAdd={v => setVideos(prev => [v, ...prev])} />}
      {showCancelConfirm && <CancelConfirmModal onClose={() => setShowCancelConfirm(false)} onConfirm={handleConfirmCancel} />}

      <Sidebar />

      {/* ── MAIN ── */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">My Profile</h1>
            <p className="text-xs text-gray-500">
              {isEditing ? <span className="text-yellow-400 font-semibold">✏️ Editing — unsaved changes</span> : 'Manage your public profile'}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!isEditing && (
              <button onClick={handleCopyProfile} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 text-sm text-gray-400 hover:text-white transition-all">
                <Share2 className="w-4 h-4" /> Share
              </button>
            )}
            {isEditing ? (
              <>
                {/* CANCEL button — clearly visible */}
                <button onClick={handleCancelClick}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-700/60 hover:bg-slate-700 border border-slate-600/50 text-white text-sm font-semibold transition-all">
                  <X className="w-4 h-4" /> Cancel
                </button>
                {/* SAVE button */}
                <button onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold transition-all">
                  <Save className="w-4 h-4" /> Save Profile
                </button>
              </>
            ) : (
              <button onClick={handleStartEdit}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-semibold transition-all">
                <Edit3 className="w-4 h-4" /> Edit Profile
              </button>
            )}
            <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border border-slate-900" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">

          {/* Edit mode banner */}
          {isEditing && (
            <div className="flex items-center gap-3 px-4 py-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
              <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
              <p className="text-sm text-yellow-300">You are in edit mode. Make your changes below, then click <strong>Save Profile</strong>. Click <strong>Cancel</strong> to discard all changes.</p>
            </div>
          )}

          {/* ── PROFILE HERO ── */}
          <div className="card-gradient neon-border rounded-2xl overflow-hidden">
            {/* Banner */}
            <div className="h-32 bg-gradient-to-r from-blue-900/80 via-purple-900/80 to-pink-900/80 relative">
              <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 20px,rgba(99,102,241,0.15) 20px,rgba(99,102,241,0.15) 40px)' }} />
              {isEditing && (
                <button className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/40 hover:bg-black/60 rounded-lg text-xs text-white transition-colors">
                  <Camera className="w-3.5 h-3.5" /> Change Banner
                </button>
              )}
            </div>

            {/* Content below banner */}
            <div className="px-6 pt-4 pb-5">
              <div className="flex items-start gap-5">
                {/* Avatar */}
                <div className="relative -mt-14 flex-shrink-0">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-4xl font-black border-4 border-slate-900 shadow-xl">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  {isEditing && (
                    <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors shadow-lg">
                      <Camera className="w-3.5 h-3.5 text-white" />
                    </button>
                  )}
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-slate-900" />
                </div>

                {/* Name + Bio */}
                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{username}</h2>
                    <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
                    <span className="px-2 py-0.5 text-xs font-bold bg-blue-500/20 border border-blue-500/30 text-blue-300 rounded-full capitalize">{userType}</span>
                  </div>
                  {isEditing ? (
                    <textarea value={bio} onChange={e => setBio(e.target.value)} rows={2}
                      className="w-full px-3 py-2 bg-slate-800/60 border border-yellow-500/30 rounded-xl text-gray-300 text-sm placeholder-gray-600 focus:border-yellow-500/50 focus:outline-none resize-none mb-2" />
                  ) : (
                    <p className="text-gray-400 text-sm mb-2 max-w-lg">{bio}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                    {isEditing ? (
                      <input value={location} onChange={e => setLocation(e.target.value)}
                        className="px-2 py-1 bg-slate-800/60 border border-yellow-500/30 rounded-lg text-white text-xs w-32 focus:outline-none focus:border-yellow-500/50" />
                    ) : (
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{location}</span>
                    )}
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Joined Feb 2026</span>
                    <span className="flex items-center gap-1 text-green-400"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />Online</span>
                  </div>
                </div>

                {/* Ranks + Follow stats — clearly below banner */}
                <div className="flex-shrink-0 flex flex-col items-end gap-3 pt-1">
                  <div className="flex items-center gap-3">
                    <div className="text-center px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                      <div className="text-xs text-gray-500 mb-1">Current Rank</div>
                      {isEditing ? (
                        <input value={rank} onChange={e => setRank(e.target.value)}
                          placeholder="e.g. Diamond III"
                          className="w-28 px-2 py-1 bg-slate-800/60 border border-yellow-500/30 rounded-lg text-white text-xs text-center focus:outline-none" />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xl">💎</span>
                          <span className="text-sm font-black text-white">{rank || '—'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="text-center"><div className="text-lg font-bold text-white">{matchStats.total}</div><div className="text-xs text-gray-500">Matches</div></div>
                    <div className="text-center"><div className="text-lg font-bold text-blue-400">23</div><div className="text-xs text-gray-500">Followers</div></div>
                    <div className="text-center"><div className="text-lg font-bold text-purple-400">12</div><div className="text-xs text-gray-500">Following</div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── TABS ── */}
          <div className="flex gap-1 p-1 bg-slate-800/40 rounded-xl w-fit border border-slate-700/50 overflow-x-auto">
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize whitespace-nowrap transition-all ${activeTab === tab ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>
                {tab === 'videos' ? '🎬 Videos' : tab}
              </button>
            ))}
          </div>

          {/* ── TAB: OVERVIEW ── */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">

                {/* Games */}
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-blue-500/20 rounded-lg"><Swords className="w-4 h-4 text-blue-400" /></span>
                      <h3 className="font-bold text-white text-sm">Games</h3>
                      <span className="text-xs text-gray-600 ml-1">— Add the games you play competitively</span>
                    </div>
                    {isEditing && (
                      <button onClick={() => setShowAddGame(true)} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 px-2 py-1 rounded-lg hover:bg-blue-500/10 transition-all">
                        <Plus className="w-3.5 h-3.5" /> Add Game
                      </button>
                    )}
                  </div>
                  <div className="p-5 space-y-3">
                    {games.map((g, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-slate-800/40 rounded-xl hover:bg-slate-800/60 transition-all border border-transparent hover:border-slate-600/50">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${g.color || GAME_COLORS[g.name] || 'bg-slate-500/15'}`}>{g.emoji || GAME_EMOJIS[g.name] || '🎮'}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white text-sm">{g.name}</span>
                            <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">{g.rank}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                            <span>WR: <span className="text-green-400 font-semibold">{g.winRate}%</span></span>
                            <span>•</span>
                            <span>{g.hours}h played</span>
                          </div>
                          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: `${Math.min(Number(g.winRate), 100)}%` }} />
                          </div>
                        </div>
                        {isEditing && (
                          <button onClick={() => setGames(prev => prev.filter((_, idx) => idx !== i))}
                            className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors flex-shrink-0">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        )}
                      </div>
                    ))}
                    {games.length === 0 && (
                      <div className="text-center py-8 text-gray-600 text-sm">No games added. Click "Add Game" to get started.</div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-700/50">
                    <span className="p-1.5 bg-purple-500/20 rounded-lg"><Star className="w-4 h-4 text-purple-400" /></span>
                    <h3 className="font-bold text-white text-sm">Skill Ratings</h3>
                    <span className="text-xs text-gray-600 ml-1">— Self-rated, will auto-calculate from match data later</span>
                  </div>
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SkillBar label="🎯 Aim Precision" score={88} color="bg-gradient-to-r from-blue-500 to-blue-400" />
                    <SkillBar label="⚡ Reaction Time" score={76} color="bg-gradient-to-r from-cyan-500 to-cyan-400" />
                    <SkillBar label="🧠 Game Strategy" score={82} color="bg-gradient-to-r from-purple-500 to-pink-500" />
                    <SkillBar label="👥 Teamwork" score={71} color="bg-gradient-to-r from-green-500 to-emerald-400" />
                    <SkillBar label="🎙️ Communication" score={65} color="bg-gradient-to-r from-yellow-500 to-orange-400" />
                    <SkillBar label="🛡️ Game Sense" score={79} color="bg-gradient-to-r from-pink-500 to-rose-400" />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">

                {/* Career Stats */}
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-700/50">
                    <span className="p-1.5 bg-green-500/20 rounded-lg"><TrendingUp className="w-4 h-4 text-green-400" /></span>
                    <h3 className="font-bold text-white text-sm">Career Stats</h3>
                  </div>
                  <div className="p-4 grid grid-cols-2 gap-3">
                    {[
                      { v: matchStats.total,           l: 'Total Matches', c: 'text-blue-400' },
                      { v: `${matchStats.winRate}%`,   l: 'Win Rate',      c: 'text-green-400' },
                      { v: matchStats.kd,              l: 'K/D Ratio',     c: 'text-pink-400' },
                      { v: rank || '—',                l: 'Current Rank',  c: 'text-yellow-400' },
                      { v: matchStats.totalKills,      l: 'Total Kills',   c: 'text-red-400' },
                      { v: location || '—',            l: 'Region',        c: 'text-purple-400' },
                    ].map(s => (
                      <div key={s.l} className="text-center p-3 bg-slate-800/40 rounded-xl hover:bg-slate-800/60 transition-colors">
                        <div className={`text-xl font-bold ${s.c} mb-0.5`}>{s.v}</div>
                        <div className="text-xs text-gray-500">{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Social Links */}
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-pink-500/20 rounded-lg"><Globe className="w-4 h-4 text-pink-400" /></span>
                      <h3 className="font-bold text-white text-sm">Social Links</h3>
                    </div>
                    {isEditing && (
                      <button onClick={() => setShowAddSocial(true)} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-blue-500/10 transition-all">
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    {socials.map((s, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-800/70 border border-transparent hover:border-slate-600/50 transition-all group">
                        <span className={platformColor(s.platform)}>{platformIcon(s.platform)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-gray-500">{s.platform}</div>
                          <div className="text-sm font-semibold text-white truncate">{s.handle}</div>
                        </div>
                        {isEditing ? (
                          <button onClick={() => setSocials(prev => prev.filter((_, idx) => idx !== i))}
                            className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors">
                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                          </button>
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                        )}
                      </div>
                    ))}
                    {socials.length === 0 && <p className="text-xs text-gray-600 text-center py-2">No social links added yet.</p>}
                  </div>
                </div>

                {/* Looking For */}
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-700/50">
                    <span className="p-1.5 bg-yellow-500/20 rounded-lg"><Zap className="w-4 h-4 text-yellow-400" /></span>
                    <h3 className="font-bold text-white text-sm">Looking For</h3>
                  </div>
                  <div className="p-4">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {lookingFor.map((tag, i) => (
                        <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold rounded-full">
                          {tag}
                          {isEditing && (
                            <button onClick={() => setLookingFor(prev => prev.filter((_, idx) => idx !== i))} className="hover:text-red-400 transition-colors">
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                      {lookingFor.length === 0 && <p className="text-xs text-gray-600">No tags added.</p>}
                    </div>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <input value={newTag} onChange={e => setNewTag(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter' && newTag.trim()) { setLookingFor(prev => [...prev, newTag.trim()]); setNewTag(''); } }}
                          placeholder="Type a tag, press Enter"
                          className="flex-1 px-3 py-1.5 bg-slate-800/60 border border-yellow-500/30 rounded-lg text-white text-xs placeholder-gray-600 focus:border-yellow-500/50 focus:outline-none" />
                        <button onClick={() => { if (newTag.trim()) { setLookingFor(prev => [...prev, newTag.trim()]); setNewTag(''); } }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-xs font-semibold transition-colors">Add</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: VIDEOS ── */}
          {activeTab === 'videos' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Highlight Videos</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Post YouTube, Twitch, or Medal.tv clips. Scouts will see these on your profile.</p>
                </div>
                <button onClick={() => setShowAddVideo(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-semibold rounded-xl transition-all">
                  <Video className="w-4 h-4" /> Post Video
                </button>
              </div>
              {videos.length === 0 ? (
                <div className="card-gradient border border-dashed border-slate-600/50 rounded-2xl p-16 text-center">
                  <Video className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <h4 className="text-lg font-bold text-gray-400 mb-2">No videos yet</h4>
                  <p className="text-sm text-gray-600 mb-5">Post your highlight clips to get noticed by scouts and teams</p>
                  <button onClick={() => setShowAddVideo(true)}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all">
                    Post Your First Video
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videos.map((v, i) => (
                    <div key={i} className="card-gradient border border-slate-700/50 rounded-xl overflow-hidden group hover:border-blue-500/30 transition-all">
                      <div className="h-36 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative">
                        <Play className="w-12 h-12 text-white/30 group-hover:text-white/60 transition-colors" />
                        <div className="absolute top-2 left-2 px-2 py-1 bg-black/50 rounded-lg text-xs text-blue-300 font-semibold">{v.game || 'Gaming'}</div>
                        <button onClick={() => setVideos(prev => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                      <div className="p-3">
                        <div className="text-sm font-bold text-white mb-1 truncate">{v.title}</div>
                        {v.desc && <div className="text-xs text-gray-500 truncate mb-2">{v.desc}</div>}
                        <a href={v.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                          <LinkIcon className="w-3 h-3" /> Watch Video
                        </a>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => setShowAddVideo(true)}
                    className="card-gradient border-2 border-dashed border-slate-600/50 hover:border-blue-500/40 rounded-xl flex flex-col items-center justify-center gap-3 p-8 text-gray-600 hover:text-blue-400 transition-all min-h-[180px] group">
                    <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-semibold">Add Video</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── TAB: ACHIEVEMENTS ── */}
          {activeTab === 'achievements' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-300">Achievements unlock automatically as you log matches and hit milestones. Currently showing sample achievements — they'll be real once match logging is set up.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <AchievementBadge emoji="🏆" title="Tournament Victor" desc="Won 1st place in a ranked tournament" rare />
                <AchievementBadge emoji="🔥" title="10 Win Streak" desc="10 consecutive ranked wins" rare />
                <AchievementBadge emoji="💎" title="Diamond Ranked" desc="Reached Diamond rank" />
                <AchievementBadge emoji="🎯" title="Sharpshooter" desc="95%+ accuracy in a match" />
                <AchievementBadge emoji="⚡" title="Speed Demon" desc="Fastest reaction time in lobby" />
                <AchievementBadge emoji="👑" title="MVP x10" desc="MVP in 10 consecutive matches" rare />
                <AchievementBadge emoji="🛡️" title="Iron Wall" desc="Zero deaths in a ranked match" />
                <AchievementBadge emoji="🌟" title="Rising Star" desc="Fastest rank climb this season" />
              </div>
            </div>
          )}

          {/* ── TAB: MATCHES ── */}
          {activeTab === 'matches' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-300">These are sample matches. Once we build the Match Logger page, all your logged matches will appear here and feed into your stats automatically.</p>
              </div>
              <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                <div className="divide-y divide-slate-700/30">
                  {[
                    { game: 'Valorant', map: 'Ascent', result: 'WIN', kda: '22/5/8', score: '13-7', time: '2h ago' },
                    { game: 'APEX Legends', map: 'Kings Canyon', result: 'LOSS', kda: '9/12/3', score: '#4', time: '5h ago' },
                    { game: 'CS2', map: 'Dust2', result: 'WIN', kda: '28/10/6', score: '16-12', time: 'Yesterday' },
                    { game: 'Valorant', map: 'Haven', result: 'WIN', kda: '18/8/11', score: '13-5', time: 'Yesterday' },
                    { game: 'Rocket League', map: 'Standard', result: 'DRAW', kda: '4 goals', score: '4-4', time: '2 days ago' },
                  ].map((match, i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/30 transition-colors">
                      <div className={`w-2 h-10 rounded-full flex-shrink-0 ${match.result === 'WIN' ? 'bg-green-500' : match.result === 'LOSS' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-white text-sm">{match.game}</span>
                          <span className="text-xs text-gray-500">{match.map}</span>
                        </div>
                        <div className="text-xs text-gray-500">{match.time}</div>
                      </div>
                      <div className="text-center"><div className="text-sm font-bold text-white">{match.kda}</div><div className="text-xs text-gray-500">KDA</div></div>
                      <div className="text-center"><div className="text-sm font-bold text-white">{match.score}</div><div className="text-xs text-gray-500">Score</div></div>
                      <span className={`px-3 py-1 text-xs font-bold rounded-lg ${match.result === 'WIN' ? 'bg-green-500/15 text-green-400' : match.result === 'LOSS' ? 'bg-red-500/15 text-red-400' : 'bg-yellow-500/15 text-yellow-400'}`}>
                        {match.result}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: STATS ── */}
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-300">Stats will auto-calculate from your logged matches. Currently showing sample data.</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-700/50"><h3 className="font-bold text-white text-sm">Overall Performance</h3></div>
                  <div className="p-5 grid grid-cols-2 gap-4">
                    {[
                      { label: 'Total Kills', value: '3,090', color: 'text-red-400' },
                      { label: 'Total Deaths', value: '1,694', color: 'text-gray-400' },
                      { label: 'Total Assists', value: '876', color: 'text-blue-400' },
                      { label: 'Headshot %', value: '47%', color: 'text-yellow-400' },
                      { label: 'Avg Damage', value: '182', color: 'text-orange-400' },
                      { label: 'Matches Won', value: '537', color: 'text-green-400' },
                      { label: 'Hours Played', value: '3,090', color: 'text-purple-400' },
                      { label: 'MVP Awards', value: '124', color: 'text-pink-400' },
                    ].map(s => (
                      <div key={s.label} className="p-4 bg-slate-800/40 rounded-xl">
                        <div className={`text-xl font-bold ${s.color} mb-1`}>{s.value}</div>
                        <div className="text-xs text-gray-500">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-700/50"><h3 className="font-bold text-white text-sm">Win Rate by Game</h3></div>
                  <div className="p-5 space-y-5">
                    {[
                      { game: 'Valorant', wr: 63, matches: 420, color: 'bg-gradient-to-r from-red-500 to-orange-500' },
                      { game: 'CS2', wr: 58, matches: 280, color: 'bg-gradient-to-r from-orange-500 to-yellow-500' },
                      { game: 'APEX Legends', wr: 71, matches: 190, color: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
                      { game: 'Rocket League', wr: 55, matches: 120, color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
                    ].map(g => (
                      <div key={g.game}>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-semibold text-white">{g.game}</span>
                          <span className="text-sm text-gray-400">{g.wr}% WR <span className="text-gray-600">· {g.matches} matches</span></span>
                        </div>
                        <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${g.color}`} style={{ width: `${g.wr}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default Profile;