import React from 'react';
import { Leaf, Cpu } from 'lucide-react';

export default function Header({ apiConnected }) {
  return (
    <header className="w-full rounded-3xl p-6 md:p-8 mb-8 glass-card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div className="flex items-center gap-4">
        {/* Glowing Leaf Icon */}
        <div className="p-4 rounded-2xl glass-card-inset text-emerald-400">
          <Leaf className="w-8 h-8 animate-pulse filter drop-shadow-[0_0_8px_#34D399]" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-['Outfit'] tracking-tight text-white flex items-center gap-2">
            IrisSense 
            <span className="text-[10px] px-2.5 py-1 rounded-full glass-card-inset border-slate-700/50 text-slate-400 font-mono">
              v1.0
            </span>
          </h1>
          <p className="text-sm md:text-base text-slate-400 mt-1 font-medium">
            Interactive ANN species classifier & 3D dataset explorer
          </p>
        </div>
      </div>
      
      {/* API Connection Badge */}
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl glass-card-inset">
        <div className={`w-3 h-3 rounded-full ${apiConnected ? 'bg-emerald-400 shadow-[0_0_10px_#34D399]' : 'bg-rose-500 shadow-[0_0_10px_#F43F5E]'} transition-all duration-500`} />
        <span className="text-xs md:text-sm font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
          <Cpu className="w-4 h-4 text-slate-400" />
          {apiConnected ? 'Brain Connected' : 'Connecting to Brain...'}
        </span>
      </div>
    </header>
  );
}
