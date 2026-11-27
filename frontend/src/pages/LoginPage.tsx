import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Logo } from '../components/common/Logo';
import { NoticeBanner } from '../components/feedback/NoticeBanner';
import { 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Award, 
  ShieldCheck, 
  Globe, 
  HelpCircle,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  Briefcase
} from 'lucide-react';
import '../styles/login-slider.css';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register, loginRoleReal, isLoading, error, clearError } = useAuth();

  // Sliding active state: false = Sign In view, true = Sign Up view
  const [isActive, setIsActive] = useState(false);

  // Sign In Form State - empty by default so user can enter any email/password freely
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpEmployeeId, setSignUpEmployeeId] = useState('');
  const [signUpDepartment, setSignUpDepartment] = useState('');
  const [signUpRole, setSignUpRole] = useState<'officer' | 'driver'>('officer');
  
  // Registration Waiting for Approval State
  const [registrationNotice, setRegistrationNotice] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!email.trim()) {
      setLocalError('Please enter your municipal email address.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    try {
      const loggedUser = await login({ email, password });
      if (loggedUser?.role === 'driver') {
        navigate('/driver/portal');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.warn('Login attempt:', err.message);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();
    setRegistrationNotice(null);

    if (!signUpName.trim() || !signUpEmail.trim() || !signUpPassword) {
      setLocalError('Please complete all mandatory fields.');
      return;
    }

    try {
      const res = await register({
        full_name: signUpName.trim(),
        email: signUpEmail.trim(),
        password: signUpPassword,
        role: signUpRole,
        department: signUpDepartment.trim() || (signUpRole === 'officer' ? 'Ward Fleet Operations' : 'Solid Waste Management Fleet'),
        phone: signUpPhone.trim() || undefined,
        employee_id: signUpEmployeeId.trim() || undefined,
      });

      // Requirement 1: Do NOT redirect. Show waiting for approval notice!
      setRegistrationNotice({
        message: 'Registration successful. Your account is waiting for Admin approval.',
        details: `Your account request for ${res.user.full_name} (${signUpRole === 'officer' ? 'Fleet Officer' : 'Vehicle Driver'}) has been registered with status: PENDING APPROVAL. You will be able to log in once approved by the Municipal Administrator.`,
      });

      // Clear sensitive inputs
      setSignUpPassword('');
    } catch (err: any) {
      setLocalError(err.message || 'Registration could not be completed.');
    }
  };

  const handleQuickDemoRole = async (role: 'admin' | 'officer' | 'driver1' | 'driver2') => {
    clearError();
    const loggedUser = await loginRoleReal(role);
    if (loggedUser?.role === 'driver' || role.startsWith('driver')) {
      navigate('/driver/portal');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-slider-wrapper">
      {/* Background Soft Blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Brand Banner */}
      <div className="mb-4 text-center z-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-semibold mb-2 shadow-sm">
          <Award className="w-3.5 h-3.5 text-blue-600" />
          <span>SFIC Gujarat 2026 • Problem Statement PS000169</span>
        </div>
      </div>

      {/* Main Sliding Double-Panel Container */}
      <div className={`auth-container ${isActive ? 'active' : ''}`} id="container">
        
        {/* ==================== SIGN UP FORM PANEL ==================== */}
        <div className="form-container sign-up-panel">
          <form onSubmit={handleSignUpSubmit} className="auth-form overflow-y-auto py-6">
            <div className="mb-1">
              <Logo size="sm" variant="dark" showTagline={false} />
            </div>
            <h1>Create Account</h1>
            
            {/* Department Quick Badges */}
            <div className="auth-social-icons">
              <button 
                type="button" 
                title="Fleet Operations Officer" 
                onClick={() => setSignUpRole('officer')}
                className={signUpRole === 'officer' ? '!bg-blue-100 !border-blue-400' : ''}
              >
                <ShieldCheck className="w-4 h-4 text-blue-600" />
              </button>
              <button 
                type="button" 
                title="Vehicle Driver" 
                onClick={() => setSignUpRole('driver')}
                className={signUpRole === 'driver' ? '!bg-emerald-100 !border-emerald-400' : ''}
              >
                <Truck className="w-4 h-4 text-emerald-600" />
              </button>
              <button type="button" title="State e-Governance" onClick={() => alert('AMC Smart City Mission Gujarat')}>
                <Globe className="w-4 h-4 text-indigo-600" />
              </button>
              <button type="button" title="AMC Help Desk" onClick={() => alert('Support: 02692-226800')}>
                <HelpCircle className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <span>Municipal Staff & Driver Registration</span>

            {/* Error notice */}
            {localError && isActive && (
              <div className="w-full my-2 text-left">
                <NoticeBanner
                  type="warning"
                  title="Notice"
                  message={localError}
                />
              </div>
            )}

            {/* Registration Success Waiting Notice (Requirement 1) */}
            {registrationNotice ? (
              <div className="w-full my-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left shadow-sm">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-900 leading-snug">
                      {registrationNotice.message}
                    </h4>
                    <p className="text-xs text-amber-700 mt-1.5 leading-relaxed">
                      {registrationNotice.details}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setRegistrationNotice(null);
                        setIsActive(false);
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="auth-input-group mt-2">
                  <span className="auth-input-icon">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Full Name / Officer Name"
                    className="auth-input"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="Official Email Address"
                    className="auth-input"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 w-full">
                  <div className="auth-input-group">
                    <span className="auth-input-icon">
                      <Phone className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      placeholder="Phone (+91)"
                      className="auth-input !pl-9"
                      value={signUpPhone}
                      onChange={(e) => setSignUpPhone(e.target.value)}
                    />
                  </div>
                  <div className="auth-input-group">
                    <span className="auth-input-icon">
                      <Briefcase className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      placeholder="Employee ID"
                      className="auth-input !pl-9"
                      value={signUpEmployeeId}
                      onChange={(e) => setSignUpEmployeeId(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Department (e.g. Ward 4 Fleet / Sanitation)"
                    className="auth-input"
                    value={signUpDepartment}
                    onChange={(e) => setSignUpDepartment(e.target.value)}
                  />
                </div>

                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="Create Password (min 6 chars)"
                    className="auth-input"
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    required
                  />
                </div>

                {/* Role Selector: Only Officer or Driver (Never Admin) */}
                <div className="w-full mt-2">
                  <span className="block text-[11px] font-semibold text-slate-500 mb-1 text-left">
                    Select Your Operational Role:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpRole('officer')}
                      className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                        signUpRole === 'officer' 
                          ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Fleet Officer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignUpRole('driver')}
                      className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                        signUpRole === 'driver' 
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Vehicle Driver</span>
                    </button>
                  </div>
                </div>

                <button type="submit" className="auth-btn-primary" disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Register for Approval'}
                </button>
              </>
            )}

            {/* Mobile switch trigger */}
            <div className="mt-3 md:hidden">
              <span className="text-xs text-slate-500">Already registered? </span>
              <button 
                type="button" 
                onClick={() => setIsActive(false)}
                className="text-xs font-bold text-blue-600 underline"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>

        {/* ==================== SIGN IN FORM PANEL ==================== */}
        <div className="form-container sign-in-panel">
          <form onSubmit={handleSignInSubmit} className="auth-form overflow-y-auto py-6">
            <div className="mb-1">
              <Logo size="sm" variant="dark" showTagline={false} />
            </div>
            <h1>Sign In</h1>

            {/* Department Quick Badges */}
            <div className="auth-social-icons">
              <button 
                type="button" 
                title="AMC Commissioner (Admin)"
                onClick={() => {
                  setEmail('admin@civictrack.amc.gov.in');
                  setPassword('Admin@AMC2026!');
                }}
              >
                <ShieldCheck className="w-4 h-4 text-blue-600" />
              </button>
              <button 
                type="button" 
                title="Fleet Division Officer"
                onClick={() => {
                  setEmail('officer@civictrack.amc.gov.in');
                  setPassword('CivicTrack@2026');
                }}
              >
                <Globe className="w-4 h-4 text-emerald-600" />
              </button>
              <button 
                type="button" 
                title="Municipal Driver"
                onClick={() => {
                  setEmail('driver@civictrack.amc.gov.in');
                  setPassword('Driver@2026');
                }}
              >
                <Truck className="w-4 h-4 text-sky-600" />
              </button>
              <button 
                type="button" 
                title="Help & Support"
                onClick={() => alert('AMC Fleet Management Helpline: 02692-226800')}
              >
                <HelpCircle className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <span>Sign in with Email & Password</span>

            {/* Pending or Rejection Feedback Notice (Requirement 1) */}
            {(error || localError) && !isActive && (
              <div className="w-full my-2 text-left">
                <NoticeBanner
                  type="warning"
                  title={
                    (error && error.includes('waiting for Admin approval'))
                      ? 'Approval Pending'
                      : (error && error.includes('rejected'))
                      ? 'Account Rejected'
                      : 'Authentication Notice'
                  }
                  message={localError || error || ''}
                />
              </div>
            )}

            <div className="auth-input-group mt-3">
              <span className="auth-input-icon">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="Enter Official E-mail"
                className="auth-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-input-group">
              <span className="auth-input-icon">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter Password"
                className="auth-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="w-full flex justify-end mt-1">
              <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Please contact AMC IT division (admin@civictrack.amc.gov.in) to reset municipal account credentials.'); }}>
                Forget Password?
              </a>
            </div>

            <button type="submit" className="auth-btn-primary" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>

            {/* Quick Demo Test Account Selector */}
            <div className="w-full mt-3 pt-2.5 border-t border-slate-100">
              <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5 text-center tracking-wider">
                Quick Role Demo (Live Backend Authentication)
              </span>
              <div className="grid grid-cols-4 gap-1.5 px-1">
                <button
                  type="button"
                  onClick={() => handleQuickDemoRole('admin')}
                  className="auth-role-pill !text-[11px] !py-1.5 font-semibold text-slate-700 hover:text-blue-700 hover:border-blue-300"
                  title="Central Admin (Dr. Rajesh Patel)"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoRole('officer')}
                  className="auth-role-pill !text-[11px] !py-1.5 font-semibold text-slate-700 hover:text-blue-700 hover:border-blue-300"
                  title="Fleet Officer (Alisha Nicholls)"
                >
                  Officer
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoRole('driver1')}
                  className="auth-role-pill !text-[11px] !py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                  title="Driver 1: Mahesh V. Parmar (Active Assignment)"
                >
                  Driver 1
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoRole('driver2')}
                  className="auth-role-pill !text-[11px] !py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                  title="Driver 2: Mahesh Vaghela (Bakrol Route)"
                >
                  Driver 2
                </button>
              </div>
            </div>

            {/* Mobile switch trigger */}
            <div className="mt-2 md:hidden">
              <span className="text-xs text-slate-500">Need an account? </span>
              <button 
                type="button" 
                onClick={() => setIsActive(true)}
                className="text-xs font-bold text-blue-600 underline"
              >
                Sign Up
              </button>
            </div>
          </form>
        </div>

        {/* ==================== SLIDING TOGGLE CURTAIN ==================== */}
        <div className="auth-toggle-container">
          <div className="auth-toggle">
            
            {/* Toggle Left: Visible when container is ACTIVE (viewing Sign Up) */}
            <div className="auth-toggle-panel auth-toggle-left">
              <h1>Welcome Back!</h1>
              <p>
                To monitor municipal fleet movements and check your approved vehicle duties, please sign in with your authorized account.
              </p>
              <button 
                type="button"
                className="auth-btn-ghost" 
                id="login"
                onClick={() => setIsActive(false)}
              >
                Sign In
              </button>
            </div>

            {/* Toggle Right: Visible when container is INACTIVE (viewing Sign In) */}
            <div className="auth-toggle-panel auth-toggle-right">
              <h1>CivicTrack</h1>
              <p>
                Smarter Tracking. Smarter Cities.<br />
                Smart Municipal Fleet Management System for Anand Municipal Corporation.
              </p>
              <button 
                type="button"
                className="auth-btn-ghost" 
                id="register"
                onClick={() => setIsActive(true)}
              >
                Sign Up
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* Footer Attribution */}
      <div className="mt-4 text-center text-xs text-slate-500 font-medium z-10">
        CivicTrack • Team <span className="font-bold text-slate-700">ATMIYA</span> • Anand Municipal Corporation
      </div>
    </div>
  );
};
