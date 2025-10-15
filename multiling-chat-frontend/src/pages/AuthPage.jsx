import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { authAPI, setAuthData } from '../services/api';

const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    preferredLanguage: 'Tamil'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const languages = [
    'Tamil',
    'Malayalam',
    'Hindi',
    'English',
    'Telugu',
    'Kannada',
    'Bengali',
    'Marathi'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const response = await authAPI.login({
          username: formData.username,
          password: formData.password
        });
        
        // Save token and user data (in memory)
        setAuthData(response.data.access_token, response.data.user);
        
        // Call onLogin with user data
        onLogin(response.data.user);
      } else {
        // Register
        const response = await authAPI.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          preferred_language: formData.preferredLanguage
        });
        
        // Save token and user data
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Call onLogin with user data
        onLogin(response.data.user);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(
        err.response?.data?.error || 
        'Authentication failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gray-700 p-4 rounded-2xl">
              <MessageSquare className="w-12 h-12 text-gray-300" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              MultiLing Chat
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Chat across languages seamlessly</p>
        </div>

        {/* Auth Tabs */}
        <div className="flex mb-6 bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => {
              setIsLogin(true);
              setError('');
            }}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
              isLogin
                ? 'bg-gray-700 text-white shadow-lg'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setError('');
            }}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
              !isLogin
                ? 'bg-gray-700 text-white shadow-lg'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div>
            <label className="block text-gray-300 font-medium mb-2">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              required
              disabled={loading}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20 transition-all disabled:opacity-50"
            />
          </div>

          {/* Email (Sign Up only) */}
          {!isLogin && (
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20 transition-all disabled:opacity-50"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-gray-300 font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
              disabled={loading}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20 transition-all disabled:opacity-50"
            />
          </div>

          {/* Preferred Language (Sign Up only) */}
          {!isLogin && (
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Preferred Language
              </label>
              <div className="relative">
                <select
                  name="preferredLanguage"
                  value={formData.preferredLanguage}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 appearance-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-primary/50 transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Sign Up')}
          </button>
        </form>

        {/* Language Badges */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {['ENG', 'தமிழ்', 'മലയാളം', 'हिंदी', 'తెలుగు', 'ಕನ್ನಡ'].map((badge, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-gray-800 text-gray-400 text-sm rounded-full border border-gray-700"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;