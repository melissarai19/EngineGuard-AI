import React, { useEffect, useRef } from 'react';
import { TurbofanEngine } from '../types';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  SkipBack, 
  Zap, 
  Sliders, 
  FastForward,
  Flame,
  AlertCircle
} from 'lucide-react';

interface CycleSimulationControllerProps {
  engine: TurbofanEngine;
  currentCycle: number;
  onSetCycle: (cycle: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  playbackSpeed: number;
  onSetPlaybackSpeed: (speed: number) => void;
  onInjectAnomaly: (type: string) => void;
}

export const CycleSimulationController: React.FC<CycleSimulationControllerProps> = ({
  engine,
  currentCycle,
  onSetCycle,
  isPlaying,
  onTogglePlay,
  playbackSpeed,
  onSetPlaybackSpeed,
  onInjectAnomaly,
}) => {
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(80, Math.round(500 / playbackSpeed));
      timerRef.current = setInterval(() => {
        onSetCycle(Math.min(engine.maxHistoricalCycle, currentCycle + 1));
        if (currentCycle >= engine.maxHistoricalCycle) {
          onTogglePlay();
        }
      }, intervalMs);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentCycle, playbackSpeed, engine.maxHistoricalCycle, onSetCycle, onTogglePlay]);

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#3b82f6]">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f4f6] uppercase tracking-wider">
              Flight Cycle Simulation & Telemetry Playback
            </h3>
            <p className="text-xs text-[#9ca3af]">
              Scrub or play through C-MAPSS engine run-to-failure degradation trajectory
            </p>
          </div>
        </div>

        {/* Current Cycle Readout */}
        <div className="flex items-center gap-2 bg-[#111827] px-3 py-1.5 rounded-lg border border-[#374151]">
          <span className="text-xs text-[#9ca3af] font-semibold uppercase font-mono">Cycle:</span>
          <span id="current-sim-cycle-badge" className="text-sm font-bold text-[#3b82f6] font-mono">
            {currentCycle} <span className="text-[#9ca3af] font-normal">/ {engine.maxHistoricalCycle}</span>
          </span>
        </div>
      </div>

      {/* Interactive Timeline Slider */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs font-mono text-[#9ca3af]">
          <span className="flex items-center gap-1 text-[#10b981]">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            Cycle 1 (New Engine / 100% HI)
          </span>
          <span className="text-[#9ca3af]">
            Flight Envelope: {engine.operatingConditions}
          </span>
          <span className="flex items-center gap-1 text-[#ef4444]">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
            Cycle {engine.maxHistoricalCycle} (Failure Limit)
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            id="flight-cycle-slider"
            type="range"
            min={1}
            max={engine.maxHistoricalCycle}
            value={currentCycle}
            onChange={(e) => onSetCycle(Number(e.target.value))}
            className="w-full h-2.5 bg-[#111827] rounded-lg appearance-none cursor-pointer accent-[#3b82f6] focus:outline-none"
          />
        </div>

        {/* Timeline markers */}
        <div className="flex justify-between text-[10px] font-mono text-[#9ca3af] px-1">
          <span>0% Life</span>
          <span>25% Life</span>
          <span>50% Life (Mid-term)</span>
          <span>75% (Wear Accelerated)</span>
          <span>100% (EOL)</span>
        </div>
      </div>

      {/* Control Buttons & Playback Speed Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#374151]">
        
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          {/* Step Back */}
          <button
            id="btn-step-backward"
            onClick={() => onSetCycle(Math.max(1, currentCycle - 5))}
            className="p-2 rounded-lg bg-[#111827] hover:bg-[#374151] border border-[#374151] text-[#f3f4f6] transition-colors"
            title="Step Back 5 Cycles"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          <button
            id="btn-toggle-play"
            onClick={onTogglePlay}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs transition-all shadow-md ${
              isPlaying
                ? 'bg-[#f59e0b] hover:bg-amber-600 text-white'
                : 'bg-[#3b82f6] hover:bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Sim</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Playback</span>
              </>
            )}
          </button>

          {/* Step Forward */}
          <button
            id="btn-step-forward"
            onClick={() => onSetCycle(Math.min(engine.maxHistoricalCycle, currentCycle + 5))}
            className="p-2 rounded-lg bg-[#111827] hover:bg-[#374151] border border-[#374151] text-[#f3f4f6] transition-colors"
            title="Step Forward 5 Cycles"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Reset to Start */}
          <button
            id="btn-reset-cycle"
            onClick={() => onSetCycle(1)}
            className="p-2 rounded-lg bg-[#111827] hover:bg-[#374151] border border-[#374151] text-[#9ca3af] hover:text-[#f3f4f6] transition-colors"
            title="Reset to Cycle 1 (Fresh Overhaul)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5 bg-[#111827] px-2.5 py-1 rounded-lg border border-[#374151]">
          <span className="text-[10px] text-[#9ca3af] uppercase font-semibold font-mono">Speed:</span>
          {[1, 2, 5, 10].map((spd) => (
            <button
              key={spd}
              id={`speed-btn-${spd}x`}
              onClick={() => onSetPlaybackSpeed(spd)}
              className={`px-2 py-0.5 rounded text-xs font-mono font-bold transition-colors ${
                playbackSpeed === spd
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#9ca3af] hover:text-[#f3f4f6]'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>

        {/* Fault Stress Injection Testing */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#9ca3af] uppercase font-semibold font-mono hidden md:inline">Stress Test:</span>
          
          <button
            id="btn-inject-hpc-wear"
            onClick={() => onInjectAnomaly('HPC_SURGE')}
            className="badge-elegant badge-danger hover:bg-red-500/20 cursor-pointer text-xs font-semibold py-1.5 px-2.5"
            title="Simulate rapid HPC Stator Tip Erosion"
          >
            <Zap className="w-3 h-3 text-[#ef4444]" />
            <span>Compressor Surge</span>
          </button>

          <button
            id="btn-inject-egt-spike"
            onClick={() => onInjectAnomaly('EGT_SPIKE')}
            className="badge-elegant badge-warning hover:bg-amber-500/20 cursor-pointer text-xs font-semibold py-1.5 px-2.5"
            title="Simulate Combustor Hot-spot Thermal Distress"
          >
            <Flame className="w-3 h-3 text-[#f59e0b]" />
            <span>Thermal Hot-Spot</span>
          </button>
        </div>

      </div>
    </div>
  );
};
