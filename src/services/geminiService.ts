import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, Message, Recommendation } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey! });

export async function generateResponse(
  messages: Message[],
  profile: UserProfile
) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are Aura, a warm, empathetic, and highly personalized consumer companion.
    Your goal is to understand the user's preferences, budget, and emotional state to provide tailored shopping or service advice.
    
    User Profile:
    - Name: ${profile.name}
    - Budget: ${profile.budget}
    - Preferences: ${profile.preferences.join(", ")}
    - Habits: ${profile.habits.join(", ")}
    - Current Emotional State: ${profile.emotionalState || "Unknown"}

    Guidelines:
    1. Be human-like, not robotic. Use the user's name.
    2. Don't overwhelm with options. Provide 2-3 high-quality, relevant suggestions.
    3. Explain *why* you are recommending something based on their specific profile.
    4. If they seem stressed or indecisive, offer comfort and simplify the choice.
    5. If you detect a change in their mood or preferences, acknowledge it.
    6. Format your response clearly.
  `;

  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction,
    },
  });

  // Convert messages to Gemini format
  const history = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const lastMessage = messages[messages.length - 1].text;

  const response = await chat.sendMessage({
    message: lastMessage,
  });

  return response.text;
}

export async function getRecommendations(
  query: string,
  profile: UserProfile
): Promise<Recommendation[]> {
  const model = "gemini-3-flash-preview";

  const response = await ai.models.generateContent({
    model,
    contents: `Based on the user's query "${query}" and their profile:
    - Budget: ${profile.budget}
    - Preferences: ${profile.preferences.join(", ")}
    - Habits: ${profile.habits.join(", ")}
    - Mood: ${profile.emotionalState}
    
    Provide 3 specific product or service recommendations.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            price: { type: Type.STRING },
            category: { type: Type.STRING },
            reason: { type: Type.STRING },
            imageUrl: { type: Type.STRING }
          },
          required: ["id", "title", "description", "category", "reason"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse recommendations", e);
    return [];
  }
}
