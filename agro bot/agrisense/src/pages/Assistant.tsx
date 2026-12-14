import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Globe, Bot, ChevronRight, Sprout } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types';

const languages = ['English', 'Tamil', 'Hindi'];

const SUGGESTIONS_EN = [
  'What is the drought risk for my farm?',
  'When should I sell my crop?',
  'Is there a pest risk?',
  "What's the weather forecast?",
  'How to treat blast disease?',
  'What fertilizer should I apply?',
];

const SUGGESTIONS_TA = [
  'என் பண்ணையில் வறட்சி ஆபத்து என்ன?',
  'என் பயிரை எப்போது விற்கலாம்?',
  'பூச்சி ஆபத்து இருக்கிறதா?',
];

function buildReplies(
  farmName: string, crop: string, riskData: any, mlResult: any, weather: any
) {
  const overallRisk = riskData?.overall ?? 67;
  const droughtRisk = riskData?.drought ?? 81;
  const pestRisk = riskData?.pest ?? 62;
  const diseaseRisk = riskData?.disease ?? 48;
  const fusion = mlResult?.fusion;
  const topRec = mlResult?.recommendations?.[0];

  return {
    hello: `Hello! I'm AgroBot, your AI agricultural assistant for ${farmName}. Right now your overall risk is ${overallRisk}% — ${fusion?.dominantRisk ?? 'drought'} is the dominant factor. Ask me about drought, pests, market prices, disease, or weather for your ${crop} crop.`,
    drought: `${farmName} has ${droughtRisk >= 75 ? 'CRITICAL' : droughtRisk >= 55 ? 'HIGH' : 'MODERATE'} drought risk at ${droughtRisk}%. ${droughtRisk >= 55 ? `Soil moisture is critically low. Irrigate immediately — your ${crop} at ${mlResult?.features?.growthStage ?? 'current'} stage needs immediate water.` : 'Monitor soil moisture daily and irrigate if below 40%.'}`,
    flood: `Flood risk is ${riskData?.flood >= 55 ? 'HIGH' : 'LOW'} at ${riskData?.flood ?? 35}% for ${farmName}. ${weather?.forecast?.find((f: any) => f.rain > 15) ? 'Heavy rain forecast — clear drainage channels now.' : 'No immediate flood threat. Continue normal operations.'}`,
    pest: `Pest risk at ${farmName} is ${pestRisk}%. ${pestRisk >= 55 ? `Immediate action needed: humidity ${weather?.humidity ?? 72}% sustained creates ideal conditions for ${crop === 'Cotton' ? 'bollworm and whitefly' : 'stem borer and leaf folder'}. Apply neem oil spray today and install pheromone traps.` : 'Pest conditions are manageable. Weekly monitoring recommended.'}`,
    disease: `Disease risk is ${diseaseRisk}% for your ${crop}. ${diseaseRisk >= 55 ? 'High humidity and temperature create blast/blight conditions. Apply fungicide — propiconazole 25 EC @ 1ml/L or copper oxychloride 0.3% solution.' : 'Disease conditions are moderate. Maintain good field hygiene and avoid overhead irrigation.'}`,
    market: `${crop} prices are currently strong. ${crop === 'Paddy' ? '₹2,180/quintal — expect 8% rise by Thursday due to festival demand. Delay sale 3–5 days if storage permits.' : crop === 'Cotton' ? '₹6,850/quintal — slight bearish trend. Consider selling within 2 days before further correction.' : 'Check the Market Intelligence page for live APMC prices and AI timing recommendations.'}`,
    weather: `Today at ${farmName}: ${weather?.temperature ?? 34}°C, ${weather?.humidity ?? 72}% humidity, ${weather?.description ?? 'partly cloudy'}. ${weather?.forecast?.slice(1, 3).map((f: any) => `${f.day}: ${f.temp}°C, ${f.rain}mm rain`).join(' · ')}. ${weather?.forecast?.[3]?.rain > 10 ? 'Heavy rain expected — prepare drainage.' : 'No severe weather alerts.'}`,
    recommendation: topRec ? `Top recommendation for ${farmName}: ${topRec.action}. Why: ${topRec.why}. Confidence: ${topRec.confidencePct}%. Time window: ${topRec.timeWindow}.` : `Run the AI pipeline first to get personalized recommendations for ${farmName}.`,
    help: `I can help with: 🌾 Risk predictions for ${farmName} · 🌤 Weather forecasts · 💰 Market prices for ${crop} · 🔬 Disease diagnosis · 💧 Irrigation advice · 🧪 Fertilizer recommendations. Just ask!`,
  };
}

