import { useState, useEffect } from 'react';
import { UserProfile, Message, Recommendation } from './types';
import { ProfileSetup } from './components/ProfileSetup';
import { ChatInterface } from './components/ChatInterface';
import { RecommendationCard } from './components/RecommendationCard';
import { generateResponse, getRecommendations } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, LayoutGrid, MessageSquare, Heart } from 'lucide-react';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'discover'>('chat');

  useEffect(() => {
    if (profile && messages.length === 0) {
      const welcomeMsg: Message = {
        role: 'model',
        text: `Hello ${profile.name}! I'm Aura, your personal consumer companion. I've noted your preference for ${profile.preferences.join(', ')} and your ${profile.budget} budget. How can I help you find something meaningful today?`,
        timestamp: Date.now()
      };
      setMessages([welcomeMsg]);
    }
  }, [profile]);

  const handleSendMessage = async (text: string) => {
    if (!profile) return;

    const userMsg: Message = { role: 'user', text, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Generate AI response
      const responseText = await generateResponse(newMessages, profile);
      const modelMsg: Message = { role: 'model', text: responseText || '', timestamp: Date.now() };
      setMessages(prev => [...prev, modelMsg]);

      // Fetch recommendations in background if it looks like a search
      if (text.length > 10) {
        const newRecs = await getRecommendations(text, profile);
        if (newRecs.length > 0) {
          setRecommendations(newRecs);
        }
      }
    } catch (error) {
      console.error("Error in Aura:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMoodChange = (mood: string) => {
    if (profile) {
      setProfile({ ...profile, emotionalState: mood });
    }
  };

  if (!profile) {
    return <ProfileSetup onComplete={setProfile} />;
  }

  return (
    <div className="min-h-screen flex flex-col max-w-6xl mx-auto px-4 py-8 md:px-8">
      {/* Navigation */}
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center shadow-lg shadow-[#5A5A40]/20">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <h1 className="serif text-3xl font-bold tracking-tight">Aura</h1>
        </div>

        <nav className="flex bg-white rounded-2xl p-1.5 shadow-sm border border-[#e5e5df]">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
              activeTab === 'chat' ? 'bg-[#5A5A40] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">Companion</span>
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
              activeTab === 'discover' ? 'bg-[#5A5A40] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="text-sm font-medium">Discover</span>
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Welcome back</p>
            <p className="serif text-lg">{profile.name}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-white border border-[#e5e5df] flex items-center justify-center">
            <Heart className="w-5 h-5 text-[#5A5A40]" />
          </div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0">
        {/* Main Content Area */}
        <div className={activeTab === 'chat' ? 'lg:col-span-8 h-[75vh]' : 'lg:col-span-12'}>
          <AnimatePresence mode="wait">
            {activeTab === 'chat' ? (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <ChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                  onMoodChange={handleMoodChange}
                  profile={profile}
                />
              </motion.div>
            ) : (
              <motion.div
                key="discover"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.length > 0 ? (
                    recommendations.map((rec) => (
                      <RecommendationCard key={rec.id} recommendation={rec} />
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center">
                      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[#f0f0eb]">
                        <LayoutGrid className="w-8 h-8 text-gray-300" />
                      </div>
                      <h3 className="serif text-3xl mb-2">No discoveries yet</h3>
                      <p className="text-gray-500 max-w-md mx-auto">
                        Chat with Aura about what you're looking for, and personalized recommendations will appear here.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar - only visible in chat mode on large screens */}
        {activeTab === 'chat' && (
          <div className="hidden lg:block lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[32px] p-8 border border-[#e5e5df] shadow-sm">
              <h3 className="serif text-2xl mb-4">Your Profile</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Budget Style</p>
                  <p className="text-sm font-medium capitalize">{profile.budget}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.preferences.map(p => (
                      <span key={p} className="px-3 py-1 bg-[#f5f5f0] rounded-full text-xs font-medium">{p}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Current Mood</p>
                  <p className="text-sm font-medium">{profile.emotionalState || 'Calm'}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#5A5A40] rounded-[32px] p-8 text-white shadow-lg shadow-[#5A5A40]/20">
              <h3 className="serif text-2xl mb-2">Aura's Tip</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                "Taking a moment to breathe before a big purchase can save you from buyer's remorse. I'm here to help you find what truly fits your life."
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 py-8 border-t border-[#e5e5df] flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-gray-400 font-medium tracking-widest uppercase">
          © 2026 Aura Companion • Built with empathy
        </p>
        <div className="flex gap-6">
          <a href="#" className="text-xs text-gray-400 hover:text-[#5A5A40] transition-colors uppercase tracking-widest font-bold">Privacy</a>
          <a href="#" className="text-xs text-gray-400 hover:text-[#5A5A40] transition-colors uppercase tracking-widest font-bold">Terms</a>
          <a href="#" className="text-xs text-gray-400 hover:text-[#5A5A40] transition-colors uppercase tracking-widest font-bold">Support</a>
        </div>
      </footer>
    </div>
  );
}
