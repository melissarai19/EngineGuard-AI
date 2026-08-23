import React from 'react';
import { TurbofanEngine } from '../types';
import { Plane, AlertTriangle, CheckCircle2, AlertOctagon, Gauge, Clock, ShieldAlert } from 'lucide-react';

interface FleetOverviewProps {
  engines: TurbofanEngine[];
  selectedEngineId: string;
  onSelectEngine: (engineId: string) => void;
}

export const FleetOverview: React.FC<FleetOverviewProps> = ({
  engines,
  selectedEngineId,
  onSelectEngine,
}) => {
  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-[#374151]">
        <div>
          <h2 className="text-sm font-bold text-[#f3f4f6] uppercase tracking-wider flex items-center gap-2">
            <Plane className="w-4 h-4 text-[#3b82f6]" />
            Turbofan Fleet Health Matrix
          </h2>
          <p className="text-xs text-[#9ca3af]">
            Select an active turbofan propulsion unit to inspect real-time sensor degradation and RUL prognosis.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-[#10b981] font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            Nominal ({engines.filter(e => e.telemetryHistory[e.currentCycle - 1]?.healthIndex > 60).length})
          </span>
          <span className="flex items-center gap-1.5 text-[#f59e0b] font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b]" />
            Warning ({engines.filter(e => {
              const h = e.telemetryHistory[e.currentCycle - 1]?.healthIndex;
              return h <= 60 && h > 20;
            }).length})
          </span>
          <span className="flex items-center gap-1.5 text-[#ef4444] font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
            Critical ({engines.filter(e => e.telemetryHistory[e.currentCycle - 1]?.healthIndex <= 20).length})
          </span>
        </div>
      </div>

      {/* Grid of Turbofan Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {engines.map((engine) => {
          const currentTelemetry = engine.telemetryHistory[engine.currentCycle - 1] || engine.telemetryHistory[0];
          const health = currentTelemetry.healthIndex;
          const rul = currentTelemetry.rulEstimate;
          const isSelected = engine.id === selectedEngineId;

          let statusTheme = {
            border: 'border-[#374151]',
            badgeClass: 'badge-elegant badge-success',
            barColor: 'bg-[#10b981]',
            label: 'Operational',
            icon: CheckCircle2,
          };

          if (health <= 20 || rul <= 15) {
            statusTheme = {
              border: 'border-red-500/40',
              badgeClass: 'badge-elegant badge-danger',
              barColor: 'bg-[#ef4444]',
              label: 'Critical AOG',
              icon: AlertOctagon,
            };
          } else if (health <= 60 || rul <= 50) {
            statusTheme = {
              border: 'border-amber-500/40',
              badgeClass: 'badge-elegant badge-warning',
              barColor: 'bg-[#f59e0b]',
              label: 'Warning Due',
              icon: AlertTriangle,
            };
          }

          const StatusIcon = statusTheme.icon;

          return (
            <div
              key={engine.id}
              id={`engine-card-${engine.unitNumber}`}
              onClick={() => onSelectEngine(engine.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'ring-2 ring-[#3b82f6] border-[#3b82f6] bg-[#111827] shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                  : `hover:border-[#4b5563] bg-[#111827]/80 ${statusTheme.border}`
              }`}
            >
              {/* Top Row: Unit and Status */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-md bg-[#1f2937] flex items-center justify-center font-mono font-bold text-xs text-[#3b82f6] border border-[#374151]">
                    #{engine.unitNumber}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#f3f4f6] leading-none">
                      Engine #{String(engine.unitNumber).padStart(3, '0')}
                    </h3>
                    <span className="text-[10px] text-[#9ca3af] font-mono">
                      {engine.aircraftTail.split(' ')[0]}
                    </span>
                  </div>
                </div>

                <span className={statusTheme.badgeClass}>
                  <StatusIcon className="w-2.5 h-2.5" />
                  {statusTheme.label}
                </span>
              </div>

              {/* Engine Model & Fault Substring */}
              <p className="text-[11px] text-[#9ca3af] font-medium truncate mb-2.5" title={engine.faultModes}>
                {engine.faultModes}
              </p>

              {/* RUL & Health Meter */}
              <div className="grid grid-cols-2 gap-2 mb-2.5 bg-[#0b0f19] p-2 rounded-lg border border-[#374151]">
                <div>
                  <span className="text-[9px] uppercase font-semibold text-[#9ca3af] block tracking-wider">
                    RUL Est.
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-base font-black font-mono leading-none ${
                      rul <= 15 ? 'text-[#ef4444]' : rul <= 50 ? 'text-[#f59e0b]' : 'text-[#10b981]'
                    }`}>
                      {rul}
                    </span>
                    <span className="text-[10px] text-[#9ca3af] font-medium">cyc</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] uppercase font-semibold text-[#9ca3af] block tracking-wider">
                    Health Index
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-base font-black font-mono text-[#f3f4f6] leading-none">
                      {health}%
                    </span>
                    <span className="text-[10px] text-[#9ca3af] font-medium">HI</span>
                  </div>
                </div>
              </div>

              {/* Cycle Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-[#9ca3af]">
                  <span>Cycle: {engine.currentCycle}/{engine.maxHistoricalCycle}</span>
                  <span>{Math.round((engine.currentCycle / engine.maxHistoricalCycle) * 100)}% Life</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#374151] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${statusTheme.barColor}`}
                    style={{ width: `${Math.min(100, (engine.currentCycle / engine.maxHistoricalCycle) * 100)}%` }}
                  />
                </div>
              </div>

              {isSelected && (
                <div className="absolute top-1 right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3b82f6] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3b82f6]"></span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
