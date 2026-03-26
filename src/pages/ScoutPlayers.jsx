import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Sidebar from '../components/Sidebar';
import {
  Search, Filter, Star, Trophy, Target, Users,
  MapPin, Gamepad2, TrendingUp, RefreshCw, Zap,
  Building2, DollarSign, ChevronDown, Sparkles, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const GAMES = ['All', 'Valorant', 'CS2', 'APEX Legends', 'Rocket League',
  'Fortnite', 'Overwatch 2', 'League of Legends', 'Dota 2', 'PUBG', 'Warzone'];
const REGIONS = ['All', 'NA', 'EU', 'APAC', 'SA', 'ME', 'Global'];
const RANKS = ['All', 'Iron', 'Bronze', 'Silver', 'Gold', 'Platinum',
  'Diamond', 'Ascendant', 'Immortal', 'Radiant', 'Global Elite', 'Predator'];
const GAME_EMOJI = {
  'Valorant': '🔫', 'CS2': '💥', 'APEX Legends': '🚀', 'Rocket League': '🚗',
  'Fortnite': '🏗️', 'Overwatch 2': '🦸', 'League of Legends': '⚔️',
  'Dota 2': '🔮', 'PUBG': '🪖', 'Warzone': '☠️', 'Other': '🎮'
};

// ─── Loading Screen ───────────────────────────────────────────────────────────
const LoadingScreen = () => (
  <div className="min-h-screen gaming-gradient flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4" />
      <p className="text-gray-400">Loading...</p>
    </div>
  </div>
);

// ─── Skeleton Card ────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="card-gradient border border-slate-700/50 rounded-2xl p-5 animate-pulse">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-slate-700/60 rounded-full" />
      <div className="flex-1">
        <div className="h-4 bg-slate-700/60 rounded w-24 mb-2" />
        <div className="h-3 bg-slate-700/40 rounded w-16" />
      </div>
    </div>
    <div className="space-y-2">
      <div className="h-3 bg-slate-700/40 rounded w-full" />
      <div className="h-3 bg-slate-700/40 rounded w-3/4" />
    </div>
  </div>
);

// ─── AI Reason Badge ──────────────────────────────────────────────────────────
const AIReasonBox = ({ reason, loading }) => {
  if (loading) return (
    <div className="mt-3 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl animate-pulse">
      <div className="h-3 bg-purple-500/20 rounded w-full mb-1" />
      <div className="h-3 bg-purple-500/20 rounded w-4/5" />
    </div>
  );
  if (!reason) return null;
  return (
    <div className="mt-3 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
      <div className="flex items-start gap-2">
        <Sparkles className="w-3.5 h-3.5 text-purple-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-purple-300 leading-relaxed">{reason}</p>
      </div>
    </div>
  );
};

// ─── Player Card ──────────────────────────────────────────────────────────────
const PlayerCard = ({ profile, stats, aiReason, aiLoading, isRecommended }) => {
  const initials = (profile.username || profile.full_name || 'U').charAt(0).toUpperCase();
  return (
    <div className={`card-gradient border rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] hover:border-slate-600/80 ${
      isRecommended ? 'border-purple-500/40' : 'border-slate-700/50'
    }`}>
      {isRecommended && (
        <div className="flex items-center gap-1.5 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">AI Recommended</span>
        </div>
      )}
      <div className="flex items-start gap-3 mb-3">
        <div className="relative flex-shrink-0">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.username}
              className="w-12 h-12 rounded-full object-cover border-2 border-blue-500/30" />
          ) : (
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-white text-lg">
              {initials}
            </div>
          )}
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-slate-900 rounded-full" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-sm truncate">{profile.username || profile.full_name || 'Unknown'}</h3>
          <p className="text-xs text-gray-500">Player</p>
          {profile.rank && (
            <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 bg-yellow-500/15 text-yellow-400 rounded-full border border-yellow-500/20">
              {profile.rank}
            </span>
          )}
        </div>
      </div>

      {profile.bio && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{profile.bio}</p>
      )}

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="text-center bg-slate-800/60 rounded-lg py-2">
          <div className="text-sm font-bold text-white">{stats?.total || 0}</div>
          <div className="text-xs text-gray-500">Matches</div>
        </div>
        <div className="text-center bg-slate-800/60 rounded-lg py-2">
          <div className="text-sm font-bold text-green-400">{stats?.winRate || 0}%</div>
          <div className="text-xs text-gray-500">Win Rate</div>
        </div>
        <div className="text-center bg-slate-800/60 rounded-lg py-2">
          <div className="text-sm font-bold text-pink-400">{stats?.kda || '0.0'}</div>
          <div className="text-xs text-gray-500">KDA</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-2">
        {profile.region && (
          <span className="flex items-center gap-1 text-xs text-gray-400 bg-slate-800/60 px-2 py-1 rounded-lg">
            <MapPin className="w-3 h-3" />{profile.region}
          </span>
        )}
        {profile.games?.slice(0, 2).map((g, i) => {
          // games can be a string (old format) or object {name,...} (new jsonb format)
          const gameName = typeof g === 'object' ? g.name : g;
          return (
            <span key={i} className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20">
              {GAME_EMOJI[gameName] || '🎮'} {gameName}
            </span>
          );
        })}
      </div>

      <AIReasonBox reason={aiReason} loading={aiLoading} />
    </div>
  );
};