const tamilOverrides: Record<string, string> = {
  hello: 'வணக்கம்! நான் AgroBot. வறட்சி, வெள்ளம், பூச்சி, நோய் மற்றும் சந்தை விலைகள் பற்றி உங்களுக்கு உதவ முடியும்.',
  drought: 'வறட்சி ஆபத்து அதிகமாக உள்ளது. மண் ஈரப்பதம் குறைந்துள்ளது. 24 மணி நேரத்திற்குள் நீர்ப்பாசனம் செய்யுங்கள்.',
  pest: 'பூச்சி ஆபத்து உயர்வாக உள்ளது. வேப்ப எண்ணெய் கரைசல் தெளிக்கவும். பெரோமோன் பொறி வைக்கவும்.',
  weather: 'இன்று: 34°C, 72% ஈரப்பதம். வியாழன், வெள்ளி கனமழை எதிர்பார்க்கப்படுகிறது.',
};

function getReply(text: string, lang: string, replies: ReturnType<typeof buildReplies>): string {
  const l = text.toLowerCase();
  const r = lang === 'Tamil' ? { ...replies, ...tamilOverrides } : replies;

  if (l.includes('hello') || l.includes('hi') || l.includes('vanakkam') || l.includes('hey')) return r.hello;
  if (l.includes('recommend') || l.includes('suggest') || l.includes('advice') || l.includes('what should')) return r.recommendation;
  if (l.includes('drought') || l.includes('dry') || l.includes('moisture') || l.includes('irrigation') || l.includes('water')) return r.drought;
  if (l.includes('flood') || l.includes('rain') || l.includes('waterlog')) return r.flood;
  if (l.includes('pest') || l.includes('insect') || l.includes('borer') || l.includes('aphid') || l.includes('worm')) return r.pest;
  if (l.includes('disease') || l.includes('blast') || l.includes('blight') || l.includes('fungus') || l.includes('spot')) return r.disease;
  if (l.includes('market') || l.includes('price') || l.includes('sell') || l.includes('apmc') || l.includes('msp')) return r.market;
  if (l.includes('weather') || l.includes('temp') || l.includes('forecast') || l.includes('rain')) return r.weather;
  if (l.includes('help') || l.includes('what can') || l.includes('features')) return r.help;

  return `I understand you're asking about "${text}". Your ${replies.hello.includes('%') ? '' : ''}farm risk is at a notable level. For detailed analysis, check the AI Prediction page, or ask me specifically about drought, pests, disease, market prices, or weather.`;
}

