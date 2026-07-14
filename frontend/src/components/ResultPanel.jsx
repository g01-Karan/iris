import React from 'react';
import { Award, Percent } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResultPanel({ prediction, loading }) {
  // Safe extraction of values with fallbacks
  const species = prediction?.species || 'unknown';
  const confidence = prediction?.confidence !== undefined ? prediction.confidence : 0;
  const probabilities = prediction?.probabilities || { setosa: 0, versicolor: 0, virginica: 0 };

  // Color mapping based on predicted species (matching Glassmorphism / neon aesthetics)
  const colorMap = {
    setosa: {
      text: 'text-sky-300',
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/30',
      stroke: '#38BDF8',
      fill: 'bg-sky-500',
      glow: 'shadow-[0_0_15px_rgba(56,189,248,0.25)]',
      dropShadow: 'drop-shadow(0 0 4px #38BDF8)'
    },
    versicolor: {
      text: 'text-emerald-300',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      stroke: '#34D399',
      fill: 'bg-emerald-500',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.25)]',
      dropShadow: 'drop-shadow(0 0 4px #34D399)'
    },
    virginica: {
      text: 'text-purple-300',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/30',
      stroke: '#A78BFA',
      fill: 'bg-purple-500',
      glow: 'shadow-[0_0_15px_rgba(167,139,250,0.25)]',
      dropShadow: 'drop-shadow(0 0 4px #A78BFA)'
    },
    unknown: {
      text: 'text-slate-400',
      bg: 'bg-slate-500/10',
      border: 'border-slate-500/30',
      stroke: '#94A3B8',
      fill: 'bg-slate-500',
      glow: '',
      dropShadow: ''
    }
  };

  const activeColors = colorMap[species.toLowerCase()] || colorMap.unknown;
  const confidencePercent = Math.round(confidence * 100);

  // SVG gauge constants
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidencePercent / 100) * circumference;

  return (
    <div className="rounded-3xl p-6 md:p-8 glass-card h-full flex flex-col justify-between gap-6 min-h-[380px]">
      
      {/* Badge Header */}
      <div className="flex justify-between items-center w-full">
        <h3 className="text-base font-extrabold text-slate-300 uppercase tracking-widest font-['Outfit']">
          Prediction Result
        </h3>
        
        {/* Status Badge */}
        <span className={`px-4 py-2 rounded-full border ${activeColors.bg} ${activeColors.text} ${activeColors.border} ${activeColors.glow} text-xs md:text-sm font-extrabold tracking-widest uppercase transition-all duration-300`}>
          {loading ? 'Analyzing...' : species}
        </span>
      </div>

      {/* Dynamic Flower Image (First) */}
      {species !== 'unknown' && !loading && (
        <div className="w-full h-72 rounded-2xl overflow-hidden glass-card-inset border border-white/10 p-2 flex items-center justify-center relative shadow-lg">
          <AnimatePresence mode="wait">
            <motion.img
              key={species}
              src={`/${species.toLowerCase()}.png`}
              alt={species}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="w-full h-full object-cover rounded-xl shadow-inner border border-white/5"
            />
          </AnimatePresence>
        </div>
      )}

      {/* Flower Information / Description (Second) */}
      <div className="w-full border-t border-white/5 pt-4">
        <div className="flex items-center justify-center gap-2 text-white font-extrabold mb-1.5">
          <Award className="w-4 h-4 text-indigo-400" />
          <span className="font-['Outfit'] text-xs uppercase tracking-wider text-slate-300">Flower Information</span>
        </div>
        <p className="text-xs text-slate-400 font-medium leading-relaxed text-center px-2">
          {species !== 'unknown' 
            ? `The neural network predicts this sample is ${species} with ${confidencePercent}% confidence.` 
            : 'Adjust measurements or click a preset to run Keras model inference.'}
        </p>
      </div>

      {/* ANN Classification Certainty Gauge (Third) */}
      <div className="flex flex-col items-center justify-center gap-3 border-t border-white/5 pt-4">
        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-['Outfit']">ANN Certainty Rating</span>
        
        <div className="relative w-32 h-32 flex items-center justify-center rounded-full border border-white/5 bg-slate-950/20 shadow-inner">
          <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 140 140">
            {/* Background track */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              className="fill-none stroke-slate-800/80"
              strokeWidth="6"
            />
            {/* Confidence progress */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              className="fill-none transition-all duration-500 ease-out"
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke={activeColors.stroke}
              style={{ filter: activeColors.dropShadow }}
            />
          </svg>
          
          {/* Inner ring */}
          <div className="w-22 h-22 rounded-full glass-card flex flex-col items-center justify-center border border-white/10 shadow-lg">
            <span className="text-2xl font-black text-white tracking-tight font-mono">
              {loading ? '--' : confidencePercent}%
            </span>
            <span className="text-[8px] font-extrabold text-slate-400 tracking-wider uppercase flex items-center gap-0.5 mt-0.5">
              <Percent className="w-2.5 h-2.5 text-slate-400" />
              Certainty
            </span>
          </div>
        </div>
      </div>

      {/* Probability Bars */}
      <div className="flex flex-col gap-3.5 w-full border-t border-white/5 pt-4">
        {Object.entries(probabilities).map(([key, val]) => {
          const pct = Math.round(val * 100);
          const name = key.charAt(0).toUpperCase() + key.slice(1);
          
          // Specific item color mappings
          const itemColors = colorMap[key.toLowerCase()] || colorMap.unknown;
          
          return (
            <div key={key} className="w-full">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                <span>{name}</span>
                <span className={itemColors.text}>{pct}%</span>
              </div>
              <div className="w-full h-3.5 rounded-full glass-card-inset overflow-hidden p-0.5 border border-white/5">
                <div 
                  className={`h-full rounded-full ${itemColors.fill} ${itemColors.glow} transition-all duration-500 ease-out`}
                  style={{ 
                    width: `${Math.max(4, pct)}%`,
                    filter: `drop-shadow(0 0 3px ${itemColors.stroke})`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
