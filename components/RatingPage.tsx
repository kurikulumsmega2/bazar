
import React, { useState } from 'react';
import { Stand, RatingCriteria } from '../types';
import { RATING_CRITERIA_DEFINITIONS } from '../constants';
import StarRating from './StarRating';

interface RatingPageProps {
  stand: Stand;
  onBack: () => void;
  onSubmit: (ratings: RatingCriteria) => void;
}

const RatingPage: React.FC<RatingPageProps> = ({ stand, onBack, onSubmit }) => {
  const [ratings, setRatings] = useState<Partial<RatingCriteria>>({});

  const handleRatingChange = (criteria: keyof RatingCriteria, value: number) => {
    setRatings(prev => ({ ...prev, [criteria]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // FIX: Add a type guard to ensure the value `r` is a number before performing a comparison.
    if (Object.keys(ratings).length === RATING_CRITERIA_DEFINITIONS.length && Object.values(ratings).every(r => typeof r === 'number' && r > 0)) {
      onSubmit(ratings as RatingCriteria);
    } else {
      alert('Harap beri nilai untuk semua kriteria!');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <button onClick={onBack} className="flex items-center gap-2 mb-4 text-gray-600 hover:text-indigo-600 transition">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Kembali ke Daftar Stand
      </button>

      <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="p-6 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
          <h3 className="text-3xl font-bold">{stand.name}</h3>
          <p className="text-indigo-200">{stand.jurusan}</p>
        </div>
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {RATING_CRITERIA_DEFINITIONS.map(({ key, label }) => (
                <div key={key} className="grid md:grid-cols-2 gap-4 items-center">
                  <label className="font-semibold text-gray-700 text-center md:text-left">{label}</label>
                  <StarRating value={ratings[key] || 0} onChange={(value) => handleRatingChange(key, value)} />
                </div>
              ))}
            </div>
            <button
              type="submit"
              className="w-full mt-8 bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold py-3 px-4 rounded-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition transform hover:scale-105 text-lg"
            >
              Kirim Penilaian
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RatingPage;
