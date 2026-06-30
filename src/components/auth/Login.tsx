import React, { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { db, auth } from '../../lib/firebase';

interface LoginProps {
  onSignUp: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSignUp }) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  React.useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    
    // Check if user exists in Firestore
    const userDoc = await getDoc(doc(db, 'users', email));
    if (!userDoc.exists()) {
        setError('No account found. Please Sign Up first.');
        setLoading(false);
        return;
    }

    // Simulate sending OTP
    setTimeout(() => {
        setLoading(false);
        setStep('otp');
        setCountdown(30);
    }, 1000);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate OTP verification and login
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        // Login logic here
        window.location.reload(); // Force reload to trigger state change in FirebaseProvider
    }, 1000);
  };

  const handleForgotPassword = async () => {
    if (!email) {
        setError('Please enter your email address first.');
        return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
        await sendPasswordResetEmail(auth, email);
        setMessage('Password reset email sent. Please check your inbox.');
    } catch (err: any) {
        setError(err.message || 'Error sending password reset email.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-center text-indigo-700">TRIOPY</h1>
      <h2 className="text-2xl font-bold mb-6 text-gray-900 text-center">Welcome Back</h2>
      {step === 'email' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" required className="w-full p-4 border border-gray-200 rounded-2xl" />
          <button type="submit" disabled={loading} className="w-full p-4 bg-indigo-600 text-white rounded-2xl font-semibold">{loading ? 'Sending...' : 'Send OTP'}</button>
          <button type="button" onClick={handleForgotPassword} className="w-full text-sm text-gray-500 hover:text-indigo-600">Forgot Password?</button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          {message && <p className="text-green-500 text-sm text-center">{message}</p>}
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" required className="w-full p-4 border border-gray-200 rounded-2xl" />
          <button type="submit" disabled={loading} className="w-full p-4 bg-indigo-600 text-white rounded-2xl font-semibold">{loading ? 'Verifying...' : 'Verify & Login'}</button>
          <button 
            type="button" 
            disabled={countdown > 0 || loading} 
            onClick={() => handleSendOtp()} 
            className="w-full p-4 text-sm text-indigo-600 disabled:text-gray-400"
          >
            {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
          </button>
        </form>
      )}
      <p className="text-center text-sm">Don't have an account? <button onClick={onSignUp} className="text-indigo-600 font-semibold">Sign Up</button></p>
    </div>
  );
};