// ─── Org Card ─────────────────────────────────────────────────────────────────
const OrgCard = ({ profile, tournamentCount, aiReason, aiLoading, isRecommended }) => {
  const initials = (profile.username || profile.full_name || 'O').charAt(0).toUpperCase();
  return (
    <div className={`card-gradient border rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] hover:border-slate-600/80 ${
      isRecommended ? 'border-blue-500/40' : 'border-slate-700/50'
    }`}>
      {isRecommended && (
        <div className="flex items-center gap-1.5 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">AI Recommended</span>
        </div>
      )}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.username}
              className="w-12 h-12 rounded-xl object-cover border-2 border-blue-500/30" />
          ) : (
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center font-bold text-white text-lg">
              {initials}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-sm truncate">{profile.username || profile.full_name || 'Unknown Org'}</h3>
          <p className="text-xs text-gray-500">Organization</p>
          <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 bg-blue-500/15 text-blue-400 rounded-full border border-blue-500/20">
            {tournamentCount || 0} tournaments hosted
          </span>
        </div>
      </div>

      {profile.bio && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{profile.bio}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-2">
        {profile.region && (
          <span className="flex items-center gap-1 text-xs text-gray-400 bg-slate-800/60 px-2 py-1 rounded-lg">
            <MapPin className="w-3 h-3" />{profile.region}
          </span>
        )}
        {profile.games?.slice(0, 2).map((g, i) => {
          const gameName = typeof g === 'object' ? g.name : g;
          return (
            <span key={i} className="text-xs text-purple-400 bg-purple-500/10 px-2 py-1 rounded-lg border border-purple-500/20">
              {GAME_EMOJI[gameName] || '🎮'} {gameName}
            </span>
          );
        })}
      </div>

      <AIReasonBox reason={aiReason} loading={aiLoading} />
    </div>
  );
};

