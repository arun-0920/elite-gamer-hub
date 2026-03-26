import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { Toaster } from 'react-hot-toast'
import Register    from './pages/Register'
import Login       from './pages/Login'
import PlayerDashboard  from './pages/PlayerDashboard'
import OrgDashboard     from './pages/OrgDashboard'
import SponsorDashboard from './pages/SponsorDashboard'
import Profile     from './pages/Profile'
import Matches     from './pages/Matches'
import Tournaments from './pages/Tournaments'
import ScoutPlayers from './pages/ScoutPlayers'

const Spinner = () => (
  <div className="min-h-screen gaming-gradient flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-14 w-14 border-b-4 border-blue-500 mx-auto mb-4" />
      <p className="text-gray-400">Loading...</p>
    </div>
  </div>
)

// Routes to correct dashboard by user_type
function SmartDashboard() {
  const { profile, loading } = useAuth()
  if (loading) return <Spinner />
  const t = profile?.user_type || 'player'
  if (t === 'organization') return <OrgDashboard />
  if (t === 'sponsor')      return <SponsorDashboard />
  return <PlayerDashboard />
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

// Only players can access player-specific pages
function PlayerRoute({ children }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (profile && profile.user_type !== 'player') return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/register"    element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/login"       element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/dashboard"   element={<ProtectedRoute><SmartDashboard /></ProtectedRoute>} />
        <Route path="/profile"     element={<PlayerRoute><Profile /></PlayerRoute>} />
        <Route path="/matches"     element={<PlayerRoute><Matches /></PlayerRoute>} />
        <Route path="/tournaments" element={<ProtectedRoute><Tournaments /></ProtectedRoute>} />
        <Route path="/scout" element={<ProtectedRoute><ScoutPlayers /></ProtectedRoute>} />
        <Route path="/"            element={<Navigate to="/login" replace />} />
        <Route path="*"            element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}