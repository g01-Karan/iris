import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Box, Info } from 'lucide-react';

// Custom component to handle target coordinate lerping and pulsing scale
function UserInputPoint({ position, species }) {
  const meshRef = useRef();
  
  // Define neon color mappings for predicted species
  const colorMap = {
    setosa: '#38BDF8',       // Neon Sky Blue
    versicolor: '#34D399',   // Neon Green
    virginica: '#A78BFA',    // Neon Purple
    unknown: '#94A3B8'       // Slate Grey
  };

  const color = colorMap[species.toLowerCase()] || colorMap.unknown;
  const targetPos = new THREE.Vector3(position[0], position[1], position[2]);

  useFrame((state) => {
    if (meshRef.current) {
      // Smoothly lerp towards target position (~300-500ms transition)
      meshRef.current.position.lerp(targetPos, 0.15);
      
      // Pulsing scaling effect
      const t = state.clock.getElapsedTime();
      const pulseScale = 0.28 + Math.sin(t * 6) * 0.05;
      meshRef.current.scale.set(pulseScale, pulseScale, pulseScale);
    }
  });

  return (
    <mesh ref={meshRef} position={[position[0], position[1], position[2]]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={1.5}
        roughness={0.1}
        metalness={0.2}
      />
      {/* Subtle outer wireframe ring for high tech aesthetic */}
      <mesh>
        <sphereGeometry args={[1.3, 16, 16]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.2} />
      </mesh>
    </mesh>
  );
}

// Axis grid labels helper
function AxisLabels() {
  return (
    <>
      {/* X Axis: Petal Length */}
      <Html position={[7.5, 0, 4.0]} center>
        <div className="bg-slate-950/80 backdrop-blur-md text-slate-300 text-[10px] px-2.5 py-0.5 rounded font-mono pointer-events-none uppercase tracking-wider font-semibold border border-white/5 shadow-md">
          +X Petal Len
        </div>
      </Html>
      {/* Y Axis: Petal Width */}
      <Html position={[4.0, 3.0, 4.0]} center>
        <div className="bg-slate-950/80 backdrop-blur-md text-slate-300 text-[10px] px-2.5 py-0.5 rounded font-mono pointer-events-none uppercase tracking-wider font-semibold border border-white/5 shadow-md">
          +Y Petal Wid
        </div>
      </Html>
      {/* Z Axis: Sepal Length */}
      <Html position={[4.0, 0, 8.5]} center>
        <div className="bg-slate-950/80 backdrop-blur-md text-slate-300 text-[10px] px-2.5 py-0.5 rounded font-mono pointer-events-none uppercase tracking-wider font-semibold border border-white/5 shadow-md">
          +Z Sepal Len
        </div>
      </Html>
    </>
  );
}

export default function Visualization3D({ dataset, userFeatures, predictedSpecies }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const controlsRef = useRef(null);
  
  // Center of point cloud calculation:
  // Petal Length (X) avg: 3.75, range [1, 7]
  // Petal Width (Y) avg: 1.20, range [0.1, 2.5]
  // Sepal Length (Z) avg: 5.84, range [4.3, 7.9]
  const datasetCenter = [4.0, 1.2, 5.8];

  const speciesColor = (speciesName) => {
    switch (speciesName.toLowerCase()) {
      case 'setosa': return '#38BDF8';     // Neon Blue
      case 'versicolor': return '#34D399'; // Neon Green
      case 'virginica': return '#A78BFA';  // Neon Purple
      default: return '#94A3B8';
    }
  };

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="rounded-3xl p-6 glass-card h-full flex flex-col justify-between gap-4 min-h-[480px] relative">
      
      {/* Top Header Controls */}
      <div className="flex justify-between items-center z-10">
        <div>
          <h3 className="text-base font-extrabold text-slate-200 uppercase tracking-widest font-['Outfit'] flex items-center gap-2">
            <Box className="w-5 h-5 text-indigo-400" />
            3D Feature Space
          </h3>
          <span className="text-[10px] text-slate-400 font-medium font-mono">
            X = Petal L. | Y = Petal W. | Z = Sepal L.
          </span>
        </div>
        
        {/* Reset Camera Button */}
        <button 
          onClick={resetCamera}
          className="w-10 h-10 rounded-full glass-btn flex items-center justify-center text-slate-300 hover:text-white active:scale-95 transition-all"
          title="Reset Camera View"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {/* R3F Canvas Container */}
      <div className="w-full h-84 md:h-96 rounded-2xl glass-card-inset overflow-hidden relative border border-white/5">
        
        <Canvas
          camera={{ position: [8, 6, 11], fov: 45 }}
          shadows
          gl={{ alpha: true }} // Transparent Canvas background to merge with Glassmorphism
        >
          {/* Lighting */}
          <ambientLight intensity={1.2} />
          <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
          <directionalLight position={[-10, 8, -5]} intensity={0.6} />

          {/* Grid Floors / Helper Guidelines (Translucent Dark Mode Grid) */}
          <gridHelper 
            args={[16, 16, '#475569', '#1E293B']} 
            position={[4, 0, 5.8]} 
          />
          
          {/* Axis Labels */}
          <AxisLabels />

          {/* Training Points */}
          {dataset.map((item, idx) => {
            const isHovered = hoveredPoint === item;
            return (
              <mesh
                key={idx}
                position={[item.petal_length, item.petal_width, item.sepal_length]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  setHoveredPoint(item);
                }}
                onPointerOut={(e) => {
                  document.body.style.cursor = 'default';
                  setHoveredPoint(null);
                }}
              >
                <sphereGeometry args={[isHovered ? 0.12 : 0.08, 16, 16]} />
                <meshStandardMaterial 
                  color={speciesColor(item.species)}
                  roughness={0.2}
                  metalness={0.1}
                />
              </mesh>
            );
          })}

          {/* User's Input Pointer (Animated Sphere) */}
          <UserInputPoint
            position={[userFeatures.petal_length, userFeatures.petal_width, userFeatures.sepal_length]}
            species={predictedSpecies}
          />

          {/* Tooltip Overlay inside Canvas */}
          {hoveredPoint && (
            <Html 
              position={[hoveredPoint.petal_length, hoveredPoint.petal_width, hoveredPoint.sepal_length]} 
              center
              distanceFactor={8}
            >
              <div className="bg-slate-950/90 backdrop-blur-md text-slate-300 text-[10px] p-2.5 rounded-lg shadow-xl border border-white/10 flex flex-col gap-1 pointer-events-none select-none min-w-[120px] font-mono leading-none">
                <span className="font-extrabold uppercase text-slate-200 tracking-wider">
                  {hoveredPoint.species}
                </span>
                <div className="h-px bg-white/10 my-0.5" />
                <span>Petal L: {hoveredPoint.petal_length.toFixed(1)} cm</span>
                <span>Petal W: {hoveredPoint.petal_width.toFixed(1)} cm</span>
                <span>Sepal L: {hoveredPoint.sepal_length.toFixed(1)} cm</span>
                <span>Sepal W: {hoveredPoint.sepal_width.toFixed(1)} cm</span>
              </div>
            </Html>
          )}

          {/* Controls */}
          <OrbitControls 
            ref={controlsRef}
            target={datasetCenter}
            enableDamping
            dampingFactor={0.05}
            maxPolarAngle={Math.PI / 2.1} // Avoid going below grid
            minDistance={4}
            maxDistance={20}
          />
        </Canvas>

        {/* Muted Instructions Label */}
        <div className="absolute bottom-3 left-3 glass-card-inset border border-white/10 px-3 py-1.5 rounded-xl text-[10px] text-slate-400 font-bold flex items-center gap-1.5 pointer-events-none select-none shadow-sm">
          <Info className="w-3.5 h-3.5 text-indigo-400" />
          Drag to rotate • Scroll to zoom
        </div>
      </div>
      
      {/* Color Legend */}
      <div className="flex gap-4 items-center justify-center flex-wrap pt-2 border-t border-slate-700/30">
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
          <span className="text-xs font-bold text-slate-300 font-mono">Setosa</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full bg-[#34D399] shadow-[0_0_8px_#34D399]" />
          <span className="text-xs font-bold text-slate-300 font-mono">Versicolor</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full bg-[#A78BFA] shadow-[0_0_8px_#A78BFA]" />
          <span className="text-xs font-bold text-slate-300 font-mono">Virginica</span>
        </div>
        <div className="flex items-center gap-1.5 ml-2 border-l border-slate-700/50 pl-3">
          <div className="w-3.5 h-3.5 rounded-full bg-white animate-pulse border border-indigo-400 shadow-[0_0_8px_#ffffff]" />
          <span className="text-xs font-extrabold text-slate-200">Your Sample</span>
        </div>
      </div>

    </div>
  );
}
