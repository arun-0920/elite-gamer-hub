import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogIn, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Trophy, 
  Gamepad2, 
  Users, 
  Sparkles,
  Zap,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setIsLoading(true);
    try {
      const { success, error } = await login(formData.email, formData.password);
      
      if (success) {
        toast.success('Welcome back to EliteGamerHub!', {
          icon: '🎮',
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #3b82f6'
          }
        });
        navigate('/dashboard');
      } else {
        toast.error(error || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const gamingFeatures = [
    { icon: <Zap className="w-5 h-5" />, text: 'Instant Pro Scouting', color: 'from-blue-500 to-cyan-500' },
    { icon: <Trophy className="w-5 h-5" />, text: 'Exclusive Tournaments', color: 'from-purple-500 to-pink-500' },
    { icon: <Users className="w-5 h-5" />, text: '50K+ Gaming Network', color: 'from-green-500 to-emerald-500' },
    { icon: <Sparkles className="w-5 h-5" />, text: 'Career Growth Tools', color: 'from-orange-500 to-red-500' }
  ];

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="text-center mb-10 relative z-10">
        <Link to="/" className="inline-block group">
          <div className="flex items-center justify-center space-x-2 mb-3">
            <Gamepad2 className="w-10 h-10 text-blue-400 group-hover:text-purple-400 transition-colors" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Elite<span className="text-white">Gamer</span>Hub
            </h1>
          </div>
          <p className="text-lg text-gray-300 group-hover:text-white transition-colors">Join the Elite. Play Like a Pro.</p>
        </Link>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Left Column - Gaming Features */}
        <div className="space-y-6">
          <div className="card-gradient neon-border rounded-2xl p-8 transform hover:scale-[1.01] transition-transform duration-300">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                Level Up Your Career
              </h2>
            </div>
            
            <div className="space-y-4">
              {gamingFeatures.map((feature, index) => (
                <div 
                  key={`feature-${index}`} 
                  className="flex items-center space-x-4 p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800/70 transition-colors group"
                >
                  <div className={`p-3 bg-gradient-to-r ${feature.color} rounded-lg group-hover:scale-110 transition-transform`}>
                    {feature.icon}
                  </div>
                  <span className="text-lg font-medium text-gray-200">{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-slate-800/40 rounded-xl">
                <div className="text-3xl font-bold text-blue-400">50K+</div>
                <div className="text-sm text-gray-400">Active Gamers</div>
              </div>
              <div className="text-center p-4 bg-slate-800/40 rounded-xl">
                <div className="text-3xl font-bold text-purple-400">2K+</div>
                <div className="text-sm text-gray-400">Pro Teams</div>
              </div>
            </div>
          </div>

          {/* Testimonial */}
          <div className="card-gradient rounded-2xl p-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Users className="w-7 h-7 text-white" />
                </div>
              </div>
              <div>
                <p className="text-lg italic text-gray-300">
                  &quot;EliteGamerHub helped me connect with my dream team. Best decision I ever made!&quot;
                </p>
                <div className="flex items-center mt-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
                  <p className="font-semibold text-white">Alex Chen</p>
                  <span className="mx-2 text-gray-400">•</span>
                  <span className="text-sm text-purple-300">Pro Valorant Player</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Login Form */}
        <div className="card-gradient neon-border rounded-2xl p-8 transform hover:scale-[1.01] transition-transform duration-300">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full mb-4 glow">
              <LogIn className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back, Gamer</h2>
            <p className="text-gray-400">Sign in to continue your journey</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-gray-300 mb-3 flex items-center">
                <Mail className="w-4 h-4 mr-2 text-blue-400" />
                Email Address
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-5 py-4 pl-12 bg-slate-800/50 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition-all ${
                    errors.email ? 'border-red-500' : 'border-gray-700 hover:border-blue-500/50'
                  }`}
                  placeholder="gamer@elitehub.com"
                />
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
              </div>
              {errors.email && (
                <p className="text-red-400 text-sm mt-2 flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-gray-300 mb-3 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-purple-400" />
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-5 py-4 pl-12 bg-slate-800/50 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-500 transition-all ${
                    errors.password ? 'border-red-500' : 'border-gray-700 hover:border-purple-500/50'
                  }`}
                  placeholder="••••••••"
                />
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-sm mt-2 flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="w-5 h-5 appearance-none bg-slate-800 border-2 border-gray-700 rounded checked:bg-blue-500 checked:border-blue-500 transition-all cursor-pointer"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <svg className="w-3 h-3 text-white opacity-0 checked:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-gray-300 transition-colors">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors flex items-center group"
              >
                Forgot password?
                <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none glow-hover relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center justify-center">
                {isLoading ? (
                  <>
                    <div className="spinner w-5 h-5 mr-3" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </>
                )}
              </span>
            </button>

            {/* Sign Up Link */}
            <div className="text-center pt-6 border-t border-gray-800">
              <p className="text-gray-400">
                New to EliteGamerHub?{' '}
                <Link
                  to="/register"
                  className="font-bold text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center group"
                >
                  Create your pro account
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>
            </div>
          </form>

          {/* Demo Account */}
          <div className="mt-8 p-4 bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl border border-slate-700">
            <p className="text-sm font-medium text-gray-300 mb-2 flex items-center">
              <Zap className="w-4 h-4 mr-2 text-yellow-400" />
              Try Demo Account:
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="p-2 bg-slate-800/50 rounded">
                <div className="text-xs text-gray-400">Email</div>
                <div className="text-gray-300 font-mono">demo@elitegamerhub.com</div>
              </div>
              <div className="p-2 bg-slate-800/50 rounded">
                <div className="text-xs text-gray-400">Password</div>
                <div className="text-gray-300 font-mono">demo123</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-gray-500 text-sm relative z-10">
        <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
          <Link to="/about" className="hover:text-gray-300 transition-colors">About</Link>
          <span className="text-gray-600">•</span>
          <Link to="/teams" className="hover:text-gray-300 transition-colors">Teams</Link>
          <span className="text-gray-600">•</span>
          <Link to="/tournaments" className="hover:text-gray-300 transition-colors">Tournaments</Link>
          <span className="text-gray-600">•</span>
          <Link to="/contact" className="hover:text-gray-300 transition-colors">Contact</Link>
        </div>
        <p>© {new Date().getFullYear()} EliteGamerHub. All rights reserved. Made for gamers, by gamers.</p>
        <p className="mt-2 text-xs text-gray-600">
          By signing in, you agree to our{' '}
          <Link to="/terms" className="text-blue-400 hover:text-blue-300 transition-colors">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-blue-400 hover:text-blue-300 transition-colors">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;