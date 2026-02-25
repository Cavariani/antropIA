import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Settings, Zap, X, Terminal, Disc, AudioLines, Cpu, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

// --- COMPONENTE: WARP GRID (Subtle & Dotted) ---
const WarpGrid = () => {
  const canvasRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const spacing = 50; 
    let cols, rows;
    let points = [];

    const initGrid = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / spacing) + 1;
      rows = Math.ceil(canvas.height / spacing) + 1;
      points = [];
      
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          points.push({
            x: x * spacing,
            y: y * spacing,
            originX: x * spacing,
            originY: y * spacing,
            vx: 0, vy: 0
          });
        }
      }
    };

    window.addEventListener('resize', initGrid);
    initGrid();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'; 
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]); 

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        
        const dx = mousePos.x - p.x;
        const dy = mousePos.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 150;

        if (dist < maxDist) {
           const force = (maxDist - dist) / maxDist;
           const angle = Math.atan2(dy, dx);
           const push = force * 1.5; 
           
           p.vx -= Math.cos(angle) * push;
           p.vy -= Math.sin(angle) * push;
        }

        const spring = 0.1;
        const friction = 0.9;
        p.vx += (p.originX - p.x) * spring;
        p.vy += (p.originY - p.y) * spring;
        p.vx *= friction;
        p.vy *= friction;
        p.x += p.vx;
        p.y += p.vy;
      }

      ctx.beginPath();
      for (let y = 0; y < rows; y++) {
         for (let x = 0; x < cols - 1; x++) {
            const idx = y * cols + x;
            if (x === 0) ctx.moveTo(points[idx].x, points[idx].y);
            ctx.lineTo(points[idx + 1].x, points[idx + 1].y);
         }
      }
      ctx.stroke();

      ctx.beginPath();
      for (let x = 0; x < cols; x++) {
         for (let y = 0; y < rows - 1; y++) {
            const idx = y * cols + x;
            const idxBelow = (y + 1) * cols + x;
            if (y === 0) ctx.moveTo(points[idx].x, points[idx].y);
            ctx.lineTo(points[idxBelow].x, points[idxBelow].y);
         }
      }
      ctx.stroke();

      animationFrameId = window.requestAnimationFrame(draw);
    };
    draw();

    const handleMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', initGrid);
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [mousePos]);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,5,5,0.8)_100%)]"></div>
    </>
  );
};

// --- NAVBAR ---
const Navbar = () => (
  <header className="h-24 flex items-center justify-center relative z-50 pointer-events-none">
    <div className="bg-[#0a0a0a]/80 backdrop-blur-md border border-white/5 px-8 py-3 rounded-full shadow-2xl flex items-center gap-5 group pointer-events-auto transition-transform hover:scale-105">
      <div className="relative">
         <div className="absolute inset-0 bg-neon-cyan/20 blur-md rounded-full animate-pulse"></div>
         <AudioLines className="text-neon-cyan w-6 h-6 relative z-10" />
      </div>
      <div className="flex flex-col">
         <h1 className="text-2xl font-bold tracking-[0.2em] text-white font-display uppercase leading-none">
           ANTROP<span className="text-neon-cyan">.IA</span>
         </h1>
      </div>
      <div className="h-6 w-[1px] bg-white/10 mx-2"></div>
      <div className="text-[9px] font-code text-zinc-500 uppercase tracking-widest">
            V4.6.3
      </div>
    </div>
  </header>
);

const EditableMessage = ({ msg, onUpdate, role }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(msg.text);

  useEffect(() => { setText(msg.text); }, [msg.text]);

  const handleBlur = () => { setIsEditing(false); onUpdate(text); };

  if (isEditing) {
    return (
      <textarea 
        autoFocus value={text} onChange={(e) => setText(e.target.value)} onBlur={handleBlur}
        className="w-full bg-transparent text-white font-code text-sm p-0 outline-none resize-none overflow-hidden leading-relaxed min-h-[24px]"
      />
    );
  }

  return (
    <div onClick={() => setIsEditing(true)} className={`relative group cursor-pointer leading-relaxed ${role === 'ai' ? 'text-neon-cyan drop-shadow-[0_0_5px_rgba(0,243,255,0.4)]' : 'text-zinc-100'}`}>
      {text}
      {msg.typing && <span className="inline-block w-2 h-4 bg-neon-cyan ml-1 animate-pulse align-middle shadow-[0_0_8px_cyan]"/>}
    </div>
  );
};

