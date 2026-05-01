import React, { useState } from 'react';

interface Props {
  onLogin: (userData: { name: string; email: string }) => void;
}

const AuthView: React.FC<Props> = ({ onLogin }) => {
  const [showForm, setShowForm] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = isLogin
        ? 'http://localhost:5000/api/auth/login'
        : 'http://localhost:5000/api/auth/register';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: isLogin ? undefined : email.split('@')[0],
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || 'Authentication failed');
        setIsLoading(false);
        return;
      }

      if (isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('mindmap_user', JSON.stringify(data.user));
        onLogin(data.user);
      } else {
        alert('Registration successful. Please sign in.');
        setIsLogin(true);
      }
    } catch (error) {
      alert('Server error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!showForm) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
          <i className="fas fa-brain text-white text-2xl"></i>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">MindMap AI</h1>
        <p className="text-gray-500 mb-10 text-center">
          Simple knowledge mapping.
        </p>
        <div className="flex gap-4 w-full max-w-xs">
          <button
            onClick={() => { setShowForm(true); setIsLogin(true); }}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all"
          >
            Sign In
          </button>
          <button
            onClick={() => { setShowForm(true); setIsLogin(false); }}
            className="flex-1 py-3 border border-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition-all"
          >
            Sign Up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <button
          onClick={() => setShowForm(false)}
          className="text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-2 text-sm font-medium"
        >
          <i className="fas fa-arrow-left"></i> Back
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {isLogin ? 'Sign In' : 'Sign Up'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-gray-200 p-3 rounded-lg focus:border-blue-500 outline-none transition-all"
              placeholder="email@example.com"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-gray-200 p-3 rounded-lg focus:border-blue-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition-all disabled:opacity-50 mt-2"
          >
            {isLoading ? (
              <i className="fas fa-circle-notch animate-spin"></i>
            ) : (
              isLogin ? 'Sign In' : 'Sign Up'
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-500">
            {isLogin ? 'No account?' : 'Have an account?'}
          </span>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="ml-1 text-blue-600 font-bold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
