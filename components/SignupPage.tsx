import React, { useState } from 'react';

interface SignupPageProps {
  onSignup: (email: string) => void;
  onSwitchToLogin: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onSignup, onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (email && password && name) {
      setError('');
      // In a real app, this would create a user. Here we just log in.
      onSignup(email);
    } else {
      setError('Please fill in all fields.');
    }
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center p-4"
      style={{
          backgroundSize: '20px 20px',
          backgroundImage: 'radial-gradient(circle, #e2e8f0 1px, rgba(0,0,0,0) 1px)',
      }}>
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="p-8 sm:p-10">
            <div className="mb-8 text-center">
              <div className="inline-block bg-primary-light p-3 rounded-2xl mb-4">
                   <svg className="h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                       <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM8 18H16V16H8V18ZM8 14H16V12H8V14Z" />
                   </svg>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create an Account</h1>
              <p className="text-slate-500 mt-2">Start creating professional invoices in seconds</p>
            </div>
            {error && <p className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg relative mb-6 text-sm">{error}</p>}
            <form onSubmit={handleSignup} className="space-y-5">
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2" htmlFor="name">
                  Full Name
                </label>
                <input
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/40 transition"
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2" htmlFor="email">
                  Email Address
                </label>
                <input
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/40 transition"
                  id="email"
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2" htmlFor="password">
                  Password
                </label>
                <input
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/40 transition"
                  id="password"
                  type="password"
                  placeholder="******************"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2" htmlFor="confirm-password">
                  Confirm Password
                </label>
                <input
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/40 transition"
                  id="confirm-password"
                  type="password"
                  placeholder="******************"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <div className="pt-2">
                <button
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary/40 transition-all duration-300 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
                  type="submit"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
          <div className="p-4 text-center text-sm text-slate-500 border-t border-slate-200/80 bg-slate-50/50">
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="font-semibold text-primary hover:underline">
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
