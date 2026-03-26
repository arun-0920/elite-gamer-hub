import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, User, Trophy, Target, Users, Search,
  MessageSquare, BarChart2, Settings, LogOut, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'

const soon = (msg) => toast(msg, { icon: '🚧', style: { background: '#1e293b', color: '#fff' } })

const NavItem = ({ icon, label, to, badge, onClick }) => {
  const location = useLocation()
  const active = to ? location.pathname === to : false
  const base = `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group w-full`
  const activeClass = `bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-white`
  const inactiveClass = `text-gray-400 hover:text-white hover:bg-slate-800/60 border border-transparent`

  const content = (
    <>
      <span className={`p-1.5 rounded-lg ${active ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-slate-700/60 group-hover:bg-slate-700'} transition-all flex-shrink-0`}>
        {icon}
      </span>
      <span className="flex-1 text-left">{label}</span>
      {badge && <span className="px-2 py-0.5 text-xs font-bold bg-pink-500 text-white rounded-full">{badge}</span>}
      {active && <ChevronRight className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
    </>
  )

  if (onClick) return <button onClick={onClick} className={`${base} ${active ? activeClass : inactiveClass}`}>{content}</button>
  return <Link to={to} className={`${base} ${active ? activeClass : inactiveClass}`}>{content}</Link>
}

export default function Sidebar() {
  const { user, profile, logout } = useAuth()
  const username = profile?.username || user?.email?.split('@')[0] || 'Gamer'
  const userType = profile?.user_type || 'player'
  const isPlayer  = userType === 'player'
  const isOrg     = userType === 'organization'
  const isSponsor = userType === 'sponsor'

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col border-r border-slate-700/50 bg-slate-900/40 backdrop-blur-sm fixed h-full z-20">
      {/* Logo */}
      <div className="p-5 border-b border-slate-700/50">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl group-hover:scale-105 transition-transform">
            <Target className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold">
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Elite</span>
            <span className="text-white">Gamer</span>
            <span className="text-pink-400">Hub</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">

        {/* ── PLAYER NAV ── */}
        {isPlayer && <>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-2">Main</p>
          <NavItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard"  to="/dashboard" />
          <NavItem icon={<User className="w-4 h-4" />}           label="My Profile"  to="/profile" />
          <NavItem icon={<Target className="w-4 h-4" />}         label="My Matches"  to="/matches" />
          <NavItem icon={<Trophy className="w-4 h-4" />}         label="Tournaments" to="/tournaments" />

          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-4">Community</p>
          <NavItem icon={<Search className="w-4 h-4" />}           label="Scout Players"  to="/scout" badge="New" />
          <NavItem icon={<Users className="w-4 h-4" />}            label="Teams"          onClick={() => soon('Teams — coming soon! 👥')} />
          <NavItem icon={<BarChart2 className="w-4 h-4" />}        label="Leaderboard"    onClick={() => soon('Leaderboard — coming soon! 📊')} />
          <NavItem icon={<MessageSquare className="w-4 h-4" />}    label="Messages"       onClick={() => soon('Messages — coming soon! 💬')} />
        </>}

        {/* ── ORGANIZATION NAV ── */}
        {isOrg && <>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-2">Main</p>
          <NavItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard"    to="/dashboard" />
          <NavItem icon={<Trophy className="w-4 h-4" />}         label="Tournaments"   to="/tournaments" />

          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-4">Recruitment</p>
          <NavItem icon={<Search className="w-4 h-4" />}         label="Scout Players" to="/scout" badge="New" />
          <NavItem icon={<Users className="w-4 h-4" />}          label="My Roster"     onClick={() => soon('Roster — coming soon! 👥')} />
          <NavItem icon={<MessageSquare className="w-4 h-4" />}  label="Messages"      onClick={() => soon('Messages — coming soon! 💬')} />
          <NavItem icon={<BarChart2 className="w-4 h-4" />}      label="Leaderboard"   onClick={() => soon('Leaderboard — coming soon! 📊')} />
        </>}

        {/* ── SPONSOR NAV ── */}
        {isSponsor && <>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-2">Main</p>
          <NavItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard"     to="/dashboard" />

          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-4">Discovery</p>
          <NavItem icon={<Search className="w-4 h-4" />}          label="Scout Orgs"    to="/scout" badge="New" />
          <NavItem icon={<Trophy className="w-4 h-4" />}          label="Tournaments"   to="/tournaments" />
          <NavItem icon={<MessageSquare className="w-4 h-4" />}   label="Messages"      onClick={() => soon('Messages — coming soon! 💬')} />
          <NavItem icon={<BarChart2 className="w-4 h-4" />}       label="Analytics"     onClick={() => soon('Analytics — coming soon! 📊')} />
        </>}

        {/* ── ACCOUNT (all types) ── */}
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 pb-1 pt-4">Account</p>
        <NavItem icon={<Settings className="w-4 h-4" />} label="Settings"  onClick={() => soon('Settings — coming soon! ⚙️')} />
        <NavItem icon={<LogOut className="w-4 h-4" />}   label="Sign Out"  onClick={logout} />
      </nav>

      {/* User pill */}
      <div className="p-3 border-t border-slate-700/50">
        <Link to={isPlayer ? '/profile' : '/dashboard'}
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/60 transition-colors">
          <div className="relative flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-sm text-white">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white truncate">{username}</div>
            <div className="text-xs text-gray-500 capitalize">⚡ {userType}</div>
          </div>
        </Link>
      </div>
    </aside>
  )
}