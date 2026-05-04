import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini AI client
// Note: process.env.GEMINI_API_KEY is handled by the platform
export const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export const AVAILABLE_MODELS = [
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    description: "The most capable model for complex reasoning and creative tasks.",
    color: "from-blue-500 to-indigo-600",
    icon: "Brain"
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    description: "Fast and smart, optimized for speed and quality.",
    color: "from-amber-400 to-orange-500",
    icon: "Zap"
  },
  {
    id: "gemini-3.1-flash-lite-preview",
    name: "Gemini 3.1 Flash Lite",
    description: "Ultra-efficient and fast, best for simple tasks.",
    color: "from-emerald-400 to-teal-500",
    icon: "Feather"
  }
];
