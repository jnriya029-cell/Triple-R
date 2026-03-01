import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onComplete: (profile: UserProfile) => void;
}

export const ProfileSetup: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    budget: 'mid-range',
    preferences: [],
    habits: []
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else onComplete(profile);
  };

  return (
    <div className="max-w-md mx-auto pt-20 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[32px] p-10 shadow-xl shadow-black/5"
      >
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-[#5A5A40] rounded-full flex items-center justify-center">
            <Sparkles className="text-white w-8 h-8" />
          </div>
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="serif text-4xl text-center mb-4">Welcome to Aura</h2>
            <p className="text-center text-gray-500 mb-8">Let's start with your name so I can address you personally.</p>
            <input
              type="text"
              placeholder="Your name"
              className="w-full px-6 py-4 rounded-2xl bg-[#f5f5f0] border-none focus:ring-2 focus:ring-[#5A5A40] transition-all"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="serif text-4xl text-center mb-4">Your Budget</h2>
            <p className="text-center text-gray-500 mb-8">How do you usually like to shop?</p>
            <div className="space-y-3">
              {(['budget', 'mid-range', 'premium'] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => setProfile({ ...profile, budget: b })}
                  className={`w-full py-4 rounded-2xl border-2 transition-all capitalize ${
                    profile.budget === b ? 'border-[#5A5A40] bg-[#5A5A40]/5' : 'border-[#f0f0eb] hover:border-gray-300'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="serif text-4xl text-center mb-4">Interests</h2>
            <p className="text-center text-gray-500 mb-8">What categories interest you most?</p>
            <div className="grid grid-cols-2 gap-3">
              {['Tech', 'Fashion', 'Home', 'Wellness', 'Travel', 'Food'].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    const newPrefs = profile.preferences.includes(p)
                      ? profile.preferences.filter(i => i !== p)
                      : [...profile.preferences, p];
                    setProfile({ ...profile, preferences: newPrefs });
                  }}
                  className={`py-3 rounded-xl border-2 transition-all ${
                    profile.preferences.includes(p) ? 'border-[#5A5A40] bg-[#5A5A40]/5' : 'border-[#f0f0eb]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <button
          onClick={handleNext}
          disabled={step === 1 && !profile.name}
          className="w-full mt-10 bg-[#5A5A40] text-white py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#4a4a35] transition-colors disabled:opacity-50"
        >
          {step === 3 ? 'Get Started' : 'Continue'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
};
