import React, { useState } from 'react';
import { TurbofanEngine, CycleTelemetry, SubsystemHealth } from '../types';
import { computeSubsystemHealth } from '../data/cmapssEngines';
import { Flame, Wind, Gauge, Activity, AlertTriangle, Layers, Info } from 'lucide-react';

interface TurbofanCrossSectionProps {
  engine: TurbofanEngine;
  currentTelemetry: CycleTelemetry;
  selectedSensorCode: string;
  onSelectSensor: (sensorCode: string) => void;
}

export const TurbofanCrossSection: React.FC<TurbofanCrossSectionProps> = ({
  engine,
  currentTelemetry,
  selectedSensorCode,
  onSelectSensor,
}) => {
  const [activeModule, setActiveModule] = useState<'Fan' | 'LPC' | 'HPC' | 'Combustor' | 'HPT' | 'LPT' | 'Nozzle' | null>(null);

  const subsystems = computeSubsystemHealth(currentTelemetry, engine);

  const getModuleColor = (health: number) => {
    if (health <= 30) return { fill: 'fill-red-500/20', stroke: 'stroke-red-500', glow: 'text-red-400', badge: 'badge-elegant badge-danger' };
    if (health <= 70) return { fill: 'fill-amber-500/20', stroke: 'stroke-amber-500', glow: 'text-amber-400', badge: 'badge-elegant badge-warning' };
    return { fill: 'fill-blue-500/20', stroke: 'stroke-blue-400', glow: 'text-blue-300', badge: 'badge-elegant badge-accent' };
  };

  const fanColor = getModuleColor(subsystems.fanModule);
  const lpcColor = getModuleColor(subsystems.lpcModule);
  const hpcColor = getModuleColor(subsystems.hpcModule);
  const combColor = getModuleColor(subsystems.combustorModule);
  const hptColor = getModuleColor(subsystems.hptModule);
  const lptColor = getModuleColor(subsystems.lptModule);
  const nozzColor = getModuleColor(subsystems.exhaustNozzle);

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between">
      {/* Title & Engine Specs Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#3b82f6]">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f4f6] flex items-center gap-2">
              Turbofan Cross-Section & Thermal Telemetry
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111827] text-[#9ca3af] border border-[#374151]">
                {engine.engineModel}
              </span>
            </h3>
            <p className="text-xs text-[#9ca3af]">
              Interactive 2-Spool High-Bypass Gas Turbine Engine Schematic (Click any component for telemetry breakdown)
            </p>
          </div>
        </div>

        {/* EGT & Vibration Live Gauges */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#374151] flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-[#ef4444] animate-pulse" />
            <div>
              <span className="text-[9px] uppercase font-bold text-[#9ca3af] block">EGT (T50)</span>
              <span className="text-xs font-mono font-bold text-[#ef4444]">{currentTelemetry.s4}°R</span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#374151] flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[#f59e0b]" />
            <div>
              <span className="text-[9px] uppercase font-bold text-[#9ca3af] block">Vibration</span>
              <span className="text-xs font-mono font-bold text-[#f59e0b]">{currentTelemetry.vibrationG} g</span>
            </div>
          </div>
        </div>
      </div>

      {/* SVG Engine Cutaway Blueprint */}
      <div className="relative w-full aspect-[2.4/1] min-h-[220px] bg-gradient-to-b from-[#0b0f19] via-[#111827] to-[#0b0f19] rounded-xl border border-[#374151] overflow-hidden flex items-center justify-center p-2">
        {/* Background Airflow Grid & Flow Lines */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
        
        {/* Flow Particles indicator */}
        <div className="absolute top-3 left-4 text-[10px] font-mono text-[#3b82f6]/90 flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 animate-pulse" />
          <span>INLET AIRFLOW (T2: {currentTelemetry.s1}°R | P2: {currentTelemetry.s5} psia)</span>
        </div>

        <svg
          viewBox="0 0 960 400"
          className="w-full h-full max-h-[320px] drop-shadow-[0_0_25px_rgba(0,0,0,0.8)]"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="bypassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="coreThermalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#ef4444" stopOpacity="0.7" />
              <stop offset="85%" stopColor="#dc2626" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="shaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4b5563" />
              <stop offset="50%" stopColor="#9ca3af" />
              <stop offset="100%" stopColor="#374151" />
            </linearGradient>
          </defs>

          {/* Outer Nacelle & Bypass Duct Cowling */}
          <path
            d="M 60 70 Q 200 40 500 45 Q 750 50 860 110 L 840 140 Q 650 90 400 95 L 180 100 Z"
            className="fill-[#1f2937]/90 stroke-[#4b5563] stroke-[2]"
          />
          <path
            d="M 60 330 Q 200 360 500 355 Q 750 350 860 290 L 840 260 Q 650 310 400 305 L 180 300 Z"
            className="fill-[#1f2937]/90 stroke-[#4b5563] stroke-[2]"
          />

          {/* Bypass Air Stream Flow */}
          <path
            d="M 180 100 Q 400 95 650 90 L 840 140 L 840 160 Q 650 110 400 115 L 180 120 Z"
            fill="url(#bypassGrad)"
            className="animate-pulse-subtle"
          />
          <path
            d="M 180 280 Q 400 285 650 290 L 840 240 L 840 260 Q 650 310 400 305 L 180 300 Z"
            fill="url(#bypassGrad)"
            className="animate-pulse-subtle"
          />

          {/* Core Engine Casing Center Body */}
          <path
            d="M 180 130 L 400 135 L 750 145 L 880 180 L 880 220 L 750 255 L 400 265 L 180 270 Z"
            fill="url(#coreThermalGrad)"
            className="stroke-[#374151] stroke-[2]"
          />

          {/* Low-Pressure Fan & Spinner */}
          <g
            id="engine-fan-module"
            className={`cursor-pointer transition-all ${activeModule === 'Fan' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('Fan');
              onSelectSensor('s8'); // Nf Fan speed
            }}
          >
            {/* Nose Cone / Spinner */}
            <path
              d="M 80 200 Q 140 160 170 150 L 170 250 Q 140 240 80 200 Z"
              className="fill-[#374151] stroke-[#3b82f6] stroke-[2]"
            />
            {/* Fan Blades */}
            <path
              d="M 170 75 L 210 85 L 195 200 L 170 200 Z"
              className={`${fanColor.fill} ${fanColor.stroke} stroke-[2]`}
            />
            <path
              d="M 170 325 L 210 315 L 195 200 L 170 200 Z"
              className={`${fanColor.fill} ${fanColor.stroke} stroke-[2]`}
            />
            <circle cx="190" cy="200" r="14" className="fill-[#111827] stroke-[#3b82f6] stroke-2" />
            <text x="145" y="60" className="fill-blue-300 text-[11px] font-mono font-bold">1. FAN</text>
          </g>

          {/* Low-Pressure Compressor (LPC / Booster) */}
          <g
            id="engine-lpc-module"
            className={`cursor-pointer transition-all ${activeModule === 'LPC' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('LPC');
              onSelectSensor('s2'); // T24 LPC Temp
            }}
          >
            <rect x="230" y="145" width="60" height="110" rx="4" className={`${lpcColor.fill} ${lpcColor.stroke} stroke-[2]`} />
            {/* Rotor Blades */}
            <line x1="245" y1="150" x2="245" y2="250" className="stroke-[#9ca3af] stroke-[3]" />
            <line x1="260" y1="150" x2="260" y2="250" className="stroke-[#9ca3af] stroke-[3]" />
            <line x1="275" y1="150" x2="275" y2="250" className="stroke-[#9ca3af] stroke-[3]" />
            <text x="240" y="138" className="fill-blue-300 text-[10px] font-mono font-bold">2. LPC</text>
          </g>

          {/* High-Pressure Compressor (HPC) */}
          <g
            id="engine-hpc-module"
            className={`cursor-pointer transition-all ${activeModule === 'HPC' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('HPC');
              onSelectSensor('s3'); // T30 HPC Temp
            }}
          >
            <polygon
              points="305,150 435,160 435,240 305,250"
              className={`${hpcColor.fill} ${hpcColor.stroke} stroke-[2.5]`}
            />
            {/* Multiple HPC Stages */}
            <line x1="320" y1="153" x2="320" y2="247" className="stroke-[#f59e0b] stroke-[2]" />
            <line x1="340" y1="155" x2="340" y2="245" className="stroke-[#f59e0b] stroke-[2]" />
            <line x1="360" y1="157" x2="360" y2="243" className="stroke-[#f59e0b] stroke-[2]" />
            <line x1="380" y1="158" x2="380" y2="242" className="stroke-[#f59e0b] stroke-[2]" />
            <line x1="400" y1="159" x2="400" y2="241" className="stroke-[#f59e0b] stroke-[2]" />
            <line x1="420" y1="160" x2="420" y2="240" className="stroke-[#f59e0b] stroke-[2]" />
            <text x="350" y="145" className="fill-amber-300 text-[11px] font-mono font-bold">3. HPC (Core)</text>
          </g>

          {/* Combustor Chamber (Burner) */}
          <g
            id="engine-combustor-module"
            className={`cursor-pointer transition-all ${activeModule === 'Combustor' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('Combustor');
              onSelectSensor('s16'); // farB fuel-air ratio
            }}
          >
            <rect x="450" y="162" width="75" height="28" rx="6" className={`${combColor.fill} ${combColor.stroke} stroke-[2]` } />
            <rect x="450" y="210" width="75" height="28" rx="6" className={`${combColor.fill} ${combColor.stroke} stroke-[2]` } />
            {/* Fuel Injection Nozzles */}
            <circle cx="460" cy="176" r="4" className="fill-[#ef4444] animate-ping" />
            <circle cx="460" cy="224" r="4" className="fill-[#ef4444] animate-ping" />
            <text x="445" y="152" className="fill-red-400 text-[10px] font-mono font-bold">4. COMBUSTOR</text>
          </g>

          {/* High-Pressure Turbine (HPT) */}
          <g
            id="engine-hpt-module"
            className={`cursor-pointer transition-all ${activeModule === 'HPT' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('HPT');
              onSelectSensor('s20'); // W31 HPT Bleed
            }}
          >
            <polygon
              points="540,165 585,160 585,240 540,235"
              className={`${hptColor.fill} ${hptColor.stroke} stroke-[2]`}
            />
            <line x1="555" y1="164" x2="555" y2="236" className="stroke-red-300 stroke-[3]" />
            <line x1="570" y1="162" x2="570" y2="238" className="stroke-red-300 stroke-[3]" />
            <text x="542" y="148" className="fill-orange-400 text-[10px] font-mono font-bold">5. HPT</text>
          </g>

          {/* Low-Pressure Turbine (LPT) */}
          <g
            id="engine-lpt-module"
            className={`cursor-pointer transition-all ${activeModule === 'LPT' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('LPT');
              onSelectSensor('s4'); // T50 EGT
            }}
          >
            <polygon
              points="600,160 710,150 710,250 600,240"
              className={`${lptColor.fill} ${lptColor.stroke} stroke-[2]`}
            />
            <line x1="625" y1="158" x2="625" y2="242" className="stroke-[#9ca3af] stroke-[2.5]" />
            <line x1="650" y1="155" x2="650" y2="245" className="stroke-[#9ca3af] stroke-[2.5]" />
            <line x1="675" y1="153" x2="675" y2="247" className="stroke-[#9ca3af] stroke-[2.5]" />
            <line x1="700" y1="151" x2="700" y2="249" className="stroke-[#9ca3af] stroke-[2.5]" />
            <text x="635" y="140" className="fill-red-300 text-[10px] font-mono font-bold">6. LPT / EGT</text>
          </g>

          {/* Exhaust Nozzle & Center Plug */}
          <g
            id="engine-exhaust-module"
            className={`cursor-pointer transition-all ${activeModule === 'Nozzle' ? 'opacity-100' : 'hover:opacity-90'}`}
            onClick={() => {
              setActiveModule('Nozzle');
              onSelectSensor('s10'); // epr engine pressure ratio
            }}
          >
            <path
              d="M 720 150 Q 820 165 890 185 L 890 215 Q 820 235 720 250 Z"
              className={`${nozzColor.fill} ${nozzColor.stroke} stroke-[2]`}
            />
            {/* Center Exhaust Cone Plug */}
            <path
              d="M 720 185 Q 800 195 860 200 Q 800 205 720 215 Z"
              className="fill-[#111827] stroke-[#4b5563] stroke-[1.5]"
            />
            <text x="760" y="135" className="fill-indigo-300 text-[10px] font-mono font-bold">7. EXHAUST</text>
          </g>

          {/* Dual Shafts Spools */}
          {/* N2 High Speed Spool Inner */}
          <rect x="300" y="195" width="285" height="10" fill="url(#shaftGrad)" rx="2" className="stroke-[#374151] stroke-1" />
          {/* N1 Low Speed Shaft Central Tie-rod */}
          <line x1="170" y1="200" x2="720" y2="200" className="stroke-[#3b82f6] stroke-[2.5] stroke-dasharray-[4_2]" />

          {/* Sensor Probe Hotspot Indicators */}
          {/* S3 HPC Outlet */}
          <circle cx="430" cy="160" r="5" className="fill-[#f59e0b] stroke-white stroke-1 animate-ping" />
          <circle cx="430" cy="160" r="4" className="fill-[#f59e0b]" />
          <text x="415" y="180" className="fill-amber-300 text-[9px] font-mono font-bold">T30/P30</text>

          {/* S4 EGT LPT Outlet */}
          <circle cx="705" cy="155" r="5" className="fill-[#ef4444] stroke-white stroke-1 animate-ping" />
          <circle cx="705" cy="155" r="4" className="fill-[#ef4444]" />
          <text x="690" y="175" className="fill-red-300 text-[9px] font-mono font-bold">T50(EGT)</text>
        </svg>

        {/* Hotspot Legend */}
        <div className="absolute bottom-2 right-3 text-[10px] font-mono text-[#9ca3af] flex items-center gap-3 bg-[#111827]/90 px-2.5 py-1 rounded-md border border-[#374151]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#3b82f6]" /> &gt;70% Nominal</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#f59e0b]" /> 30-70% Warning</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#ef4444]" /> &lt;30% Critical</span>
        </div>
      </div>

      {/* Subsystem Health Bar Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 mt-3 pt-3 border-t border-[#374151]">
        {[
          { name: '1. Fan Module', score: subsystems.fanModule, sensor: 's8', key: 'Fan' },
          { name: '2. LPC Stage', score: subsystems.lpcModule, sensor: 's2', key: 'LPC' },
          { name: '3. HPC Core', score: subsystems.hpcModule, sensor: 's3', key: 'HPC' },
          { name: '4. Combustor', score: subsystems.combustorModule, sensor: 's16', key: 'Combustor' },
          { name: '5. HPT Turbine', score: subsystems.hptModule, sensor: 's20', key: 'HPT' },
          { name: '6. LPT / EGT', score: subsystems.lptModule, sensor: 's4', key: 'LPT' },
          { name: '7. Jet Nozzle', score: subsystems.exhaustNozzle, sensor: 's10', key: 'Nozzle' },
        ].map((sub) => {
          const isSelected = activeModule === sub.key;
          const color = getModuleColor(sub.score);
          return (
            <button
              key={sub.name}
              id={`subsystem-btn-${sub.key}`}
              onClick={() => {
                setActiveModule(sub.key as any);
                onSelectSensor(sub.sensor);
              }}
              className={`p-2 rounded-lg border text-left transition-all ${
                isSelected
                  ? 'bg-[#111827] border-[#3b82f6] shadow-md ring-1 ring-[#3b82f6]'
                  : 'bg-[#111827]/70 border-[#374151] hover:border-[#4b5563]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-[#f3f4f6] font-semibold mb-1">
                <span className="truncate">{sub.name}</span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                  sub.score <= 30 ? 'text-[#ef4444]' : sub.score <= 70 ? 'text-[#f59e0b]' : 'text-[#3b82f6]'
                }`}>
                  {sub.score}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#374151] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    sub.score <= 30 ? 'bg-[#ef4444]' : sub.score <= 70 ? 'bg-[#f59e0b]' : 'bg-[#3b82f6]'
                  }`}
                  style={{ width: `${sub.score}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
