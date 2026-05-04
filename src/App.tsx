import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Stethoscope, 
  AlertCircle, 
  ChevronRight, 
  Loader2, 
  Activity, 
  Search,
  Shield,
  Info,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Languages,
  Plus
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini - Support both AI Studio and standard Vite env patterns
const getApiKey = () => {
  // In AI Studio/Managed environments
  if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  // In standard Vite deployments (like Netlify)
  return (import.meta as any).env?.VITE_GEMINI_API_KEY || "";
};

const ai = new GoogleGenAI({ 
  apiKey: getApiKey()
});

type ResponseLanguage = 'English' | 'Hindi' | 'Hinglish';

interface AnalysisResult {
  symptomSummary: string;
  potentialCauses: {
    title: string;
    description: string;
    urgency: 'low' | 'medium' | 'high';
  }[];
  suggestedSolutions: {
    title: string;
    description: string;
    items: string[];
  }[];
  suggestedMedicines: {
    category: string;
    description: string;
    examples: string[];
    warning: string;
  }[];
  lifestyleTips: string[];
}

export default function App() {
  const [symptom, setSymptom] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<ResponseLanguage>('English');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const resultsRef = useRef<HTMLDivElement>(null);

  const analyzeSymptom = async () => {
    if (!symptom.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Input Symptoms: "${symptom}". Requested Language: ${selectedLanguage}.`,
        config: {
          systemInstruction: `You are AROGYA AI, a professional medical assistant. 
          
          LANGUAGE RULES:
          - If selectedLanguage is 'Hindi': Use ONLY PURE Hindi (Suddh Hindi) in Devanagari script. Do NOT use English words or characters.
          - If selectedLanguage is 'English': Use ONLY PURE English. Do NOT use Hindi words or characters.
          - If selectedLanguage is 'Hinglish': Use Hindi but write it using the English alphabet.
          
          CRITICAL: Do NOT mix languages. Every field in the JSON response must be in the target language.

          MEDICAL CONTENT:
          1. Provide a clear summary of symptoms.
          2. List potential causes with urgency levels.
          3. Suggest non-prescription (OTC) medicine categories only.
          4. IMPORTANT: Always include a prominent warning to consult a doctor.

          OUTPUT: You MUST return a valid JSON object matching the schema.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              symptomSummary: { type: Type.STRING },
              potentialCauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    urgency: { type: Type.STRING, enum: ["low", "medium", "high"] }
                  },
                  required: ["title", "description", "urgency"]
                }
              },
              suggestedSolutions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    items: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["title", "description", "items"]
                }
              },
              suggestedMedicines: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    description: { type: Type.STRING },
                    examples: { type: Type.ARRAY, items: { type: Type.STRING } },
                    warning: { type: Type.STRING }
                  },
                  required: ["category", "description", "examples", "warning"]
                }
              },
              lifestyleTips: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["symptomSummary", "potentialCauses", "suggestedSolutions", "suggestedMedicines", "lifestyleTips"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setResult(data);
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err: any) {
      console.error("Arogya AI Error:", err);
      if (!getApiKey()) {
        setError("API Key is missing. If you are on Netlify, please add VITE_GEMINI_API_KEY to your Environment Variables.");
      } else {
        setError(err.message || "Analysis failed. Please describe your symptoms again.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const UrgencyColor = (urgency: string) => {
    switch(urgency) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-amber-500';
      default: return 'text-emerald-500';
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100 pb-20">
      {/* Simple Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 h-16 flex items-center px-5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-inner">
              <Activity className="text-emerald-600 w-5 h-5" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight text-slate-900 leading-none">Arogya</span>
            <span className="text-[10px] font-bold text-emerald-600 tracking-[0.1em] uppercase mt-1">Smart AI Health</span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Secure</span>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-5 pt-8">
        {!result && !isAnalyzing ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div>
              <h1 className="text-4xl font-bold tracking-tight mb-3">Check Your Symptoms</h1>
              <p className="text-slate-500 text-lg">Quick, private AI health assessment for you and your family.</p>
            </div>

            <div className="space-y-6">
              {/* Language Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Languages className="w-3 h-3" /> Preferred Language
                </label>
                <div className="flex bg-slate-50 p-1 rounded-xl">
                  {(['English', 'Hindi', 'Hinglish'] as ResponseLanguage[]).map(lang => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        selectedLanguage === lang ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Input */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Describe Symptoms</label>
                <div className="relative">
                  <textarea
                    value={symptom}
                    onChange={(e) => setSymptom(e.target.value)}
                    placeholder="E.g. Mere sar mein dard hai..."
                    className="w-full h-44 bg-slate-50 border-2 border-slate-50 rounded-2xl p-5 focus:border-emerald-100 focus:bg-white outline-none transition-all resize-none text-slate-800 text-lg leading-relaxed placeholder:text-slate-300"
                  />
                  <div className="absolute top-4 right-4 animate-pulse">
                    <Activity className="w-4 h-4 text-emerald-300" />
                  </div>
                </div>
              </div>

              <button
                onClick={analyzeSymptom}
                disabled={!symptom.trim()}
                className="w-full h-16 bg-emerald-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-20"
              >
                Analyze Now
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-400 justify-center pt-4">
                <Shield className="w-3 h-3" />
                Your data is never stored on our servers.
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="space-y-8">
            {/* Action Bar */}
            {!isAnalyzing && (
              <div className="flex items-center justify-between gap-4">
                <button 
                  onClick={() => { setResult(null); setSymptom(''); }}
                  className="flex items-center gap-2 text-slate-400 text-sm font-bold active:scale-95 py-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Start Over
                </button>

                <div className="flex bg-slate-50 p-1 rounded-xl">
                  {(['English', 'Hindi', 'Hinglish'] as ResponseLanguage[]).map(lang => (
                    <button
                      key={lang}
                      onClick={() => {
                        setSelectedLanguage(lang);
                        analyzeSymptom(); // Re-analyze with new language
                      }}
                      className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                        selectedLanguage === lang ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-center"
                >
                  <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-6" />
                  <h2 className="text-xl font-bold">Analyzing Symptoms...</h2>
                  <p className="text-slate-400 text-sm mt-1">Cross-referencing medical databases</p>
                </motion.div>
              ) : result && (
                <motion.div 
                  ref={resultsRef}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-10 pb-10"
                >
                  {/* Summary Block */}
                  <section className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <h3 className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.2em] mb-4">Assessment</h3>
                    <p className="text-2xl font-bold leading-tight">"{result.symptomSummary}"</p>
                  </section>

                  {/* Causes List */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Possible Causes</h4>
                    {result.potentialCauses.map((cause, i) => (
                      <div key={i} className="p-5 border border-slate-100 rounded-2xl flex items-start gap-4">
                        <div className={`mt-1 font-bold ${UrgencyColor(cause.urgency)}`}>
                          <Info className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-bold text-slate-900">{cause.title}</h5>
                            <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded border ${UrgencyColor(cause.urgency)}`}>
                              {cause.urgency}
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 leading-relaxed">{cause.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Solutions List */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Suggested Actions</h4>
                    {result.suggestedSolutions.map((sol, i) => (
                      <div key={i} className="bg-white border border-slate-100 p-6 rounded-2xl space-y-4">
                        <div>
                          <h5 className="font-bold text-lg mb-1">{sol.title}</h5>
                          <p className="text-sm text-slate-500">{sol.description}</p>
                        </div>
                        <div className="space-y-2">
                          {sol.items.map((item, idx) => (
                            <div key={idx} className="flex gap-3 text-sm font-medium text-slate-600 bg-slate-50 p-3 rounded-xl">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Medicines - MOBILE CLEAN */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Pharmacy Guidance (OTC)</h4>
                    {result.suggestedMedicines.map((med, i) => (
                      <div key={i} className="p-5 bg-blue-50/50 border border-blue-100 rounded-2xl relative overflow-hidden">
                         {/* Subtle pill icon background */}
                        <Pill className="absolute -right-4 -bottom-4 w-20 h-20 text-blue-100/50 -rotate-12" />
                        
                        <div className="flex items-center gap-2 mb-2 relative z-10">
                          <Pill className="w-4 h-4 text-blue-600" />
                          <h5 className="font-bold text-blue-900">{med.category}</h5>
                        </div>
                        <p className="text-xs text-blue-700/80 mb-4 relative z-10">{med.description}</p>
                        <div className="flex flex-wrap gap-2 mb-4 relative z-10">
                          {med.examples.map(ex => (
                            <span key={ex} className="px-2 py-1 bg-white rounded-lg text-[10px] font-bold text-blue-600 border border-blue-200">
                              {ex}
                            </span>
                          ))}
                        </div>
                        <div className="p-3 bg-red-100/30 rounded-xl border border-red-100 relative z-10">
                          <p className="text-[10px] font-bold text-red-600">⚠️ {med.warning}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Lifestyle Tips */}
                  <div className="bg-slate-900 text-white p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-sm font-bold uppercase tracking-widest">Self Care</h4>
                    </div>
                    <div className="grid gap-3">
                      {result.lifestyleTips.map((tip, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-white/5 rounded-2xl items-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                          <p className="text-sm font-medium">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Emergency Warning */}
                  <div className="p-6 bg-red-50 text-red-700 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      <h5 className="font-bold">Not a Diagnosis</h5>
                    </div>
                    <p className="text-xs leading-relaxed opacity-80">
                      This is an AI summary for informational purposes. If you feel severe pain, shortness of breath, or chest pressure, <strong>contact emergency services immediately.</strong> Never ignore professional medical advice.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Floating Plus for New Observation (Small mobile touch interaction) */}
      {!isAnalyzing && result && (
        <motion.button 
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          onClick={() => { setResult(null); setSymptom(''); }}
          className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-600 text-white rounded-full shadow-lg flex items-center justify-center z-50 active:scale-90 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </motion.button>
      )}
    </div>
  );
}
