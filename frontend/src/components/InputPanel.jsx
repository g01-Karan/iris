import React, { useRef } from 'react';
import { Sliders, Sparkles } from 'lucide-react';

// Custom Dial Input Component with Glassmorphism and Neon Glow
function DialInput({ label, value, min, max, unit = 'cm', onChange }) {
  const dialRef = useRef(null);

  // Normalize value to a percentage (0 to 1)
  const percentage = (value - min) / (max - min);
  const rotation = percentage * 360; // 0 to 360 degrees

  // SVG Circular progress properties
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - percentage * circumference;

  const handleUpdate = (clientX, clientY) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    
    // Get angle in degrees (0 to 360, starting from top/12 o'clock)
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    angle = (angle + 90 + 360) % 360; // Shift by 90 deg so 0 is at top
    
    // Map angle to value
    const pct = angle / 360;
    const rawVal = min + pct * (max - min);
    
    // Constrain and round to 1 decimal place
    const rounded = Math.max(min, Math.min(max, Math.round(rawVal * 10) / 10));
    onChange(rounded);
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      handleUpdate(moveEvent.clientX, moveEvent.clientY);
    };
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    handleUpdate(e.clientX, e.clientY);
  };

  const handleTouchStart = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const handleTouchMove = (moveEvent) => {
      const t = moveEvent.touches[0];
      handleUpdate(t.clientX, t.clientY);
    };
    const handleTouchEnd = () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);
    handleUpdate(touch.clientX, touch.clientY);
  };

  // Quick button helpers
  const stepUp = () => onChange(Math.min(max, Math.round((value + 0.1) * 10) / 10));
  const stepDown = () => onChange(Math.max(min, Math.round((value - 0.1) * 10) / 10));

  return (
    <div className="flex flex-col items-center p-5 rounded-2xl border border-white/5 bg-slate-900/30 shadow-lg w-full">
      <span className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 font-['Outfit']">
        {label}
      </span>
      
      {/* Dial Container */}
      <div 
        ref={dialRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative w-36 h-36 flex items-center justify-center rounded-full border border-white/10 bg-slate-950/20 shadow-inner cursor-pointer select-none active:scale-98 transition-transform"
      >
        {/* SVG Progress Circle */}
        <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 140 140">
          {/* Background track (inset groove) */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            className="fill-none stroke-slate-800/80"
            strokeWidth="6"
          />
          {/* Foreground progress */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            className="fill-none stroke-indigo-400 transition-all duration-150"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 4px #818CF8)' }}
          />
        </svg>
        
        {/* Center Knob */}
        <div className="w-26 h-26 rounded-full glass-card flex flex-col items-center justify-center border border-white/10 z-10 shadow-lg">
          <span className="text-xl font-black text-white tracking-tight font-mono">
            {value.toFixed(1)}
          </span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
            {unit}
          </span>
        </div>
        
        {/* Rotational indicator dot */}
        <div 
          className="absolute w-3 h-3 rounded-full bg-white border-2 border-indigo-400 shadow-[0_0_8px_#ffffff] z-20 pointer-events-none transition-all duration-150"
          style={{
            transform: `rotate(${rotation}deg) translateY(-${radius}px)`,
          }}
        />
      </div>
      
      {/* Step Adjusters */}
      <div className="flex gap-4 mt-4">
        <button 
          onClick={stepDown}
          className="w-8 h-8 rounded-full glass-btn flex items-center justify-center font-bold text-sm"
        >
          -
        </button>
        <button 
          onClick={stepUp}
          className="w-8 h-8 rounded-full glass-btn flex items-center justify-center font-bold text-sm"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function InputPanel({ features, onChange, presets }) {
  const sliders = [
    { key: 'sepal_length', label: 'Sepal Length', min: 4.0, max: 8.0 },
    { key: 'sepal_width', label: 'Sepal Width', min: 2.0, max: 4.5 },
    { key: 'petal_length', label: 'Petal Length', min: 1.0, max: 7.0 },
    { key: 'petal_width', label: 'Petal Width', min: 0.1, max: 2.5 },
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Sliders Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {sliders.map(({ key, label, min, max }) => (
          <DialInput
            key={key}
            label={label}
            value={features[key]}
            min={min}
            max={max}
            onChange={(val) => onChange(key, val)}
          />
        ))}
      </div>

      {/* Quick Presets Section */}
      <div className="rounded-3xl p-6 glass-card-inset border border-white/5">
        <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-widest flex items-center gap-2 mb-4 font-['Outfit']">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          Quick Species Presets
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => preset.onSelect()}
              className="py-3 px-4 rounded-2xl glass-btn flex flex-col items-center justify-center gap-1 hover:scale-102 active:scale-98"
            >
              <span className="text-xs font-extrabold text-white uppercase tracking-wider font-['Outfit']">
                {preset.name.replace(' Preset', '')}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold font-mono">
                {preset.values.sepal_length.toFixed(1)} / {preset.values.petal_length.toFixed(1)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
