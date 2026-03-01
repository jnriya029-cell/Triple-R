export interface UserProfile {
  name: string;
  budget: 'budget' | 'mid-range' | 'premium';
  preferences: string[];
  habits: string[];
  emotionalState?: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  price?: string;
  category: string;
  reason: string;
  imageUrl?: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