export default function AssistantPage() {
  const { selectedFarm, riskData, mlResult, weather } = useApp();
  const farmName = selectedFarm?.name ?? 'Your Farm';
  const crop = selectedFarm?.crop ?? 'Paddy';

  const replies = buildReplies(farmName, crop, riskData, mlResult, weather);

  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: '1', role: 'bot',
    content: replies.hello,
    timestamp: new Date(),
  }]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('English');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Re-initialize greeting when farm changes
  useEffect(() => {
    const newReplies = buildReplies(farmName, crop, riskData, mlResult, weather);
    setMessages([{
      id: Date.now().toString(), role: 'bot',
      content: newReplies.hello,
      timestamp: new Date(),
    }]);
  }, [selectedFarm?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', content: msg, timestamp: new Date() }]);
    setInput('');
    setTyping(true);
    const currentReplies = buildReplies(farmName, crop, riskData, mlResult, weather);
    const reply = getReply(msg, language, currentReplies);
    await new Promise(r => setTimeout(r, Math.min(1400, reply.length * 10)));
    setTyping(false);
    setMessages(p => [...p, { id: (Date.now() + 1).toString(), role: 'bot', content: reply, timestamp: new Date() }]);
  };

  const suggestions = language === 'Tamil' ? SUGGESTIONS_TA : SUGGESTIONS_EN;

  return (
    <div className="space-y-5 pb-8 max-w-3xl">
      <PageHeader
        icon={Bot}
        title="AgroBot"
        subtitle={`AI Agricultural Assistant · ${farmName} · ${crop} · English · Tamil · Hindi`}
        badge="AI Chat"
        gradient="from-[#1a1a3a] via-[#2d2d5a] to-[#1a1a3a]"
        action={
          <div className="flex items-center gap-2">
            <Globe size={13} className="text-green-300" strokeWidth={2} />
            <div className="flex rounded-xl overflow-hidden border border-white/20">
              {languages.map(lang => (
                <button key={lang} onClick={() => setLanguage(lang)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-all ${
                    language === lang ? 'bg-white text-[var(--green-primary)]' : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}>
                  {lang}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Farm context banner */}
      {selectedFarm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-2.5 bg-[var(--green-light)] border border-[var(--green-primary)]/20 rounded-xl">
          <div className="w-2 h-2 rounded-full bg-[var(--green-primary)] animate-pulse" />
          <span className="text-xs font-medium text-[var(--green-primary)]">
            Chatting about <strong>{selectedFarm.name}</strong> · {selectedFarm.crop} · Risk: {riskData.overall}%
          </span>
          <span className="ml-auto text-xs text-[var(--green-primary)]/60">
            Switch farm in My Farms
          </span>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        {/* Chat messages */}
        <div className="h-[440px] overflow-y-auto p-5 space-y-4 bg-[var(--bg)]">
          <AnimatePresence>
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {msg.role === 'bot' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                    <Sprout size={14} className="text-white" strokeWidth={2} />
                  </div>
                )}
                <div className={`max-w-[78%] text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-[var(--green-primary)] text-white rounded-2xl rounded-tr-sm px-4 py-3'
                    : 'bg-white border border-[var(--border)] text-[var(--text-mid)] rounded-2xl rounded-tl-sm px-4 py-3'
                }`}>
                  {msg.content}
                  <div className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-white/50' : 'text-[var(--text-light)]'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}

            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center shrink-0 shadow-sm">
                  <Sprout size={14} className="text-white" strokeWidth={2} />
                </div>
                <div className="bg-white border border-[var(--border)] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 shadow-sm">
                  {[0,1,2].map(i => (
                    <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--green-secondary)]"
                      animate={{ scale: [1, 1.6, 1] }}
                      transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.2 }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div className="px-4 py-2.5 flex gap-2 overflow-x-auto border-t border-[var(--border)] bg-white">
          {suggestions.map((q, i) => (
            <button key={i} onClick={() => send(q)}
              className="shrink-0 flex items-center gap-1 text-xs text-[var(--text-mid)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--green-secondary)] hover:text-[var(--green-primary)] hover:bg-[var(--green-light)] transition-all whitespace-nowrap">
              {q} <ChevronRight size={10} />
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="border-t border-[var(--border)] p-3 flex gap-2 bg-white">
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder={
              language === 'Tamil' ? 'தமிழில் கேளுங்கள்…' :
              language === 'Hindi' ? 'हिंदी में पूछें…' :
              `Ask about ${farmName}'s drought, pests, market prices…`
            }
            className="flex-1 border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-dark)] bg-[var(--bg)] focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30 focus:border-[var(--green-secondary)] transition-all placeholder-[var(--text-light)]"
          />
          <button className="p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-light)] hover:text-[var(--green-primary)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)] transition-all" title="Voice input">
            <Mic size={16} strokeWidth={2} />
          </button>
          <button onClick={() => send()} disabled={!input.trim()}
            className="p-2.5 rounded-xl bg-[var(--green-primary)] text-white disabled:opacity-40 hover:bg-[#1B5E20] active:scale-95 transition-all shadow-sm">
            <Send size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
