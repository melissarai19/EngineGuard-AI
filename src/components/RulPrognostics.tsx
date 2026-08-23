import React from 'react';
import { TurbofanEngine, CycleTelemetry } from '../types';
import { Gauge, Clock, ShieldAlert, AlertTriangle, CheckCircle2, TrendingDown, Thermometer, ShieldCheck } from 'lucide-react';

interface RulPrognosticsProps {
  engine: TurbofanEngine;
  currentTelemetry: CycleTelemetry;
  modelAlert?: boolean;
  modelAlertThreshold?: number;
}

export const RulPrognostics: React.FC<RulPrognosticsProps> = ({
  engine,
  currentTelemetry,
  modelAlert,
  modelAlertThreshold = 30,
}) => {
  const rul = currentTelemetry.rulEstimate;
  const health = currentTelemetry.healthIndex;
  const egtMargin = currentTelemetry.egtMarginC;
  const failProb = (currentTelemetry.failureProbability * 100).toFixed(1);

  // Status computation
  let statusBadge = {
    label: 'AIRWORTHY / DISPATCH AUTHORIZED',
    color: 'badge-elegant badge-success w-full justify-start py-2.5 px-3 rounded-xl',
    icon: ShieldCheck,
    dispatchNotice: 'Engine parameters within FAA FAR 33.83 vibration and EGT limits. Authorized for standard scheduled flight operations.'
  };

  if (rul <= 15 || health <= 20 || (modelAlert === true && rul <= 15)) {
    statusBadge = {
      label: 'AOG EMERGENCY / GROUND IMMEDIATELY',
      color: 'badge-elegant badge-danger w-full justify-start py-2.5 px-3 rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.2)]',
      icon: ShieldAlert,
      dispatchNotice: 'CRITICAL HAZARD: RUL < 15 cycles or EGT Margin depleted. Immediate mandatory engine swap required before further dispatch.'
    };
  } else if (modelAlert === true || rul <= modelAlertThreshold || health <= 60) {
    statusBadge = {
      label: 'RESTRICTED DISPATCH / OVERHAUL REQUIRED',
      color: 'badge-elegant badge-warning w-full justify-start py-2.5 px-3 rounded-xl',
      icon: AlertTriangle,
      dispatchNotice: `MAINTENANCE ADVISORY: ML model alert triggered (RUL ≤ ${modelAlertThreshold} cycles). Restrict ETOPs routing and inspect HPC/HPT.`
    };
  }

  const StatusIcon = statusBadge.icon;

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#3b82f6]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f4f6] uppercase tracking-wider">
              RUL & Degradation Prognostics
            </h3>
            <p className="text-xs text-[#9ca3af]">
              NASA C-MAPSS Remaining Useful Life & Reliability Modeling
            </p>
          </div>
        </div>

        <span className="badge-elegant badge-accent font-mono text-[10px]">
          Weibull β=3.2
        </span>
      </div>

      {/* Motto Sub-banner */}
      <div className="p-2 rounded-lg bg-[#111827] border border-[#374151] mb-3 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#f3f4f6] italic">
          “Stop unexpected failures before they stop production”
        </span>
        <span className="text-[10px] font-mono text-[#3b82f6] uppercase font-bold">
          Aero-PHM
        </span>
      </div>

      {/* Main RUL Gauge Block */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        {/* RUL Big Metric */}
        <div className="p-3.5 rounded-xl bg-[#111827] border border-[#374151] relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wider">
              Remaining Useful Life (RUL)
            </span>
            <Clock className="w-3.5 h-3.5 text-[#3b82f6]" />
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span
              id="rul-counter-value"
              className={`text-4xl font-black font-mono tracking-tight ${
                rul <= 15 ? 'text-[#ef4444]' : rul <= 50 ? 'text-[#f59e0b]' : 'text-[#3b82f6]'
              }`}
            >
              {rul}
            </span>
            <span className="text-sm font-bold text-[#9ca3af] uppercase font-mono">Flight Cycles</span>
          </div>

          <div className="text-[11px] text-[#9ca3af] flex items-center justify-between pt-1 border-t border-[#374151]">
            <span>Est. Flight Hours:</span>
            <strong className="text-[#f3f4f6] font-mono">{Math.round(rul * 1.8)} hrs</strong>
          </div>
        </div>

        {/* Health Index (HI) Metric */}
        <div className="p-3.5 rounded-xl bg-[#111827] border border-[#374151] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wider">
              Overall Health Index (HI)
            </span>
            <Gauge className="w-3.5 h-3.5 text-indigo-400" />
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span
              id="health-index-value"
              className={`text-4xl font-black font-mono tracking-tight ${
                health <= 20 ? 'text-[#ef4444]' : health <= 60 ? 'text-[#f59e0b]' : 'text-[#10b981]'
              }`}
            >
              {health}%
            </span>
            <span className="text-xs font-bold text-[#9ca3af] font-mono">Normalized</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 rounded-full bg-[#374151] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                health <= 20 ? 'bg-[#ef4444]' : health <= 60 ? 'bg-[#f59e0b]' : 'bg-[#10b981]'
              }`}
              style={{ width: `${health}%` }}
            />
          </div>
        </div>
      </div>

      {/* Secondary Prognostics: EGT Margin Erosion & Failure Probability */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {/* EGT Margin */}
        <div className="p-2.5 rounded-lg bg-[#111827] border border-[#374151]">
          <div className="flex items-center justify-between text-[10px] text-[#9ca3af] font-semibold mb-1">
            <span className="flex items-center gap-1">
              <Thermometer className="w-3 h-3 text-[#ef4444]" />
              EGT Margin Remaining
            </span>
            <span className="text-[#f3f4f6] font-mono font-bold">{egtMargin}°C</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#374151] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                egtMargin <= 10 ? 'bg-[#ef4444]' : egtMargin <= 25 ? 'bg-[#f59e0b]' : 'bg-[#10b981]'
              }`}
              style={{ width: `${Math.min(100, (egtMargin / 65) * 100)}%` }}
            />
          </div>
          <span className="text-[9px] text-[#9ca3af] mt-1 block">Baseline: 65°C | Limit: 0°C</span>
        </div>

        {/* Failure Probability */}
        <div className="p-2.5 rounded-lg bg-[#111827] border border-[#374151]">
          <div className="flex items-center justify-between text-[10px] text-[#9ca3af] font-semibold mb-1">
            <span className="flex items-center gap-1">
              <TrendingDown className="w-3 h-3 text-[#f59e0b]" />
              Cumulative Hazard Risk
            </span>
            <span className="text-[#f3f4f6] font-mono font-bold">{failProb}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#374151] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                +failProb >= 80 ? 'bg-[#ef4444]' : +failProb >= 40 ? 'bg-[#f59e0b]' : 'bg-[#3b82f6]'
              }`}
              style={{ width: `${Math.min(100, +failProb)}%` }}
            />
          </div>
          <span className="text-[9px] text-[#9ca3af] mt-1 block">Weibull Hazard Function</span>
        </div>
      </div>

      {/* Dispatch Authorization Banner */}
      <div className={`p-3 rounded-xl border flex flex-col gap-1.5 ${statusBadge.color}`}>
        <div className="flex items-center gap-2">
          <StatusIcon className="w-4 h-4 flex-shrink-0" />
          <span className="text-xs font-bold font-mono tracking-wide">
            {statusBadge.label}
          </span>
        </div>
        <p className="text-[11px] text-[#f3f4f6]/90 font-medium leading-relaxed">
          {statusBadge.dispatchNotice}
        </p>
      </div>
    </div>
  );
};