// --- METER ---
const FreshAirMeter = ({ value }) => {
  const percent = Math.min(100, Math.max(0, value));
  const rotation = (percent / 100) * 180 - 90;
  
  let colorClass = "text-white opacity-60"; 
  let glowColor = "shadow-white";
  
  if (percent > 0) { colorClass = "text-blue-500"; glowColor = "shadow-blue-500"; }
  if (percent > 20) { colorClass = "text-cyan-400"; glowColor = "shadow-cyan-400"; }
  if (percent > 40) { colorClass = "text-emerald-400"; glowColor = "shadow-emerald-400"; }
  if (percent > 60) { colorClass = "text-yellow-400"; glowColor = "shadow-yellow-400"; }
  if (percent > 80) { colorClass = "text-orange-500"; glowColor = "shadow-orange-500"; }
  if (percent > 95) { colorClass = "text-red-600 animate-pulse"; glowColor = "shadow-red-600"; }

  return (
    <div className="relative w-72 h-36 overflow-hidden flex justify-center items-end select-none pointer-events-none mb-3">
       <svg viewBox="0 0 200 100" className="absolute bottom-0 w-full h-full opacity-30">
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#444" strokeWidth="1" />
          {[...Array(21)].map((_, i) => {
             const isMajor = i % 5 === 0;
             const angle = (i / 20) * 180; 
             const rad = (angle * Math.PI) / 180;
             const x1 = 100 - 80 * Math.cos(rad);
             const y1 = 100 - 80 * Math.sin(rad);
             const x2 = 100 - (80 - (isMajor?10:5)) * Math.cos(rad);
             const y2 = 100 - (80 - (isMajor?10:5)) * Math.sin(rad);
             return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={isMajor ? "#888" : "#333"} strokeWidth={isMajor ? 2 : 1} />;
          })}
       </svg>
       
       <motion.div 
         className="absolute bottom-0 left-1/2 w-0.5 h-[100px] bg-gradient-to-t from-transparent to-white origin-bottom"
         animate={{ rotate: rotation }}
         transition={{ type: "spring", stiffness: 80, damping: 15 }}
         style={{ zIndex: 10, marginLeft: '-0.25px' }}
       >
         <div className={`w-2 h-2 rounded-full absolute top-0 -left-[3px] shadow-[0_0_15px_currentColor] ${percent > 0 ? colorClass.split(' ')[0] : 'bg-zinc-500'}`}></div>
       </motion.div>
       
       <div className={`absolute bottom-4 font-display text-5xl font-bold drop-shadow-2xl tracking-widest ${colorClass} transition-colors duration-300`}>
         {Math.round(percent)}%
       </div>
    </div>
  );
};

