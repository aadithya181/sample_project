import React, { useState, useRef, useEffect } from 'react';
import SignUpPage from './SignupPage'; // matches your actual filename

// ── OTP Input ────────────────────────────────────────────────────────────────
interface OTPInputProps {
  onComplete: (code: string) => void;
  disabled?: boolean;
}

const OTPInput: React.FC<OTPInputProps> = ({ onComplete, disabled }) => {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
    if (next.every(d => d !== '')) onComplete(next.join(''));
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) { setOtp(text.split('')); onComplete(text); }
    e.preventDefault();
  };

  useEffect(() => { refs.current[0]?.focus(); }, []);

  return (
    <div className="flex gap-2 sm:gap-3 justify-center">
      {otp.map((d, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el; }}
          type="text" inputMode="numeric" maxLength={1}
          value={d} disabled={disabled}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`
            w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-2xl border-2
            transition-all duration-200 outline-none
            ${d
              ? 'border-purple-500 bg-purple-50 text-purple-700 scale-105 shadow-md shadow-purple-100'
              : 'border-gray-200 bg-white text-gray-900'}
            focus:border-purple-500 focus:bg-purple-50 focus:shadow-md focus:shadow-purple-100 focus:scale-105
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        />
      ))}
    </div>
  );
};

// ── Step Dots ────────────────────────────────────────────────────────────────
const StepDots: React.FC<{ current: number; total: number }> = ({ current, total }) => (
  <div className="flex items-center justify-center gap-2 mb-8">
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} className={`h-2 rounded-full transition-all duration-300 ${
        i === current ? 'w-6 bg-gradient-to-r from-purple-500 to-pink-500'
        : i < current  ? 'w-2 bg-purple-400'
        : 'w-2 bg-gray-200'
      }`} />
    ))}
  </div>
);

// ── Spinner ──────────────────────────────────────────────────────────────────
const Spinner = () => (
  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin-slow" />
);

// ── Main Component ───────────────────────────────────────────────────────────
type Step = 'email' | 'otp' | 'success';

const LoginPage: React.FC = () => {
  const [step, setStep]               = useState<Step>('email');
  const [email, setEmail]             = useState('');
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [shaking, setShaking]         = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [showSignUp, setShowSignUp]   = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => { emailRef.current?.focus(); }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const stepIndex = step === 'email' ? 0 : step === 'otp' ? 1 : 2;
  const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const triggerShake = (msg: string) => {
    setError(msg);
    setShaking(true);
    setTimeout(() => setShaking(false), 500);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim())        return triggerShake('Email is required');
    if (!isValidEmail(email)) return triggerShake('Please enter a valid email address');
    setError('');
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep('otp'); setResendTimer(30); }, 1500);
  };

  const handleOTPComplete = (_code: string) => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep('success'); }, 1300);
  };

  const handleResend = () => setResendTimer(30);

  const handleReset = () => {
    setStep('email'); setEmail(''); setError(''); setLoading(false);
  };

  // ── Show Sign Up page ─────────────────────────────────────────────────────
  if (showSignUp) {
    return (
      <SignUpPage
        onBackToLogin={() => { setShowSignUp(false); handleReset(); }}
      />
    );
  }

  // ── Login page ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#f3e8ff 0%,#fce7f3 40%,#e0f2fe 75%,#f0fdf4 100%)' }}>

      {/* Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-purple-200/50 blur-3xl animate-blob" />
        <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-pink-200/50 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full bg-cyan-200/40 blur-3xl animate-blob animation-delay-4000" />
        <div className="absolute inset-0"
          style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.025) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      {/* Card */}
      <div key={step} className="animate-fadeUp relative w-full max-w-md z-10">
        <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/70 p-8 sm:p-10 overflow-hidden"
          style={{ boxShadow: '0 24px 64px rgba(168,85,247,0.15), 0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50/40 to-transparent rounded-3xl pointer-events-none" />

          <div className="relative">
            <StepDots current={stepIndex} total={3} />

            {/* ══ EMAIL STEP ══ */}
            {step === 'email' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl"
                    style={{ background: 'linear-gradient(135deg,#a855f7,#ec4899)', boxShadow: '0 12px 32px rgba(168,85,247,0.45)' }}>
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>

                <h1 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                  Welcome Back 👋
                </h1>
                <p className="text-center text-gray-500 text-[15px] mb-8 leading-relaxed">
                  Enter your email and we'll send you<br />a secure verification code
                </p>

                <form onSubmit={handleEmailSubmit} className="space-y-5" noValidate>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
                      Email Address
                    </label>
                    <div className={`relative ${shaking ? 'animate-shake' : ''}`}>
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </span>
                      <input
                        ref={emailRef}
                        type="email"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setError(''); }}
                        placeholder="you@example.com"
                        className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 text-gray-900 placeholder-gray-400 bg-gray-50 transition-all duration-200 outline-none text-[15px]
                          ${error ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-purple-500 focus:bg-white focus:shadow-lg focus:shadow-purple-100/50'}`}
                      />
                    </div>
                    {error && (
                      <p className="mt-2 text-sm text-red-500 flex items-center gap-1.5 font-medium">
                        <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {error}
                      </p>
                    )}
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full py-4 rounded-2xl text-white font-bold text-[16px] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
                    style={{ background: 'linear-gradient(135deg,#a855f7,#ec4899)', boxShadow: '0 8px 24px rgba(168,85,247,0.45)' }}>
                    {loading ? <><Spinner /> Sending Code…</> : <>Continue <span className="text-lg">→</span></>}
                  </button>
                </form>

                <div className="flex items-center gap-3 my-6">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400 font-medium">or</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {[
                  { name: 'Google', icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  )},
                  { name: 'Apple', icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                    </svg>
                  )},
                ].map(({ name, icon }) => (
                  <button key={name} type="button"
                    className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl border-2 border-gray-200 bg-white font-semibold text-gray-700 text-[15px] mb-3 last:mb-0 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm">
                    {icon} Continue with {name}
                  </button>
                ))}

                <p className="text-center text-sm text-gray-500 mt-6">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setShowSignUp(true)}
                    className="font-bold text-purple-600 hover:text-purple-800 transition-colors">
                    Sign up
                  </button>
                </p>
              </>
            )}

            {/* ══ OTP STEP ══ */}
            {step === 'otp' && (
              <>
                <button onClick={() => { setStep('email'); setError(''); }}
                  className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 transition-colors mb-6">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>

                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl relative"
                    style={{ background: 'linear-gradient(135deg,#06b6d4,#a855f7)', boxShadow: '0 12px 32px rgba(6,182,212,0.4)' }}>
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  </div>
                </div>

                <h1 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Check your inbox</h1>
                <p className="text-center text-gray-500 text-[15px] mb-1">We sent a 6-digit code to</p>
                <p className="text-center font-bold text-purple-600 text-[15px] mb-8">{email}</p>

                <OTPInput onComplete={handleOTPComplete} disabled={loading} />

                {loading && (
                  <div className="flex justify-center mt-6">
                    <div className="w-7 h-7 rounded-full border-[3px] border-purple-100 border-t-purple-500 animate-spin-slow" />
                  </div>
                )}

                {!loading && (
                  <>
                    <p className="text-center text-sm text-gray-500 mt-6">
                      Didn't get the code?{' '}
                      {resendTimer > 0
                        ? <span className="text-gray-400 font-semibold">Resend in {resendTimer}s</span>
                        : <button onClick={handleResend} className="font-bold text-purple-600 hover:text-purple-800 transition-colors">Resend Code</button>
                      }
                    </p>
                    <div className="mt-5 p-4 rounded-2xl bg-purple-50 border border-purple-100 text-center">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        💡 <span className="font-semibold text-gray-700">Tip:</span> Check your spam folder if you don't see it within a minute.
                      </p>
                    </div>
                  </>
                )}
              </>
            )}

            {/* ══ SUCCESS STEP ══ */}
            {step === 'success' && (
              <div className="text-center py-2">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center animate-successPop"
                    style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 16px 40px rgba(16,185,129,0.45)' }}>
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">You're in! 🎉</h1>
                <p className="text-gray-500 text-[15px] mb-1">Verified successfully</p>
                <p className="font-bold text-purple-600 mb-8">{email}</p>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 mb-6">
                  <p className="text-sm text-emerald-700 font-medium">
                    ✅ Your identity has been verified. You now have full access.
                  </p>
                </div>

                <button
                  onClick={() => alert('Redirecting to dashboard…')}
                  className="w-full py-4 rounded-2xl text-white font-bold text-[16px] transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-2 mb-3"
                  style={{ background: 'linear-gradient(135deg,#a855f7,#ec4899)', boxShadow: '0 8px 24px rgba(168,85,247,0.45)' }}>
                  Go to Dashboard →
                </button>

                <button onClick={handleReset} className="text-sm text-gray-400 hover:text-gray-700 transition-colors">
                  Sign in with a different account
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;