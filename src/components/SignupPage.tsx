import React, { useState } from 'react';

// ── Password Strength Helper ─────────────────────────────────────────────────

const getStrength = (p: string): number => {
  let s = 0;
  if (p.length >= 8)          s++;
  if (/[A-Z]/.test(p))        s++;
  if (/[0-9]/.test(p))        s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthColor = ['', 'bg-red-400', 'bg-yellow-400', 'bg-blue-400', 'bg-emerald-500'];
const strengthText  = ['', 'text-red-400', 'text-yellow-500', 'text-blue-500', 'text-emerald-500'];

const PasswordStrength: React.FC<{ password: string }> = ({ password }) => {
  if (!password) return null;
  const s = getStrength(password);
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= s ? strengthColor[s] : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-semibold ${strengthText[s]}`}>{strengthLabel[s]}</p>
    </div>
  );
};

// ── Eye Toggle ───────────────────────────────────────────────────────────────

const EyeIcon: React.FC<{ show: boolean; toggle: () => void }> = ({ show, toggle }) => (
  <button type="button" onClick={toggle} className="text-gray-400 hover:text-gray-600 transition-colors">
    {show ? (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
      </svg>
    ) : (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    )}
  </button>
);

// ── Spinner ──────────────────────────────────────────────────────────────────

const Spinner = () => (
  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin-slow" />
);

// ── Props ────────────────────────────────────────────────────────────────────

interface SignUpPageProps {
  onBackToLogin: () => void;
}

// ── Main Component ───────────────────────────────────────────────────────────

type SignUpStep = 'form' | 'success';

const SignUpPage: React.FC<SignUpPageProps> = ({ onBackToLogin }) => {
  const [signUpStep, setSignUpStep] = useState<SignUpStep>('form');

  const [username, setUsername] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');

  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [errors,   setErrors]   = useState<Record<string, string>>({});
  const [loading,  setLoading]  = useState(false);
  const [shaking,  setShaking]  = useState(false);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!username.trim())                              e.username = 'Username is required';
    else if (username.length < 3)                      e.username = 'At least 3 characters required';
    if (!email.trim())                                 e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address';
    if (!password)                                     e.password = 'Password is required';
    else if (password.length < 8)                      e.password = 'At least 8 characters required';
    else if (getStrength(password) < 2)                e.password = 'Password is too weak';
    if (!confirm)                                      e.confirm = 'Please confirm your password';
    else if (confirm !== password)                     e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      return;
    }
    setErrors({});
    setLoading(true);
    // Replace this with your real API call
    setTimeout(() => { setLoading(false); setSignUpStep('success'); }, 1500);
  };

  const clearError = (field: string) =>
    setErrors(prev => ({ ...prev, [field]: '' }));

  // ── Field Component ────────────────────────────────────────────────────────
  const Field = ({
    label, id, type, value, onChange, placeholder, error, icon, right,
  }: {
    label: string; id: string; type: string; value: string;
    onChange: (v: string) => void; placeholder: string;
    error?: string; icon: React.ReactNode; right?: React.ReactNode;
  }) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          {icon}
        </span>
        <input
          id={id} type={type} value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-12 ${right ? 'pr-12' : 'pr-4'} py-3.5 rounded-2xl border-2 text-gray-900
            placeholder-gray-400 bg-gray-50 text-[15px] outline-none transition-all duration-200
            ${error
              ? 'border-red-400 focus:border-red-500 bg-red-50/30'
              : 'border-gray-200 focus:border-purple-500 focus:bg-white focus:shadow-lg focus:shadow-purple-100/50'
            }`}
        />
        {right && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2">{right}</span>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1.5 font-medium">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#f3e8ff 0%,#fce7f3 40%,#e0f2fe 75%,#f0fdf4 100%)' }}
    >
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-violet-200/50 blur-3xl animate-blob" />
        <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-cyan-200/50 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full bg-pink-200/40 blur-3xl animate-blob animation-delay-4000" />
        <div className="absolute inset-0"
          style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.025) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      {/* Card */}
      <div key={signUpStep} className="animate-fadeUp relative w-full max-w-md z-10">
        <div
          className="bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/70 p-8 sm:p-10 overflow-hidden"
          style={{ boxShadow: '0 24px 64px rgba(168,85,247,0.15), 0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50/40 to-transparent rounded-3xl pointer-events-none" />

          <div className="relative">

            {/* ══════════ SIGN UP FORM ══════════ */}
            {signUpStep === 'form' && (
              <>
                {/* Back button */}
                <button
                  onClick={onBackToLogin}
                  className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 transition-colors mb-6"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Login
                </button>

                {/* Avatar */}
                <div className="flex justify-center mb-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl"
                    style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)', boxShadow: '0 12px 32px rgba(139,92,246,0.45)' }}
                  >
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  </div>
                </div>

                <h1 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                  Create Account
                </h1>
                <p className="text-center text-gray-500 text-[15px] mb-8">
                  Join us today — it's completely free ✨
                </p>

                {/* Form fields */}
                <form onSubmit={handleSubmit} noValidate>
                  <div className={`space-y-4 ${shaking ? 'animate-shake' : ''}`}>

                    {/* Username */}
                    <Field
                      label="Username" id="username" type="text"
                      value={username} placeholder="johndoe"
                      error={errors.username}
                      onChange={v => { setUsername(v); clearError('username'); }}
                      icon={
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      }
                    />

                    {/* Email */}
                    <Field
                      label="Email Address" id="signup-email" type="email"
                      value={email} placeholder="you@example.com"
                      error={errors.email}
                      onChange={v => { setEmail(v); clearError('email'); }}
                      icon={
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      }
                    />

                    {/* Password */}
                    <div>
                      <Field
                        label="Password" id="password" type={showPass ? 'text' : 'password'}
                        value={password} placeholder="Min. 8 characters"
                        error={errors.password}
                        onChange={v => { setPassword(v); clearError('password'); }}
                        icon={
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        }
                        right={<EyeIcon show={showPass} toggle={() => setShowPass(s => !s)} />}
                      />
                      <PasswordStrength password={password} />
                    </div>

                    {/* Confirm Password */}
                    <Field
                      label="Confirm Password" id="confirm" type={showConf ? 'text' : 'password'}
                      value={confirm} placeholder="Re-enter your password"
                      error={errors.confirm}
                      onChange={v => { setConfirm(v); clearError('confirm'); }}
                      icon={
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      }
                      right={<EyeIcon show={showConf} toggle={() => setShowConf(s => !s)} />}
                    />
                  </div>

                  {/* Terms */}
                  <p className="text-xs text-gray-400 text-center mt-5 leading-relaxed">
                    By creating an account, you agree to our{' '}
                    <span className="text-purple-500 font-semibold cursor-pointer hover:underline">Terms of Service</span>
                    {' '}and{' '}
                    <span className="text-purple-500 font-semibold cursor-pointer hover:underline">Privacy Policy</span>
                  </p>

                  {/* Submit */}
                  <button
                    type="submit" disabled={loading}
                    className="w-full mt-5 py-4 rounded-2xl text-white font-bold text-[16px] transition-all duration-200
                      hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed
                      flex items-center justify-center gap-2.5"
                    style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)', boxShadow: '0 8px 24px rgba(139,92,246,0.45)' }}
                  >
                    {loading ? <><Spinner /> Creating Account…</> : <>Create Account 🚀</>}
                  </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-5">
                  Already have an account?{' '}
                  <button
                    type="button" onClick={onBackToLogin}
                    className="font-bold text-purple-600 hover:text-purple-800 transition-colors"
                  >
                    Sign in
                  </button>
                </p>
              </>
            )}

            {/* ══════════ SUCCESS ══════════ */}
            {signUpStep === 'success' && (
              <div className="text-center py-2">
                <div className="flex justify-center mb-6">
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center animate-successPop"
                    style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 16px 40px rgba(16,185,129,0.45)' }}
                  >
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                  Welcome, {username}! 🎉
                </h1>
                <p className="text-gray-500 text-[15px] mb-1">Account created successfully</p>
                <p className="font-bold text-purple-600 mb-8">{email}</p>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 mb-6 text-left space-y-2">
                  <p className="text-sm text-emerald-700 font-semibold">✅ Account Details</p>
                  <p className="text-sm text-gray-600">👤 <span className="font-medium">{username}</span></p>
                  <p className="text-sm text-gray-600">📧 <span className="font-medium">{email}</span></p>
                </div>

                <button
                  onClick={onBackToLogin}
                  className="w-full py-4 rounded-2xl text-white font-bold text-[16px] transition-all duration-200
                    hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg,#a855f7,#ec4899)', boxShadow: '0 8px 24px rgba(168,85,247,0.45)' }}
                >
                  Go to Sign In →
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;