const MetalKnob = ({ label, value, onChange }) => {
  const knobRef = useRef(null);
  const handleMouseDown = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startValue = value;
    const handleMouseMove = (ev) => {
      const delta = startY - ev.clientY;
      onChange(Math.min(100, Math.max(0, startValue + delta)));
    };
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  const rotation = (value / 100) * 270 - 135;
  const isCritical = value > 95;

  return (
    <div className="flex flex-col items-center gap-4 select-none transform hover:scale-105 transition-transform duration-300">
      <div ref={knobRef} onMouseDown={handleMouseDown} className="relative w-28 h-28 cursor-ns-resize group active:scale-95 transition-transform">
        <div className="absolute inset-0 rounded-full bg-black shadow-[0_15px_35px_rgba(0,0,0,1)] translate-y-3"></div>
        <svg viewBox="0 0 100 100" className="w-full h-full relative z-10 filter drop-shadow-2xl">
          <defs>
            <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#222" />
              <stop offset="100%" stopColor="#080808" />
            </linearGradient>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#333" />
              <stop offset="100%" stopColor="#000" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="48" fill="url(#ringGrad)" stroke="#111" strokeWidth="1" />
          <circle cx="50" cy="50" r="40" fill="url(#metalGrad)" className="group-hover:brightness-110 transition-all" />
          <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="1 3" />
        </svg>
        <motion.div className="absolute inset-0" animate={{ rotate: rotation }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
           <div className="absolute top-4 left-1/2 w-1.5 h-6 -ml-[3px] bg-black rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]"></div>
           <div className={`absolute top-4 left-1/2 w-0.5 h-3 -ml-[1px] rounded-full transition-all duration-300 ${isCritical ? 'bg-red-500 shadow-[0_0_10px_red]' : (value > 0 ? 'bg-neon-cyan shadow-[0_0_10px_cyan]' : 'bg-zinc-600')}`}></div>
        </motion.div>
      </div>
      <div className="text-center relative">
         <div className={`text-xs tracking-[0.3em] font-display font-bold uppercase mb-1 transition-colors ${isCritical ? 'text-red-500 drop-shadow-[0_0_5px_red]' : (value > 0 ? 'text-neon-cyan drop-shadow-[0_0_5px_rgba(0,243,255,0.5)]' : 'text-zinc-600')}`}>
            {label}
         </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [knobs, setKnobs] = useState({ k1: 0, k2: 0 });
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingText, setThinkingText] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  
  // Áudio removido daqui

  const [config, setConfig] = useState({
    welcomeMessage: 'AGUARDANDO INPUT...',
    triggerText: '',
    aiResponse: '',
    thoughtLines: [],
    timePerThought: 2000,
    typeSpeed: 30,
    hackerMode: false,
    knob1Label: 'INTENSIDADE',
    knob2Label: 'CRIAÇÃO'
  });

  const messagesEndRef = useRef(null);
  const hackerIndex = useRef(0);
  const particlesInit = useCallback(async engine => await loadSlim(engine), []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, thinkingText]);

  const handleInput = (e) => {
    // Som removido
    if (config.hackerMode && config.triggerText) {
      const nextChar = config.triggerText[hackerIndex.current] || '';
      if (nextChar) {
        setInputValue(prev => prev + nextChar);
        hackerIndex.current += 1;
      }
    } else {
      setInputValue(e.target.value); 
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() && !config.hackerMode) return;
    // Som removido
    setMessages(prev => [...prev, { role: 'user', text: inputValue }]);
    setInputValue('');
    hackerIndex.current = 0;

    const shouldTrigger = config.hackerMode || inputValue.toLowerCase().includes(config.triggerText.toLowerCase());

    if (shouldTrigger && config.aiResponse) {
      setIsThinking(true);
      const lines = config.thoughtLines.filter(l => l.trim() !== '');
      if (lines.length > 0) {
        for (const line of lines) {
           setThinkingText(line);
           await new Promise(r => setTimeout(r, config.timePerThought));
        }
      } else {
         setThinkingText("PROCESSANDO...");
         await new Promise(r => setTimeout(r, 2000));
      }
      setThinkingText('');
      setIsThinking(false);
      
      // Som removido
      setTimeout(() => typewriterResponse(config.aiResponse), 100);
    }
  };

  const typewriterResponse = (text) => {
    if (!text) return;
    let i = 0;
    setMessages(prev => [...prev, { role: 'ai', text: '', typing: true }]);
    const interval = setInterval(() => {
      setMessages(prev => {
        const newMessages = [...prev];
        if (newMessages.length === 0) return prev;
        const lastMsgIndex = newMessages.length - 1;
        const currentText = text.substring(0, i + 1);
        newMessages[lastMsgIndex] = { ...newMessages[lastMsgIndex], text: currentText };
        return newMessages;
      });
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setMessages(prev => {
            const copy = [...prev];
            if (copy.length > 0) copy[copy.length-1].typing = false;
            return copy;
        });
      }
    }, config.typeSpeed);
  };

  const handleUpdateMessage = (index, newText) => {
    setMessages(prev => { const copy = [...prev]; copy[index] = { ...copy[index], text: newText }; return copy; });
  };

  const addThought = () => setConfig(prev => ({ ...prev, thoughtLines: [...prev.thoughtLines, ''] }));
  const removeThought = (idx) => setConfig(prev => ({ ...prev, thoughtLines: prev.thoughtLines.filter((_, i) => i !== idx) }));
  const updateThought = (idx, val) => setConfig(prev => { const newLines = [...prev.thoughtLines]; newLines[idx] = val; return { ...prev, thoughtLines: newLines }; });

  const meterValue = (knobs.k1 + knobs.k2) / 2;
  
  // PARTICLES LOGIC
  let pColor = "#3b82f6"; let pSpeed = 0.5; let pOpacity = 0.3; let pSize = 1; let pDir = "none"; let pStraight = false;
  if (meterValue > 20) { pColor = "#22d3ee"; pSpeed = 1; }
  if (meterValue > 40) { pColor = "#10b981"; pSpeed = 2; pSize = 2; }
  if (meterValue > 60) { pColor = "#facc15"; pSpeed = 5; pDir = "top"; }
  if (meterValue > 80) { pColor = "#f97316"; pSpeed = 10; pOpacity = 0.7; }
  if (meterValue > 95) { pColor = "#ef4444"; pSpeed = 25; pDir = "right"; pStraight = true; pOpacity = 1; }
  const isGlitch = meterValue > 98;

  return (
    <div className={`h-screen w-screen bg-[#050505] flex flex-col relative overflow-hidden font-sans text-zinc-300 ${isGlitch ? 'glitch-active' : ''}`}>
      <WarpGrid />
      <Navbar />

      <div className="flex-1 relative overflow-hidden flex flex-col items-center z-10">
         <div className="relative w-full h-full overflow-y-auto space-y-8 px-6 chat-scroll pb-10 pt-10 flex flex-col">
            {messages.length === 0 && (
              <div className="flex-1 flex items-center justify-center">
                 <h2 className="text-3xl md:text-5xl text-zinc-800 font-display font-bold tracking-[0.2em] text-center select-none uppercase opacity-60 animate-pulse welcome-anim">
                   {config.welcomeMessage}
                 </h2>
              </div>
            )}
            {messages.map((msg, idx) => (
              <motion.div initial={{opacity: 0, x: msg.role === 'user' ? 100 : -100}} animate={{opacity: 1, x: 0}} key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[70%] py-6 px-10 text-lg shadow-2xl backdrop-blur-md font-code leading-relaxed relative ${msg.role === 'user' ? 'bg-zinc-900/90 border-l border-zinc-700 rounded-l-3xl text-zinc-200 mr-[-24px]' : 'bg-black/80 border-r border-neon-cyan/40 rounded-r-3xl text-neon-cyan ml-[-24px] shadow-[10px_0_30px_rgba(0,243,255,0.05)]'}`}>
                   <EditableMessage msg={msg} role={msg.role} onUpdate={(txt) => handleUpdateMessage(idx, txt)} />
                 </div>
              </motion.div>
            ))}
            <AnimatePresence>
              {isThinking && (
                <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="flex justify-start w-full pl-8">
                   <div className="text-neon-cyan/70 font-code text-sm uppercase tracking-widest animate-pulse flex items-center gap-3">
                      <Cpu size={16} className="animate-spin" />
                      {thinkingText}
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
         </div>
      </div>

      <div className="h-[280px] bg-[#0c0c0c]/90 backdrop-blur texture-carbon relative flex items-center justify-center gap-16 px-8 border-t border-white/5 shadow-[0_-10px_50px_rgba(0,0,0,0.7)] z-30">
        <MetalKnob label={config.knob1Label} value={knobs.k1} onChange={v => setKnobs(p => ({...p, k1: v}))} />
        <div className="w-full max-w-xl h-full flex flex-col justify-end pb-8 relative">
           <div className={`absolute top-6 left-0 w-full h-40 bg-black rounded-[3rem] border overflow-hidden transition-all duration-700 ${meterValue > 80 ? 'border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.2)]' : 'border-zinc-800 shadow-inner'}`}>
              <Particles id="tsparticles" init={particlesInit} options={{ fullScreen: { enable: false }, fpsLimit: 60, particles: { color: { value: pColor }, move: { enable: true, speed: pSpeed, direction: pDir, random: !pStraight, straight: pStraight, outModes: "out" }, number: { value: meterValue > 60 ? 100 : 40, density: { enable: true, area: 800 } }, opacity: { value: pOpacity }, size: { value: { min: 1, max: pSize + 1 } }, links: { enable: meterValue < 90, distance: 100, color: pColor, opacity: 0.15 }, }, }} className="w-full h-full absolute inset-0" />
              <div className="absolute inset-0 flex items-end justify-center pb-2 z-10"><FreshAirMeter value={meterValue} /></div>
           </div>
           <div className="relative mt-auto z-20 group">
              <div className="absolute inset-0 bg-neon-cyan/5 blur-md rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
              <div className="relative flex items-center bg-[#050505] border border-zinc-700 rounded-lg overflow-hidden group-focus-within:border-neon-cyan/50 transition-colors">
                  <span className="pl-4 text-zinc-600"><Terminal size={16} /></span>
                  <input value={inputValue} onChange={handleInput} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Comando..." className="w-full bg-transparent text-zinc-300 font-code p-3 focus:outline-none placeholder:text-zinc-700 text-sm tracking-wide" spellCheck="false" />
                  <button onClick={handleSend} className="p-3 text-zinc-500 hover:text-white transition-colors"><Zap size={16} className={inputValue ? "text-neon-cyan drop-shadow-[0_0_5px_cyan]" : ""} /></button>
              </div>
           </div>
        </div>
        <MetalKnob label={config.knob2Label} value={knobs.k2} onChange={v => setKnobs(p => ({...p, k2: v}))} />
        <button onClick={() => setShowAdmin(true)} className="absolute top-4 right-4 text-zinc-800 hover:text-zinc-400 p-2 transition-colors"><Settings size={20} /></button>
      </div>

      {showAdmin && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-8">
           <div className="bg-[#111] border border-zinc-800 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl p-8 shadow-2xl relative no-scrollbar">
              <button onClick={() => setShowAdmin(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white"><X size={24}/></button>
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 border-b border-zinc-800 pb-4"><Settings size={24} className="text-neon-cyan"/> DIRETOR DE CENA</h2>
              <div className="grid grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div><label className="text-xs text-neon-cyan font-bold block mb-2 uppercase tracking-wider">Texto Inicial</label><input className="w-full bg-black border border-zinc-700 p-3 rounded-lg text-white font-display text-sm focus:border-neon-cyan outline-none transition-colors" value={config.welcomeMessage} onChange={e => setConfig({...config, welcomeMessage: e.target.value})} /></div>
                    <div><label className="text-xs text-neon-cyan font-bold block mb-2 uppercase tracking-wider">Gatilho (Usuário)</label><input className="w-full bg-black border border-zinc-700 p-3 rounded-lg text-white focus:border-neon-cyan outline-none transition-colors" value={config.triggerText} onChange={e => setConfig({...config, triggerText: e.target.value})} /></div>
                    <div><label className="text-xs text-neon-cyan font-bold block mb-2 uppercase tracking-wider">Resposta da IA</label><textarea className="w-full bg-black border border-zinc-700 p-3 rounded-lg text-white h-24 focus:border-neon-cyan outline-none transition-colors resize-none" value={config.aiResponse} onChange={e => setConfig({...config, aiResponse: e.target.value})} /></div>
                 </div>
                 <div className="space-y-6">
                    <div className="bg-zinc-900/50 p-5 rounded-xl border border-zinc-800">
                       <div className="flex justify-between items-center mb-4"><label className="text-xs text-zinc-400 font-bold uppercase">Pensamentos ({config.thoughtLines.length})</label><button onClick={addThought} className="p-1 bg-neon-cyan text-black rounded hover:bg-white"><Plus size={14}/></button></div>
                       <div className="max-h-40 overflow-y-auto pr-2 space-y-2 no-scrollbar">{config.thoughtLines.map((line, idx) => (<div key={idx} className="flex gap-2"><input className="flex-1 bg-black border border-zinc-800 p-2 text-xs text-neon-cyan font-code rounded" placeholder={`Pensamento ${idx + 1}...`} value={line} onChange={e => updateThought(idx, e.target.value)} /><button onClick={() => removeThought(idx)} className="text-zinc-600 hover:text-red-500"><Trash2 size={14}/></button></div>))}</div>
                       <div className="mt-4 border-t border-zinc-800 pt-3"><label className="text-[10px] text-zinc-500 uppercase block mb-2 font-bold">Tempo por frase: {(config.timePerThought/1000).toFixed(1)}s</label><input type="range" min="500" max="5000" step="500" className="w-full accent-neon-cyan" value={config.timePerThought} onChange={e => setConfig({...config, timePerThought: Number(e.target.value)})} /></div>
                    </div>
                    <div className="flex items-center justify-between bg-zinc-900 p-4 rounded-xl border border-neon-cyan/20 cursor-pointer" onClick={() => setConfig({...config, hackerMode: !config.hackerMode})}><div><span className="font-bold text-white block text-sm">MAGIC TYPING</span></div><div className={`w-10 h-6 rounded-full p-1 transition-colors ${config.hackerMode ? 'bg-neon-cyan' : 'bg-zinc-700'}`}><div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${config.hackerMode ? 'translate-x-4' : ''}`}></div></div></div>
                    <div className="grid grid-cols-2 gap-4"><div><label className="text-[10px] text-zinc-500 uppercase block mb-1 font-bold">Knob Esq.</label><input className="w-full bg-black p-2 text-center border border-zinc-800 rounded text-white text-sm" value={config.knob1Label} onChange={e => setConfig({...config, knob1Label: e.target.value})} /></div><div><label className="text-[10px] text-zinc-500 uppercase block mb-1 font-bold">Knob Dir.</label><input className="w-full bg-black p-2 text-center border border-zinc-800 rounded text-white text-sm" value={config.knob2Label} onChange={e => setConfig({...config, knob2Label: e.target.value})} /></div></div>
                 </div>
              </div>
              <div className="mt-8 flex justify-end"><button onClick={() => setShowAdmin(false)} className="bg-neon-cyan text-black font-bold px-8 py-3 rounded-full hover:bg-white transition-colors shadow-lg">SALVAR E FECHAR</button></div>
           </div>
        </div>
      )}
    </div>
  );
}