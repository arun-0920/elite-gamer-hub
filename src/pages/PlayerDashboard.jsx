import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Sidebar from '../components/Sidebar';
import {
  Activity, Target, Trophy, Swords, Medal,
  Star, Flame, ChevronRight, TrendingUp, TrendingDown,
  Gamepad2, Bell
} from 'lucide-react';

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon, trend, trendUp, colorClass, loading }) => (
  <div className="card-gradient border border-slate-700/50 hover:border-slate-600/80 rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] group">
    {loading ? (
      <div className="space-y-3 animate-pulse">
        <div className="w-10 h-10 bg-slate-700/60 rounded-xl" />
        <div className="h-7 w-20 bg-slate-700/60 rounded" />
        <div className="h-4 w-28 bg-slate-700/40 rounded" />
      </div>
    ) : (
      <>
        <div className="flex items-start justify-between mb-3">
          <span className={`p-2.5 rounded-xl ${colorClass}`}>{icon}</span>
          {trend && (
            <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${trendUp ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
              {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {trend}
            </span>
          )}
        </div>
        <div className="text-2xl font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">{value}</div>
        <div className="text-sm font-semibold text-gray-300">{label}</div>
        {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
      </>
    )}
  </div>
);

// ─── Section Card ─────────────────────────────────────────────────────────────
const SectionCard = ({ title, icon, action, actionTo, children }) => (
  <div className="card-gradient border border-slate-700/50 rounded-2xl overflow-hidden">
    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
      <div className="flex items-center gap-2.5">
        <span className="p-1.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg text-blue-400">{icon}</span>
        <h3 className="font-bold text-white text-sm">{title}</h3>
      </div>
      {action && actionTo && (
        <Link to={actionTo} className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors group">
          {action}
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      )}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

// ─── Match Row ────────────────────────────────────────────────────────────────
const MatchRow = ({ match }) => {
  const result = match.result?.toUpperCase();
  const kda = `${match.kills ?? '—'}/${match.deaths ?? '—'}/${match.assists ?? '—'}`;
  const timeAgo = (() => {
    const diff = Date.now() - new Date(match.played_at);
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`;
    if (d < 2) return 'Yesterday';
    return `${d} days ago`;
  })();
  const colorMap = { WIN: 'bg-blue-500/20', LOSS: 'bg-pink-500/20', DRAW: 'bg-yellow-500/20' };
  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-700/30 last:border-0">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[result] || 'bg-slate-700/40'}`}>
        <Gamepad2 className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-white truncate">{match.game}</div>
        <div className="text-xs text-gray-500">{timeAgo}</div>
      </div>
      <div className="text-right">
        <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-lg ${
          result === 'WIN'  ? 'bg-green-500/15 text-green-400' :
          result === 'LOSS' ? 'bg-red-500/15 text-red-400' :
                              'bg-yellow-500/15 text-yellow-400'
        }`}>{result}</span>
        <div className="text-xs text-gray-500 mt-0.5">{kda}</div>
      </div>
    </div>
  );
};

// ─── Tournament Row ───────────────────────────────────────────────────────────
const TournamentRow = ({ name, date, prize, status }) => {
  const statusStyles = {
    live:      'bg-red-500/15 text-red-400',
    upcoming:  'bg-yellow-500/15 text-yellow-400',
    open:      'bg-green-500/15 text-green-400',
    completed: 'bg-slate-500/15 text-slate-400',
  };
  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-700/30 last:border-0">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0">
        <Trophy className="w-4 h-4 text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-white truncate">{name}</div>
        <div className="text-xs text-gray-500">{date}{prize ? ` · ${prize}` : ''}</div>
      </div>
      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${statusStyles[status] || statusStyles.open}`}>
        {status === 'live' ? '🔴 LIVE' : status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    </div>
  );
};

// ─── Skill Bar ────────────────────────────────────────────────────────────────
const SkillBar = ({ label, score, color, loading }) => (
  <div>
    {loading ? (
      <div className="space-y-1.5 animate-pulse">
        <div className="h-3.5 w-32 bg-slate-700/60 rounded" />
        <div className="h-1.5 w-full bg-slate-700/60 rounded-full" />
      </div>
    ) : (
      <>
        <div className="flex justify-between mb-1.5">
          <span className="text-xs font-medium text-gray-400">{label}</span>
          <span className="text-xs font-bold text-white">{score}%</span>
        </div>
        <div className="h-1.5 bg-slate-700/60 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${color} transition-all duration-1000`} style={{ width: `${score}%` }} />
        </div>
      </>
    )}
  </div>
);

// ─── Activity Item ────────────────────────────────────────────────────────────
const ActivityItem = ({ dot, children, time }) => (
  <div className="flex gap-3 py-2.5 border-b border-slate-700/30 last:border-0">
    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${dot}`} />
    <div className="flex-1">
      <div className="text-sm text-gray-300 leading-snug">{children}</div>
      <div className="text-xs text-gray-500 mt-0.5">{time}</div>
    </div>
  </div>
);

// ─── Loading Screen ───────────────────────────────────────────────────────────
const LoadingScreen = () => (
  <div className="min-h-screen gaming-gradient flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4" />
      <p className="text-gray-400">Loading...</p>
    </div>
  </div>
);

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, profile, logout, loading: authLoading } = useAuth();

  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  // ── Fetch real data once auth is ready ────────────────────────────────────
  useEffect(() => {
    if (authLoading) { setDataLoading(true); return; } // still waiting for auth — show skeletons
    if (!user?.id) { setDataLoading(false); return; }  // auth done, no user (redirect will handle)
    const fetchData = async () => {
      setDataLoading(true);
      try {
        const [{ data: matchData }, { data: regData }] = await Promise.all([
          supabase
            .from('matches')
            .select('*')
            .eq('user_id', user.id)
            .order('played_at', { ascending: false }),
          supabase
            .from('tournament_registrations')
            .select('tournament_id, tournaments(title, game, start_date, prize_pool, status)')
            .eq('user_id', user.id)
            .limit(4),
        ]);
        setMatches(matchData || []);
        setTournaments(regData || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setDataLoading(false);
      }
    };
    fetchData();
  }, [authLoading, user?.id]); // user?.id not user — stable across token refreshes

  // ── Derived stats ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    if (!matches.length) return { total: 0, wins: 0, losses: 0, winRate: '0.0', kda: '0.00', avgKills: '0.0' };
    const wins   = matches.filter(m => m.result === 'win').length;
    const losses = matches.filter(m => m.result === 'loss').length;
    const winRate = ((wins / matches.length) * 100).toFixed(1);
    const totalKills   = matches.reduce((s, m) => s + (m.kills   || 0), 0);
    const totalDeaths  = matches.reduce((s, m) => s + (m.deaths  || 0), 0);
    const totalAssists = matches.reduce((s, m) => s + (m.assists || 0), 0);
    const kda = totalDeaths > 0 ? ((totalKills + totalAssists) / totalDeaths).toFixed(2) : (totalKills + totalAssists).toFixed(2);
    const avgKills = (totalKills / matches.length).toFixed(1);
    return { total: matches.length, wins, losses, winRate, kda, avgKills };
  }, [matches]);

  // ── Skill bars from real data ─────────────────────────────────────────────
  const skills = useMemo(() => {
    if (!matches.length) return [
      { label: '🎯 Win Rate',     score: 0, color: 'bg-gradient-to-r from-blue-500 to-blue-400' },
      { label: '⚡ KDA Score',    score: 0, color: 'bg-gradient-to-r from-cyan-500 to-cyan-400' },
      { label: '🧠 Kill Average', score: 0, color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
      { label: '👥 Consistency',  score: 0, color: 'bg-gradient-to-r from-green-500 to-emerald-400' },
      { label: '🎙️ Activity',     score: 0, color: 'bg-gradient-to-r from-yellow-500 to-orange-400' },
    ];
    const wins         = matches.filter(m => m.result === 'win').length;
    const winRate      = Math.round((wins / matches.length) * 100);
    const totalKills   = matches.reduce((s, m) => s + (m.kills   || 0), 0);
    const totalDeaths  = matches.reduce((s, m) => s + (m.deaths  || 0), 0);
    const totalAssists = matches.reduce((s, m) => s + (m.assists || 0), 0);
    const kda          = totalDeaths > 0 ? (totalKills + totalAssists) / totalDeaths : totalKills + totalAssists;
    const kdaScore     = Math.min(Math.round((kda / 5) * 100), 100);
    const killScore    = Math.min(Math.round(((totalKills / matches.length) / 20) * 100), 100);
    const majority     = winRate >= 50 ? 'win' : 'loss';
    const consistency  = Math.round((matches.filter(m => m.result === majority).length / matches.length) * 100);
    const recentCount  = matches.filter(m => Date.now() - new Date(m.played_at) < 7 * 86400000).length;
    const activity     = Math.min(Math.round((recentCount / 10) * 100), 100);
    return [
      { label: '🎯 Win Rate',     score: Math.min(winRate, 100), color: 'bg-gradient-to-r from-blue-500 to-blue-400' },
      { label: '⚡ KDA Score',    score: kdaScore,                color: 'bg-gradient-to-r from-cyan-500 to-cyan-400' },
      { label: '🧠 Kill Average', score: killScore,               color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
      { label: '👥 Consistency',  score: consistency,             color: 'bg-gradient-to-r from-green-500 to-emerald-400' },
      { label: '🎙️ Activity',     score: activity,                color: 'bg-gradient-to-r from-yellow-500 to-orange-400' },
    ];
  }, [matches]);

  // ── SVG chart from real match data ────────────────────────────────────────
  const chartData = useMemo(() => {
    const recent = [...matches]
      .sort((a, b) => new Date(a.played_at) - new Date(b.played_at))
      .slice(-7);
    if (recent.length < 2) return null;
    const W = 560, H = 160;
    const xStep = W / (recent.length - 1);
    const toY   = (m) => 20 + (1 - (m.result === 'win' ? 1 : m.result === 'loss' ? 0 : 0.5)) * 120;
    const coords = recent.map((m, i) => ({ cx: i * xStep, cy: toY(m) }));
    const line   = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.cx} ${c.cy}`).join(' ');
    const area   = `${line} L ${coords[coords.length - 1].cx} ${H} L 0 ${H} Z`;
    return { coords, line, area };
  }, [matches]);

  // ── Weekly summary ────────────────────────────────────────────────────────
  const weekStats = useMemo(() => {
    const week = matches.filter(m => Date.now() - new Date(m.played_at) < 7 * 86400000);
    if (!week.length) return null;
    const wins = week.filter(m => m.result === 'win').length;
    return { played: week.length, wins, losses: week.filter(m => m.result === 'loss').length, winRate: `${Math.round((wins / week.length) * 100)}%` };
  }, [matches]);

  if (authLoading) return <LoadingScreen />;

  const username = profile?.username || user?.email?.split('@')[0] || 'Gamer';

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">
      <Sidebar />

      <div className="flex-1 ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">Dashboard</h1>
            <p className="text-xs text-gray-500">Overview</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 transition-colors">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full" />
            </button>
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-sm text-white">
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 space-y-5">

          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-blue-600/20 via-purple-600/15 to-pink-600/10 border border-blue-500/20 rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">
                Welcome back, <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{username}</span> 👾
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                {dataLoading
                  ? 'Loading your stats…'
                  : stats.total === 0
                  ? 'No matches yet — log your first match to see your stats!'
                  : `${stats.total} total matches · ${stats.winRate}% win rate · ${stats.kda} KDA`}
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="text-center">
                <div className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">XP Progress</div>
                <div className="w-40 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: `${Math.min((stats.total / 100) * 68, 100)}%` }} />
                </div>
                <div className="text-xs text-gray-400 mt-1">{stats.total * 80} / 10,000 XP</div>
              </div>
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl px-5 py-3 text-center">
                <div className="text-xs text-blue-200 uppercase tracking-widest font-semibold">Rank</div>
                <div className="text-2xl font-black text-white">{profile?.rank || '—'}</div>
              </div>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Matches" value={dataLoading ? '…' : stats.total}
              sub="All time"
              icon={<Target className="w-5 h-5 text-blue-400" />}
              colorClass="bg-blue-500/15"
              trend={!dataLoading && stats.total > 0 ? `${stats.wins}W · ${stats.losses}L` : undefined}
              trendUp={stats.wins >= stats.losses}
              loading={dataLoading}
            />
            <StatCard
              label="Win Rate" value={dataLoading ? '…' : `${stats.winRate}%`}
              sub="All matches"
              icon={<Trophy className="w-5 h-5 text-green-400" />}
              colorClass="bg-green-500/15"
              trend={!dataLoading && stats.total > 0 ? (parseFloat(stats.winRate) >= 50 ? 'Above avg' : 'Below avg') : undefined}
              trendUp={parseFloat(stats.winRate) >= 50}
              loading={dataLoading}
            />
            <StatCard
              label="Avg K/D/A" value={dataLoading ? '…' : stats.kda}
              sub={`${stats.avgKills} avg kills`}
              icon={<Swords className="w-5 h-5 text-pink-400" />}
              colorClass="bg-pink-500/15"
              trend={!dataLoading && stats.total > 0 ? (parseFloat(stats.kda) >= 2 ? 'Good KDA' : 'Keep grinding') : undefined}
              trendUp={parseFloat(stats.kda) >= 2}
              loading={dataLoading}
            />
            <StatCard
              label="Region" value={dataLoading ? '…' : (profile?.region || '—')}
              sub={typeof profile?.games?.[0] === 'object' ? profile.games[0].name : (profile?.games?.[0] || 'Set in profile')}
              icon={<Medal className="w-5 h-5 text-yellow-400" />}
              colorClass="bg-yellow-500/15"
              loading={dataLoading}
            />
          </div>

          {/* Chart + Tournaments Row */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

            {/* Performance Chart — col-span-3 */}
            <div className="lg:col-span-3">
              <SectionCard title="Performance This Week" icon={<Activity className="w-4 h-4" />} action="View All" actionTo="/matches">
                <div className="h-44 w-full relative mb-3">
                  {dataLoading ? (
                    <div className="w-full h-full bg-slate-700/30 rounded-xl animate-pulse" />
                  ) : !chartData ? (
                    <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
                      Log at least 2 matches to see your performance trend
                    </div>
                  ) : (
                    <svg viewBox="0 0 560 160" className="w-full h-full" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="gradFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="gradLine" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                      </defs>
                      {[40, 80, 120].map(y => (
                        <line key={y} x1="0" y1={y} x2="560" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                      ))}
                      <path d={chartData.area} fill="url(#gradFill)" />
                      <path d={chartData.line} fill="none" stroke="url(#gradLine)" strokeWidth="2.5" strokeLinecap="round" />
                      {chartData.coords.map((c, i) => (
                        <circle key={i} cx={c.cx} cy={c.cy} r="4" fill="#818cf8" />
                      ))}
                    </svg>
                  )}
                </div>
                <div className="flex justify-between text-xs text-gray-600 mb-4">
                  {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <span key={d}>{d}</span>)}
                </div>
                <div className="grid grid-cols-4 gap-3 pt-3 border-t border-slate-700/50">
                  {dataLoading ? (
                    Array(4).fill(0).map((_, i) => (
                      <div key={i} className="text-center animate-pulse">
                        <div className="h-6 w-10 bg-slate-700/60 rounded mx-auto mb-1" />
                        <div className="h-3 w-12 bg-slate-700/40 rounded mx-auto" />
                      </div>
                    ))
                  ) : weekStats ? (
                    [
                      { val: weekStats.played,  lbl: 'Played',   color: 'text-white' },
                      { val: weekStats.wins,    lbl: 'Wins',     color: 'text-green-400' },
                      { val: weekStats.losses,  lbl: 'Losses',   color: 'text-red-400' },
                      { val: weekStats.winRate, lbl: 'Win Rate', color: 'text-purple-400' },
                    ].map(s => (
                      <div key={s.lbl} className="text-center">
                        <div className={`text-lg font-bold ${s.color}`}>{s.val}</div>
                        <div className="text-xs text-gray-500">{s.lbl}</div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 text-center text-xs text-gray-500 py-2">No matches this week yet</div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Tournaments — col-span-2 */}
            <div className="lg:col-span-2">
              <SectionCard title="Tournaments" icon={<Trophy className="w-4 h-4" />} action="View All" actionTo="/tournaments">
                {dataLoading ? (
                  <div className="space-y-3 animate-pulse">
                    {Array(4).fill(0).map((_, i) => <div key={i} className="h-12 bg-slate-700/40 rounded-xl" />)}
                  </div>
                ) : tournaments.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    <Trophy className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    Not registered in any tournaments.{' '}
                    <Link to="/tournaments" className="text-blue-400 hover:underline">Browse →</Link>
                  </div>
                ) : (
                  tournaments.map(reg => (
                    <TournamentRow
                      key={reg.tournament_id}
                      name={reg.tournaments?.title || 'Tournament'}
                      date={reg.tournaments?.start_date
                        ? new Date(reg.tournaments.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : 'TBD'}
                      prize={reg.tournaments?.prize_pool ? `$${Number(reg.tournaments.prize_pool).toLocaleString()}` : null}
                      status={reg.tournaments?.status || 'open'}
                    />
                  ))
                )}
              </SectionCard>
            </div>
          </div>

          {/* Bottom Row: Recent Matches + Skill Ratings + Activity Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Recent Matches */}
            <SectionCard title="Recent Matches" icon={<Swords className="w-4 h-4" />} action="All Matches" actionTo="/matches">
              {dataLoading ? (
                <div className="space-y-3 animate-pulse">
                  {Array(4).fill(0).map((_, i) => <div key={i} className="h-12 bg-slate-700/40 rounded-xl" />)}
                </div>
              ) : matches.length === 0 ? (
                <div className="text-center py-6 text-gray-500 text-sm">
                  <Swords className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No matches logged yet.{' '}
                  <Link to="/matches" className="text-blue-400 hover:underline">Log one →</Link>
                </div>
              ) : (
                matches.slice(0, 4).map(m => <MatchRow key={m.id} match={m} />)
              )}
            </SectionCard>

            {/* Skill Ratings */}
            <SectionCard title="Skill Ratings" icon={<Star className="w-4 h-4" />} action="Improve" actionTo="/profile">
              <div className="space-y-4">
                {skills.map(s => (
                  <SkillBar key={s.label} label={s.label} score={s.score} color={s.color} loading={dataLoading} />
                ))}
              </div>
            </SectionCard>

            {/* Activity Feed */}
            <SectionCard title="Activity Feed" icon={<Flame className="w-4 h-4" />}>
              {dataLoading ? (
                <div className="space-y-3 animate-pulse">
                  {Array(4).fill(0).map((_, i) => <div key={i} className="h-10 bg-slate-700/40 rounded" />)}
                </div>
              ) : matches.length === 0 ? (
                <div className="text-center py-6 text-gray-500 text-sm">
                  Activity will appear here once you start playing.
                </div>
              ) : (
                <>
                  {matches.slice(0, 3).map(m => (
                    <ActivityItem
                      key={m.id}
                      dot={m.result === 'win' ? 'bg-green-500' : m.result === 'loss' ? 'bg-red-500' : 'bg-yellow-500'}
                      time={new Date(m.played_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    >
                      {m.result === 'win' ? '🏆' : m.result === 'loss' ? '💀' : '🤝'}{' '}
                      <strong className="text-white">{m.result === 'win' ? 'Victory' : m.result === 'loss' ? 'Defeat' : 'Draw'}</strong>{' '}
                      in <strong className="text-white">{m.game}</strong>
                      {m.kills != null && ` · ${m.kills}/${m.deaths}/${m.assists}`}
                    </ActivityItem>
                  ))}
                  {tournaments.length > 0 && (
                    <ActivityItem dot="bg-blue-500" time="Registered">
                      📋 Joined <strong className="text-white">{tournaments[0].tournaments?.title}</strong>
                    </ActivityItem>
                  )}
                  <ActivityItem dot="bg-cyan-500" time="Active">
                    👤 Profile active as <strong className="text-white">{username}</strong>
                  </ActivityItem>
                </>
              )}
            </SectionCard>

          </div>
        </main>
      </div>
    </div>
  );
}