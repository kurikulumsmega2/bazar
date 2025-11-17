
import React, { useState } from 'react';
import { SCHOOL_LOGO_URL } from '../constants';

interface LoginPageProps {
  onLogin: (email: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && /^\S+@\S+\.\S+$/.test(email)) {
      onLogin(email.trim().toLowerCase());
    } else {
      alert('Masukkan alamat email yang valid!');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
            <div className="flex flex-col md:flex-row items-center justify-center text-center md:text-left gap-4">
              <img src={SCHOOL_LOGO_URL} alt="Logo SMK" className="w-20 h-20 object-contain bg-white p-1 rounded-full shadow-lg" />
              <div>
                <h2 className="text-2xl font-bold">Selamat Datang di Apresiasi Bazar</h2>
                <p className="text-indigo-200">SMK Negeri 1 Purbalingga</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <p className="text-center text-gray-600 mb-6">Silakan masukkan email Anda untuk mulai memberikan penilaian.</p>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="user-email" className="block text-sm font-medium text-gray-700 mb-1">
                  Alamat Email
                </label>
                <input
                  type="email"
                  id="user-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="nama@example.com"
                  required
                />
                <small className="text-xs text-gray-500 mt-1">Email hanya digunakan untuk mengidentifikasi penilaian Anda.</small>
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white font-bold py-3 px-4 rounded-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition transform hover:scale-105"
              >
                Masuk
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
