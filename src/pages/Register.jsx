import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus, Mail, Lock, User, Eye, EyeOff, Trophy,
  Gamepad2, Users, Award, Check, Shield, Target,
  ChevronRight, Building2, Globe, Gem, Briefcase
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── User type definitions ────────────────────────────────────────────────────
const USER_TYPES = [
  {
    id: 'player',
    label: 'Player',
    description: 'Showcase your skills and get discovered',
    icon: <Gamepad2 className="w-6 h-6" />,
    color: 'from-blue-500 to-cyan-500',
    fields: [
      { name: 'username', label: 'Gamertag/Username', placeholder: 'ProGamer123', icon: <User className="w-5 h-5" />, type: 'text', maxLength: 20, accentColor: 'blue' },
      { name: 'email', label: 'Email Address', placeholder: 'pro.gamer@elitehub.com', icon: <Mail className="w-5 h-5" />, type: 'email', accentColor: 'purple' },
      { name: 'password', label: 'Password', placeholder: 'Create a strong password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'pink' },
      { name: 'confirmPassword', label: 'Confirm Password', placeholder: 'Re-enter your password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'green' },
    ],
    hint: 'Your gamertag will be your public identity on EliteGamerHub.',
  },
  {
    id: 'organization',
    label: 'Organization',
    description: 'Find and recruit top talent',
    icon: <Users className="w-6 h-6" />,
    color: 'from-purple-500 to-pink-500',
    fields: [
      { name: 'username', label: 'Organization Name', placeholder: 'Team Nexus Esports', icon: <Building2 className="w-5 h-5" />, type: 'text', maxLength: 40, accentColor: 'purple' },
      { name: 'website', label: 'Website', placeholder: 'https://yourorg.com', icon: <Globe className="w-5 h-5" />, type: 'url', accentColor: 'blue', optional: true },
      { name: 'email', label: 'Official Email', placeholder: 'contact@yourorg.com', icon: <Mail className="w-5 h-5" />, type: 'email', accentColor: 'pink' },
      { name: 'password', label: 'Password', placeholder: 'Create a strong password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'purple' },
      { name: 'confirmPassword', label: 'Confirm Password', placeholder: 'Re-enter your password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'green' },
    ],
    hint: 'Your organization will be able to post positions and recruit players.',
  },
  {
    id: 'sponsor',
    label: 'Sponsor',
    description: 'Support the esports ecosystem',
    icon: <Award className="w-6 h-6" />,
    color: 'from-yellow-500 to-orange-500',
    fields: [
      { name: 'username', label: 'Company Name', placeholder: 'Acme Corporation', icon: <Gem className="w-5 h-5" />, type: 'text', maxLength: 40, accentColor: 'yellow' },
      { name: 'industry', label: 'Industry', placeholder: 'e.g. Gaming Hardware, Energy Drinks', icon: <Briefcase className="w-5 h-5" />, type: 'text', accentColor: 'orange', optional: true },
      { name: 'email', label: 'Business Email', placeholder: 'sponsorship@company.com', icon: <Mail className="w-5 h-5" />, type: 'email', accentColor: 'yellow' },
      { name: 'password', label: 'Password', placeholder: 'Create a strong password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'orange' },
      { name: 'confirmPassword', label: 'Confirm Password', placeholder: 'Re-enter your password', icon: <Lock className="w-5 h-5" />, type: 'password', accentColor: 'green' },
    ],
    hint: 'Your company will be able to post campaigns and contact streamers & teams.',
  },
];

const ACCENT_CLASSES = {
  blue:   { ring: 'focus:ring-blue-500',   border: 'hover:border-blue-500/50',   icon: 'text-blue-400'   },
  purple: { ring: 'focus:ring-purple-500', border: 'hover:border-purple-500/50', icon: 'text-purple-400' },
  pink:   { ring: 'focus:ring-pink-500',   border: 'hover:border-pink-500/50',   icon: 'text-pink-400'   },
  green:  { ring: 'focus:ring-green-500',  border: 'hover:border-green-500/50',  icon: 'text-green-400'  },
  yellow: { ring: 'focus:ring-yellow-500', border: 'hover:border-yellow-500/50', icon: 'text-yellow-400' },
  orange: { ring: 'focus:ring-orange-500', border: 'hover:border-orange-500/50', icon: 'text-orange-400' },
};

const gamingStats = [
  { label: 'Professional Gamers', value: '50K+', color: 'text-blue-400' },
  { label: 'Esports Teams',       value: '2K+',  color: 'text-purple-400' },
  { label: 'Monthly Tournaments', value: '500+', color: 'text-pink-400' },
  { label: 'Success Stories',     value: '10K+', color: 'text-green-400' },
];

// ─── REGISTER PAGE ────────────────────────────────────────────────────────────
const Register = () => {
  const [selectedType, setSelectedType] = useState('player');
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', confirmPassword: '',
    website: '', industry: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const currentType = USER_TYPES.find(t => t.id === selectedType);

  // Switch type — clear errors, keep email/password
  const handleTypeChange = (typeId) => {
    setSelectedType(typeId);
    setErrors({});
    setFormData(prev => ({ ...prev, username: '', website: '', industry: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      const label = selectedType === 'player' ? 'Gamertag' : selectedType === 'organization' ? 'Organization name' : 'Company name';
      newErrors.username = `${label} is required`;
    } else if (formData.username.length < 2) {
      newErrors.username = 'Must be at least 2 characters';
    }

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

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the Terms of Service';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) { toast.error('Please fix the errors in the form'); return; }

    setIsLoading(true);
    try {
      const { success, error } = await register(
        formData.email,
        formData.password,
        formData.username,
        selectedType
      );

      if (success) {
        const messages = {
          player: '🎮 Welcome to EliteGamerHub! Your journey begins now.',
          organization: '🏢 Organization registered! Start recruiting top talent.',
          sponsor: '💎 Welcome aboard! Start building your esports campaigns.',
        };
        toast.success(messages[selectedType], {
          style: { background: '#1e293b', color: '#fff', border: '1px solid #3b82f6' },
          duration: 4000,
        });
        navigate('/dashboard');
      } else {
        toast.error(error || 'Registration failed. Please try again.');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const renderField = (field) => {
    const accent = ACCENT_CLASSES[field.accentColor] || ACCENT_CLASSES.blue;
    const isPass = field.type === 'password';
    const showVal = field.name === 'password' ? showPassword : showConfirmPassword;
    const hasError = !!errors[field.name];

    return (
      <div key={field.name} className="space-y-1.5">
        <label className="block text-sm font-semibold text-gray-300">
          <span className="flex items-center gap-2">
            <span className={accent.icon}>{field.icon}</span>
            {field.label}
            {field.optional && <span className="text-xs text-gray-500 font-normal ml-1">(optional)</span>}
          </span>
        </label>
        <div className="relative">
          <input
            type={isPass ? (showVal ? 'text' : 'password') : field.type}
            name={field.name}
            value={formData[field.name] || ''}
            onChange={handleChange}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            className={`w-full px-5 py-4 pl-12 bg-slate-800/50 border rounded-xl ${accent.ring} focus:ring-2 focus:border-transparent text-white placeholder-gray-500 transition-all ${hasError ? 'border-red-500' : `border-gray-700 ${accent.border}`}`}
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            {field.icon}
          </span>
          {field.maxLength && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500">
              {field.maxLength - (formData[field.name]?.length || 0)}
            </span>
          )}
          {isPass && (
            <button
              type="button"
              onClick={() => field.name === 'password' ? setShowPassword(!showPassword) : setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showVal ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          )}
        </div>
        {hasError && (
          <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" />
            {errors[field.name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen gaming-gradient text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-pink-500/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="text-center mb-10 relative z-10">
        <Link to="/" className="inline-block group">
          <div className="flex items-center justify-center space-x-2 mb-3">
            <Target className="w-12 h-12 text-blue-400 group-hover:rotate-12 transition-transform" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Elite<span className="text-white">Gamer</span>Hub
            </h1>
          </div>
          <p className="text-xl text-gray-300">Join the Elite. Dominate the Game.</p>
        </Link>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">

        {/* ── LEFT: Stats + Type Selector ── */}
        <div className="space-y-8">
          <div className="card-gradient neon-border rounded-2xl p-8">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                Why Join EliteGamerHub?
              </h2>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {gamingStats.map((stat, i) => (
                <div key={i} className="p-6 bg-slate-800/40 rounded-xl hover:bg-slate-800/60 transition-colors group">
                  <div className={`text-4xl font-bold ${stat.color} mb-2 group-hover:scale-110 transition-transform`}>{stat.value}</div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Type selector */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Choose Your Path:</h3>
              <div className="space-y-3">
                {USER_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleTypeChange(type.id)}
                    className={`w-full flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all ${
                      selectedType === type.id
                        ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-2 border-blue-500/50'
                        : 'bg-slate-800/40 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <div className={`p-3 bg-gradient-to-r ${type.color} rounded-lg`}>{type.icon}</div>
                    <div className="flex-1 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white">{type.label}</h4>
                        {selectedType === type.id && (
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{type.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Security badge */}
            <div className="p-4 bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl border border-slate-700 flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-white">Secure & Verified</h4>
                <p className="text-sm text-gray-400">Your data is encrypted and protected</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Dynamic Form ── */}
        <div className="card-gradient neon-border rounded-2xl p-8">
          {/* Form header — changes per type - FIXED ALIGNMENT */}
          <div className="text-center mb-8">
            {/* Large Icon - Properly centered */}
            <div className="flex justify-center mb-4">
              <div className={`inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r ${currentType.color} rounded-full mb-0 glow relative`}>
                {React.cloneElement(currentType.icon, { className: "w-10 h-10 text-white" })}
              </div>
            </div>
            
            {/* Title */}
            <h2 className="text-3xl font-bold text-white mb-2">
              {selectedType === 'player' && 'Create Your Pro Profile'}
              {selectedType === 'organization' && 'Register Your Organization'}
              {selectedType === 'sponsor' && 'Join as a Sponsor'}
            </h2>
            
            {/* Hint text */}
            <p className="text-gray-400 mb-4 max-w-md mx-auto">
              {currentType.hint}
            </p>

            {/* Account Type Pill - Properly centered and aligned */}
            <div className="flex justify-center">
              <div className={`inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r ${currentType.color} rounded-full`}>
                {React.cloneElement(currentType.icon, { className: "w-4 h-4 text-white" })}
                <span className="text-white text-sm font-bold">{currentType.label} Account</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Render fields dynamically based on selected type */}
            {currentType.fields.map(field => renderField(field))}

            {/* Password strength bar — for ALL user types (as shown in screenshot) */}
            <div className="p-4 bg-slate-800/40 rounded-xl">
              <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" /> Password Strength
              </h4>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((formData.password.length / 12) * 100, 100)}%` }}
                />
              </div>
              
              {/* Password requirements checklist - as shown in your screenshot */}
              <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                <div className={`flex items-center gap-1.5 ${formData.password.length >= 6 ? 'text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${formData.password.length >= 6 ? 'bg-green-400' : 'bg-gray-500'}`} />
                  <span>At least 6 characters</span>
                </div>
                <div className={`flex items-center gap-1.5 ${/[a-zA-Z]/.test(formData.password) && /[0-9]/.test(formData.password) ? 'text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${/[a-zA-Z]/.test(formData.password) && /[0-9]/.test(formData.password) ? 'bg-green-400' : 'bg-gray-500'}`} />
                  <span>Letters and numbers</span>
                </div>
                <div className={`flex items-center gap-1.5 ${/[!@#$%^&*]/.test(formData.password) ? 'text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${/[!@#$%^&*]/.test(formData.password) ? 'bg-green-400' : 'bg-gray-500'}`} />
                  <span>Special characters (optional)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${/[A-Z]/.test(formData.password) ? 'text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${/[A-Z]/.test(formData.password) ? 'bg-green-400' : 'bg-gray-500'}`} />
                  <span>Uppercase letters (optional)</span>
                </div>
              </div>
              
              {/* Weak to Strong indicator */}
              <div className="flex justify-between text-xs text-gray-400 mt-3 pt-2 border-t border-gray-700">
                <span>Weak</span>
                <span>Strong</span>
              </div>
            </div>

            {/* Terms */}
            <div className="pt-2">
              <label className="flex items-start space-x-3 cursor-pointer group">
                <div className="relative flex-shrink-0 mt-0.5">
                  <input 
                    type="checkbox" 
                    checked={agreedToTerms}
                    onChange={e => setAgreedToTerms(e.target.checked)}
                    className="w-5 h-5 appearance-none bg-slate-800 border-2 border-gray-700 rounded checked:bg-blue-500 checked:border-blue-500 transition-all cursor-pointer" 
                  />
                  {agreedToTerms && (
                    <Check className="absolute inset-0 m-auto w-3 h-3 text-white pointer-events-none" />
                  )}
                </div>
                <div>
                  <span className="text-gray-300 text-sm">
                    I agree to the{' '}
                    <Link to="/terms" className="text-blue-400 hover:text-blue-300 font-medium">Terms of Service</Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="text-blue-400 hover:text-blue-300 font-medium">Privacy Policy</Link>
                  </span>
                  {errors.terms && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full" />{errors.terms}
                    </p>
                  )}
                </div>
              </label>
            </div>

            {/* Submit button */}
            <button 
              type="submit" 
              disabled={isLoading || !agreedToTerms}
              className={`w-full py-4 px-6 bg-gradient-to-r ${currentType.color} hover:opacity-90 text-white font-bold rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none glow-hover`}
            >
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <><div className="spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account...</>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    {selectedType === 'player' && 'Start My Journey'}
                    {selectedType === 'organization' && 'Register Organization'}
                    {selectedType === 'sponsor' && 'Join as Sponsor'}
                  </>
                )}
              </span>
            </button>

            {/* Login link */}
            <div className="text-center pt-4 border-t border-gray-800">
              <p className="text-gray-400 text-sm">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-purple-400 hover:text-purple-300 transition-colors inline-flex items-center gap-1 group">
                  Sign in to continue
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-gray-500 text-sm relative z-10">
        <p>© {new Date().getFullYear()} EliteGamerHub. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Register;