// ─── Sponsor Card ─────────────────────────────────────────────────────────────
const SponsorCard = ({ profile, aiReason, aiLoading, isRecommended }) => {
  const initials = (profile.username || profile.full_name || 'S').charAt(0).toUpperCase();
  return (
    <div className={`card-gradient border rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] hover:border-slate-600/80 ${
      isRecommended ? 'border-green-500/40' : 'border-slate-700/50'
    }`}>
      {isRecommended && (
        <div className="flex items-center gap-1.5 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-green-400" />
          <span className="text-xs font-bold text-green-400 uppercase tracking-widest">AI Recommended</span>
        </div>
      )}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.username}
              className="w-12 h-12 rounded-xl object-cover border-2 border-green-500/30" />
          ) : (
            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-500 rounded-xl flex items-center justify-center font-bold text-white text-lg">
              {initials}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-sm truncate">{profile.username || profile.full_name || 'Unknown Sponsor'}</h3>
          <p className="text-xs text-gray-500">Sponsor</p>
          <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 bg-green-500/15 text-green-400 rounded-full border border-green-500/20">
            Active Sponsor
          </span>
        </div>
      </div>

      {profile.bio && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{profile.bio}</p>
      )}

      {profile.region && (
        <span className="flex items-center gap-1 text-xs text-gray-400 bg-slate-800/60 px-2 py-1 rounded-lg w-fit mb-2">
          <MapPin className="w-3 h-3" />{profile.region}
        </span>
      )}

      <AIReasonBox reason={aiReason} loading={aiLoading} />
    </div>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function ScoutPlayers() {
  const { user, profile, loading: authLoading } = useAuth();
  const userType = profile?.user_type || 'player';

  // ── Data states ────────────────────────────────────────────────────────────
  const [allProfiles, setAllProfiles]         = useState([]);
  const [playerStats, setPlayerStats]         = useState({});
  const [tournamentCounts, setTournamentCounts] = useState({});
  const [loading, setLoading]                 = useState(false);

  // ── Search/filter states ───────────────────────────────────────────────────
  const [search, setSearch]         = useState('');
  const [filterGame, setFilterGame] = useState('All');
  const [filterRegion, setFilterRegion] = useState('All');
  const [filterRank, setFilterRank] = useState('All');

  // ── AI states ──────────────────────────────────────────────────────────────
  const [aiReasons, setAiReasons]       = useState({});
  const [aiLoading, setAiLoading]       = useState(false);
  const [recommendedIds, setRecommendedIds] = useState([]);
  const [aiDone, setAiDone]             = useState(false);

  // ── What target type to browse based on who is logged in ──────────────────
  const targetType = userType === 'organization' ? 'player'
    : userType === 'sponsor' ? 'organization'
    : 'player'; // players browse other players

  const targetLabel = targetType === 'player' ? 'Players'
    : targetType === 'organization' ? 'Organizations'
    : 'Sponsors';

  // ── Fetch profiles + stats ─────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Fetch profiles of target type (exclude self)
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', targetType)
        .neq('id', user.id)
        .order('created_at', { ascending: false });

      const profileList = profiles || [];
      setAllProfiles(profileList);

      if (targetType === 'player' && profileList.length > 0) {
        // Fetch match stats for all players at once
        const ids = profileList.map(p => p.id);
        const { data: matches } = await supabase
          .from('matches')
          .select('user_id, result, kills, deaths, assists')
          .in('user_id', ids);

        const statsMap = {};
        profileList.forEach(p => {
          const pMatches = (matches || []).filter(m => m.user_id === p.id);
          const total = pMatches.length;
          const wins = pMatches.filter(m => m.result === 'win').length;
          const totalKills = pMatches.reduce((s, m) => s + (m.kills || 0), 0);
          const totalDeaths = pMatches.reduce((s, m) => s + (m.deaths || 0), 0);
          const totalAssists = pMatches.reduce((s, m) => s + (m.assists || 0), 0);
          const kda = totalDeaths > 0
            ? ((totalKills + totalAssists) / totalDeaths).toFixed(2)
            : (totalKills + totalAssists).toFixed(1);
          statsMap[p.id] = {
            total,
            winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
            kda,
          };
        });
        setPlayerStats(statsMap);
      }

      if (targetType === 'organization' && profileList.length > 0) {
        // Fetch tournament counts for orgs
        const ids = profileList.map(p => p.id);
        const { data: tournaments } = await supabase
          .from('tournaments')
          .select('created_by')
          .in('created_by', ids);

        const countMap = {};
        (tournaments || []).forEach(t => {
          countMap[t.created_by] = (countMap[t.created_by] || 0) + 1;
        });
        setTournamentCounts(countMap);
      }

    } catch (err) {
      console.error('Scout fetch error:', err);
      toast.error('Failed to load profiles');
    } finally {
      setLoading(false);
    }
  }, [user?.id, targetType]);

  useEffect(() => {
    if (authLoading) { setLoading(true); return; }
    if (user?.id) fetchData();
    else setLoading(false);
  }, [authLoading, user?.id, fetchData]);

  // ── Groq AI Recommendations ────────────────────────────────────────────────
  const fetchAIRecommendations = async () => {
    if (allProfiles.length === 0) {
      toast('No profiles available to recommend yet', { icon: 'ℹ️', style: { background: '#1e293b', color: '#fff' } });
      return;
    }
    setAiLoading(true);
    setAiDone(false);
    setAiReasons({});
    setRecommendedIds([]);

    try {
      const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!groqApiKey) {
        toast.error('Groq API key not found in .env file');
        setAiLoading(false);
        return;
      }

      // Build context about current user
      const myContext = `
        Current user: ${profile?.username || 'Unknown'}
        User type: ${userType}
        Bio: ${profile?.bio || 'Not provided'}
        Region: ${profile?.region || 'Not specified'}
        Games: ${(profile?.games || []).map(g => typeof g === 'object' ? g.name : g).join(', ') || 'Not specified'}
        Rank: ${profile?.rank || 'Not specified'}
      `;

      // Build profiles data for AI
      const profilesContext = allProfiles.slice(0, 15).map(p => {
        const stats = playerStats[p.id];
        const tCount = tournamentCounts[p.id];
        return `
          ID: ${p.id}
          Name: ${p.username || p.full_name || 'Unknown'}
          Type: ${p.user_type}
          Bio: ${p.bio || 'No bio'}
          Region: ${p.region || 'Unknown'}
          Games: ${(p.games || []).map(g => typeof g === 'object' ? g.name : g).join(', ') || 'Unknown'}
          Rank: ${p.rank || 'Unknown'}
          ${stats ? `Matches: ${stats.total}, Win Rate: ${stats.winRate}%, KDA: ${stats.kda}` : ''}
          ${tCount !== undefined ? `Tournaments hosted: ${tCount}` : ''}
        `;
      }).join('\n---\n');

      // Different prompt based on user type
      const promptMap = {
        organization: `You are an esports talent scout AI for EliteGamerHub.
          Your job is to recommend the best players to an organization.
          
          THE ORGANIZATION:
          ${myContext}
          
          AVAILABLE PLAYERS:
          ${profilesContext}
          
          Task: Recommend the top 5 most suitable players for this organization.
          Consider: win rate, KDA, region match, game match, rank, bio.
          
          Respond ONLY with valid JSON in this exact format, no extra text:
          {
            "recommendations": [
              {
                "id": "profile_id_here",
                "reason": "2-3 sentence explanation of why this player is a great fit for this organization"
              }
            ]
          }`,

        sponsor: `You are an esports partnership AI for EliteGamerHub.
          Your job is to recommend the best organizations to a sponsor.
          
          THE SPONSOR:
          ${myContext}
          
          AVAILABLE ORGANIZATIONS:
          ${profilesContext}
          
          Task: Recommend the top 5 most suitable organizations for this sponsor to partner with.
          Consider: tournament activity, region, games focus, bio/mission alignment.
          
          Respond ONLY with valid JSON in this exact format, no extra text:
          {
            "recommendations": [
              {
                "id": "profile_id_here",
                "reason": "2-3 sentence explanation of why this organization is ideal for this sponsor"
              }
            ]
          }`,

        player: `You are an esports networking AI for EliteGamerHub.
          Your job is to recommend players a player should connect with.
          
          THE PLAYER:
          ${myContext}
          
          AVAILABLE PLAYERS:
          ${profilesContext}
          
          Task: Recommend the top 5 players this person should connect with.
          Consider: similar games, similar rank, same region, complementary stats.
          
          Respond ONLY with valid JSON in this exact format, no extra text:
          {
            "recommendations": [
              {
                "id": "profile_id_here",
                "reason": "2-3 sentence explanation of why these players should connect"
              }
            ]
          }`,
      };

      const prompt = promptMap[userType] || promptMap.player;

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Groq API error');
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';

      // Parse JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Invalid AI response format');

      const parsed = JSON.parse(jsonMatch[0]);
      const recs = parsed.recommendations || [];

      const reasonsMap = {};
      const ids = [];
      recs.forEach(r => {
        if (r.id && r.reason) {
          reasonsMap[r.id] = r.reason;
          ids.push(r.id);
        }
      });

      setAiReasons(reasonsMap);
      setRecommendedIds(ids);
      setAiDone(true);
      toast.success(`AI found ${ids.length} recommendations for you!`, {
        icon: '✨',
        style: { background: '#1e293b', color: '#fff', border: '1px solid #7c3aed' }
      });

    } catch (err) {
      console.error('Groq AI error:', err);
      toast.error(`AI error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  // ── Filter profiles ────────────────────────────────────────────────────────
  const filtered = allProfiles.filter(p => {
    const name = (p.username || p.full_name || '').toLowerCase();
    if (search && !name.includes(search.toLowerCase())) return false;
    if (filterRegion !== 'All' && p.region !== filterRegion) return false;
    if (filterRank !== 'All' && p.rank !== filterRank) return false;
    if (filterGame !== 'All' && !(p.games || []).includes(filterGame)) return false;
    return true;
  });

  // Sort: recommended ones first
  const sorted = [...filtered].sort((a, b) => {
    const aRec = recommendedIds.includes(a.id) ? 0 : 1;
    const bRec = recommendedIds.includes(b.id) ? 0 : 1;
    return aRec - bRec;
  });

  if (authLoading) return <LoadingScreen />;

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex">
      <Sidebar />

      <div className="flex-1 ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-slate-900/70 backdrop-blur-sm border-b border-slate-700/50 px-6 py-3.5 flex items-center gap-4">
          <div>
            <h1 className="text-base font-bold text-white">Scout {targetLabel}</h1>
            <p className="text-xs text-gray-500">
              {userType === 'organization' ? 'Find top players for your roster'
                : userType === 'sponsor' ? 'Discover organizations to partner with'
                : 'Connect with players like you'}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {/* AI Recommend Button */}
            <button
              onClick={fetchAIRecommendations}
              disabled={aiLoading || loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm font-bold transition-all disabled:opacity-50"
            >
              {aiLoading
                ? <><RefreshCw className="w-4 h-4 animate-spin" /> Analysing...</>
                : <><Sparkles className="w-4 h-4" /> AI Recommend</>
              }
            </button>
            <button onClick={fetchData}
              className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors"
              title="Refresh">
              <RefreshCw className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-5">

          {/* AI Banner when done */}
          {aiDone && recommendedIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 px-5 py-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <p className="text-sm text-purple-300 font-medium">
                  AI found <span className="text-white font-bold">{recommendedIds.length} recommended {targetLabel.toLowerCase()}</span> for you — shown at the top with purple highlights
                </p>
              </div>
              <button onClick={() => { setAiDone(false); setRecommendedIds([]); setAiReasons({}); }}
                className="p-1 hover:bg-purple-500/20 rounded-lg transition-colors flex-shrink-0">
                <X className="w-4 h-4 text-purple-400" />
              </button>
            </div>
          )}

          {/* Search + Filters */}
          <div className="card-gradient border border-slate-700/50 rounded-2xl p-4">
            <div className="flex flex-wrap gap-3 items-center">

              {/* Search */}
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Search ${targetLabel.toLowerCase()}...`}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm placeholder-gray-600 focus:border-blue-500/50 focus:outline-none"
                />
              </div>

              {/* Game filter — only for players */}
              {targetType === 'player' && (
                <div className="relative">
                  <select value={filterGame} onChange={e => setFilterGame(e.target.value)}
                    className="pl-3 pr-8 py-2.5 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none">
                    {GAMES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
              )}

              {/* Rank filter — only for players */}
              {targetType === 'player' && (
                <div className="relative">
                  <select value={filterRank} onChange={e => setFilterRank(e.target.value)}
                    className="pl-3 pr-8 py-2.5 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none">
                    {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
              )}

              {/* Region filter */}
              <div className="relative">
                <select value={filterRegion} onChange={e => setFilterRegion(e.target.value)}
                  className="pl-3 pr-8 py-2.5 bg-slate-800/60 border border-slate-600/50 rounded-xl text-white text-sm focus:border-blue-500/50 focus:outline-none appearance-none">
                  {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>

              {/* Clear filters */}
              {(search || filterGame !== 'All' || filterRegion !== 'All' || filterRank !== 'All') && (
                <button onClick={() => { setSearch(''); setFilterGame('All'); setFilterRegion('All'); setFilterRank('All'); }}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-600/50 text-gray-400 hover:text-white text-sm transition-colors">
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}

              <span className="ml-auto text-xs text-gray-500 flex-shrink-0">
                {sorted.length} {targetLabel.toLowerCase()} found
              </span>
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl flex items-center justify-center mb-4 border border-slate-700">
                <Search className="w-10 h-10 text-gray-600" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No {targetLabel} found</h3>
              <p className="text-gray-500 text-sm max-w-sm">
                {allProfiles.length === 0
                  ? `No ${targetLabel.toLowerCase()} have registered yet.`
                  : 'Try adjusting your search or filters.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sorted.map(p => {
                const isRec = recommendedIds.includes(p.id);
                const reason = aiReasons[p.id];
                if (targetType === 'player') return (
                  <PlayerCard key={p.id} profile={p}
                    stats={playerStats[p.id]}
                    aiReason={reason}
                    aiLoading={aiLoading && isRec}
                    isRecommended={isRec} />
                );
                if (targetType === 'organization') return (
                  <OrgCard key={p.id} profile={p}
                    tournamentCount={tournamentCounts[p.id]}
                    aiReason={reason}
                    aiLoading={aiLoading && isRec}
                    isRecommended={isRec} />
                );
                return (
                  <SponsorCard key={p.id} profile={p}
                    aiReason={reason}
                    aiLoading={aiLoading && isRec}
                    isRecommended={isRec} />
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}