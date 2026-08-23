import React from 'react';
import { TurbofanEngine, CycleTelemetry } from '../types';
import { 
  Clock, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Gauge, 
  Sparkles, 
  Wrench, 
  TrendingDown, 
  DollarSign, 
  Activity,
  Zap,
  ArrowRight,
  Flame
} from 'lucide-react';

interface HeroRULOutputProps {
  engine: TurbofanEngine;
  currentTelemetry: CycleTelemetry;
  onOpenAIDiagnosis: () => void;
  onOpenWorkOrder: () => void;
  onStepCycle: (delta: number) => void;
  modelAlert?: boolean;
  modelAlertThreshold?: number;
  isModelConnected?: boolean;
  onManualPredict?: () => void;
  isPredicting?: boolean;
}

export const HeroRULOutput: React.FC<HeroRULOutputProps> = ({
  engine,
  currentTelemetry,
  onOpenAIDiagnosis,
  onOpenWorkOrder,
  onStepCycle,
  modelAlert,
  modelAlertThreshold = 30,
  isModelConnected,
  onManualPredict,
  isPredicting,
}) => {
  const rul = currentTelemetry.rulEstimate;
  const health = currentTelemetry.healthIndex;
  const currentCycle = currentTelemetry.cycle;
  const maxCycle = engine.maxHistoricalCycle;
  const egtMargin = currentTelemetry.egtMarginC;
  const failProb = (currentTelemetry.failureProbability * 100).toFixed(1);
  const flightHours = Math.round(rul * 1.8);

  // Status configuration - evaluated against model alert threshold
  const isCritical = rul <= 15 || health <= 20 || (modelAlert === true && rul <= 15);
  const isWarning = (modelAlert === true) || rul <= (modelAlertThreshold || 50) || health <= 60;

  let statusConfig = {
    badge: 'badge-elegant badge-success',
    textColor: 'text-[#10b981]',
    bgGlow: 'shadow-[0_0_25px_rgba(16,185,129,0.15)]',
    title: 'AIRWORTHY / PRODUCTION SAFE',
    desc: 'Normal operational parameters. Turbofan degradation within standard flight envelope.',
    actionGuidance: 'No immediate maintenance required. Regular line inspection scheduled.',
    costSavings: '$182,500 Saved vs. Unscheduled Failure',
    riskLevel: 'LOW (Standard Flight Operations)',
    icon: ShieldCheck,
  };

  if (isCritical) {
    statusConfig = {
      badge: 'badge-elegant badge-danger',
      textColor: 'text-[#ef4444]',
      bgGlow: 'shadow-[0_0_30px_rgba(239,68,68,0.25)]',
      title: 'AOG CRITICAL / STOP PRODUCTION RISK',
      desc: 'Immediate operational hazard! Remaining Useful Life below minimum airworthiness reserve threshold.',
      actionGuidance: 'Mandatory grounding. Execute engine module replacement to prevent catastrophic failure.',
      costSavings: 'Overhaul Required Immediately (Avoided Wing Damage)',
      riskLevel: 'CRITICAL (AOG Grounding Enforced)',
      icon: ShieldAlert,
    };
  } else if (isWarning) {
    statusConfig = {
      badge: 'badge-elegant badge-warning',
      textColor: 'text-[#f59e0b]',
      bgGlow: 'shadow-[0_0_25px_rgba(245,158,11,0.15)]',
      title: 'MAINTENANCE ADVISORY / SERVICE DUE',
      desc: `ML Model alert triggered! Remaining Useful Life at ${rul} cycles is at/below the alert threshold (${modelAlertThreshold} cycles).`,
      actionGuidance: 'Schedule borescope inspection and compressor wash to avert unscheduled downtime.',
      costSavings: '$156,000 Saved via Preventative Action',
      riskLevel: 'MODERATE (Service Window Open)',
      icon: AlertTriangle,
    };
  }

  const StatusIcon = statusConfig.icon;
  const lifeConsumedPercent = Math.min(100, Math.round((currentCycle / maxCycle) * 100));

  return (
    <section 
      id="hero-rul-output" 
      className={`bg-gradient-to-b from-[#1f2937] to-[#111827] rounded-2xl border border-[#374151] p-4 sm:p-6 shadow-2xl relative overflow-hidden transition-all ${statusConfig.bgGlow}`}
    >
      {/* Top Banner Tagline & Subtitle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#374151]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#3b82f6]/10 border border-[#3b82f6]/30 text-[#3b82f6]">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#3b82f6]">
                PRIMARY SYSTEM PROGNOSTIC OUTPUT
              </span>
              <span className="badge-elegant badge-accent text-[10px] font-mono">
                NASA C-MAPSS {engine.dataset}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0b0f19] text-[#10b981] border border-[#374151]">
                API: POST /predict
              </span>
            </div>
            <h2 className="text-base sm:text-xl font-black text-[#f3f4f6] tracking-tight flex items-center gap-2 mt-0.5">
              Turbofan Remaining Useful Life (RUL) Prognosis
            </h2>
          </div>
        </div>

        {/* Motto Callout Banner */}
        <div className="bg-[#0b0f19] border border-[#374151] rounded-xl px-3.5 py-1.5 flex items-center gap-2 max-w-full sm:max-w-md">
          <Zap className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
          <p className="text-xs font-semibold text-[#f3f4f6] italic tracking-tight">
            “Stop unexpected failures before they stop production”
          </p>
        </div>
      </div>

      {/* Main RUL Display Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        
        {/* Giant RUL Hero Card (Col 5) */}
        <div className="lg:col-span-5 bg-[#0b0f19] rounded-xl border border-[#374151] p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-[#9ca3af] tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#3b82f6]" />
              Model-Predicted RUL
            </span>
            <div className="flex items-center gap-1.5">
              {modelAlert && (
                <span className="badge-elegant badge-danger text-[10px] font-mono animate-pulse">
                  Alert Active
                </span>
              )}
              <span className={`badge-elegant ${statusConfig.badge} text-[10px] font-mono`}>
                Unit #{engine.unitNumber}
              </span>
            </div>
          </div>

          <div className="my-4">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span
                id="hero-rul-number"
                className={`text-6xl sm:text-7xl font-black font-mono tracking-tighter leading-none transition-colors ${
                  rul <= 15 ? 'text-[#ef4444]' : rul <= modelAlertThreshold ? 'text-[#f59e0b]' : 'text-[#3b82f6]'
                }`}
              >
                {rul}
              </span>
              <div>
                <span className="text-lg font-bold text-[#f3f4f6] uppercase font-mono block">
                  Flight Cycles
                </span>
                <span className="text-xs font-semibold text-[#9ca3af] font-mono">
                  ≈ {flightHours} Safe Flight Hours
                </span>
              </div>
            </div>

            <p className="text-xs text-[#9ca3af] mt-3 leading-relaxed">
              Real-time inference output from ML backend with 17 operational & sensor features. Alert threshold set at <strong className="text-[#f59e0b] font-mono">{modelAlertThreshold} cycles</strong>.
            </p>
          </div>

          {/* Quick Simulation Stepper */}
          <div className="pt-3 border-t border-[#374151] flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[#9ca3af]">Scrub Forecast:</span>
            <div className="flex items-center gap-1.5">
              <button
                id="btn-step-rul-minus"
                onClick={() => onStepCycle(-5)}
                disabled={currentCycle <= 1}
                className="px-2.5 py-1 rounded bg-[#1f2937] hover:bg-[#374151] text-[11px] font-mono font-semibold text-[#f3f4f6] disabled:opacity-40 transition-colors cursor-pointer"
              >
                -5 cyc
              </button>
              <button
                id="btn-step-rul-plus"
                onClick={() => onStepCycle(5)}
                disabled={currentCycle >= maxCycle}
                className="px-2.5 py-1 rounded bg-[#1f2937] hover:bg-[#374151] text-[11px] font-mono font-semibold text-[#f3f4f6] disabled:opacity-40 transition-colors cursor-pointer"
              >
                +5 cyc
              </button>
              <button
                id="btn-step-rul-critical"
                onClick={() => onStepCycle(maxCycle - currentCycle - 10)}
                className="px-2.5 py-1 rounded bg-[#ef4444]/20 hover:bg-[#ef4444]/30 border border-[#ef4444]/40 text-[11px] font-mono font-semibold text-[#ef4444] transition-colors cursor-pointer"
              >
                Simulate Near-Failure
              </button>
            </div>
          </div>
        </div>

        {/* Prognostic Breakdown & Production Runway (Col 7) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          
          {/* Dispatch Status Bar */}
          <div className={`p-4 rounded-xl border flex items-start gap-3.5 bg-[#0b0f19] ${
            isCritical ? 'border-[#ef4444]/40' : isWarning ? 'border-[#f59e0b]/40' : 'border-[#10b981]/40'
          }`}>
            <div className={`p-2 rounded-xl mt-0.5 ${
              isCritical ? 'bg-[#ef4444]/20 text-[#ef4444]' : isWarning ? 'bg-[#f59e0b]/20 text-[#f59e0b]' : 'bg-[#10b981]/20 text-[#10b981]'
            }`}>
              <StatusIcon className="w-5 h-5" />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                <h4 className={`text-sm font-bold font-mono uppercase tracking-wide ${statusConfig.textColor}`}>
                  {statusConfig.title}
                </h4>
                <span className="text-[11px] font-mono font-bold text-[#9ca3af]">
                  Alert Flag: <strong className={modelAlert ? 'text-[#ef4444]' : 'text-[#10b981]'}>{modelAlert ? 'ACTIVE (TRUE)' : 'NORMAL (FALSE)'}</strong>
                </span>
              </div>
              <p className="text-xs text-[#f3f4f6]/90 leading-relaxed mb-2">
                {statusConfig.desc}
              </p>
              <p className="text-[11px] text-[#9ca3af] font-mono">
                Guidance: <span className="text-[#f3f4f6]">{statusConfig.actionGuidance}</span>
              </p>
            </div>
          </div>

          {/* Operational Runway Timeline */}
          <div className="p-4 rounded-xl bg-[#0b0f19] border border-[#374151] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#9ca3af] uppercase font-bold text-[10px]">
                Production Life Consumption Runway
              </span>
              <span className="text-[#f3f4f6] font-bold">
                Cycle {currentCycle} of {maxCycle} ({lifeConsumedPercent}% Consumed)
              </span>
            </div>

            {/* Segmented Timeline Bar */}
            <div className="relative w-full h-3 rounded-full bg-[#1f2937] overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  lifeConsumedPercent > 90 ? 'bg-[#ef4444]' : lifeConsumedPercent > 70 ? 'bg-[#f59e0b]' : 'bg-[#3b82f6]'
                }`}
                style={{ width: `${lifeConsumedPercent}%` }}
              />
            </div>

            <div className="flex justify-between text-[10px] font-mono text-[#9ca3af] pt-1">
              <span>0 (New Commission)</span>
              <span className="text-[#f59e0b]">Service Threshold (RUL ≤ {modelAlertThreshold})</span>
              <span className="text-[#ef4444]">Mandatory AOG (RUL ≤ 15)</span>
            </div>
          </div>

          {/* Key Prognostic Sub-Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Health Index */}
            <div className="p-3 rounded-xl bg-[#0b0f19] border border-[#374151]">
              <div className="flex items-center justify-between text-[10px] text-[#9ca3af] font-semibold uppercase mb-1">
                <span>Health Index</span>
                <Gauge className="w-3 h-3 text-[#3b82f6]" />
              </div>
              <div className="text-xl font-black font-mono text-[#f3f4f6]">
                {health}%
              </div>
              <div className="text-[10px] text-[#9ca3af] mt-0.5">
                {health > 60 ? 'Optimal Performance' : health > 20 ? 'Degraded Core' : 'Severe Distress'}
              </div>
            </div>

            {/* EGT Margin */}
            <div className="p-3 rounded-xl bg-[#0b0f19] border border-[#374151]">
              <div className="flex items-center justify-between text-[10px] text-[#9ca3af] font-semibold uppercase mb-1">
                <span>EGT Margin</span>
                <Flame className="w-3 h-3 text-[#ef4444]" />
              </div>
              <div className={`text-xl font-black font-mono ${
                egtMargin <= 10 ? 'text-[#ef4444]' : egtMargin <= 25 ? 'text-[#f59e0b]' : 'text-[#10b981]'
              }`}>
                {egtMargin}°C
              </div>
              <div className="text-[10px] text-[#9ca3af] mt-0.5">
                Limit: 0°C (FAR 33.83)
              </div>
            </div>

            {/* Cost Protection */}
            <div className="p-3 rounded-xl bg-[#0b0f19] border border-[#374151]">
              <div className="flex items-center justify-between text-[10px] text-[#9ca3af] font-semibold uppercase mb-1">
                <span>Production Shield</span>
                <DollarSign className="w-3 h-3 text-[#10b981]" />
              </div>
              <div className="text-xl font-black font-mono text-[#10b981]">
                {statusConfig.costSavings.includes('Saved') ? '+$156k' : 'Active'}
              </div>
              <div className="text-[10px] text-[#9ca3af] mt-0.5 truncate" title={statusConfig.costSavings}>
                Downtime Avoided
              </div>
            </div>
          </div>

          {/* Quick Action Bar */}
          <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                id="hero-btn-ai-diagnose"
                onClick={onOpenAIDiagnosis}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3b82f6] hover:bg-blue-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Engineering Diagnosis</span>
              </button>

              <button
                id="hero-btn-issue-work-order"
                onClick={onOpenWorkOrder}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-[#f3f4f6] font-bold text-xs transition-all cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#f59e0b]" />
                <span>Issue Preventative Work Order</span>
              </button>
            </div>

            <span className="text-[11px] font-mono text-[#9ca3af]">
              Aircraft: <strong className="text-[#f3f4f6]">{engine.aircraftTail}</strong> (SN: {engine.serialNumber})
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};
