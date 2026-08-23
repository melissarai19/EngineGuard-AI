import React from 'react';
import { AnomalyLog } from '../types';
import { AlertOctagon, AlertTriangle, Info, Bell, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AnomalyLogsProps {
  anomalies: AnomalyLog[];
  currentCycle: number;
  onSelectSensorByCode: (code: string) => void;
}

export const AnomalyLogs: React.FC<AnomalyLogsProps> = ({
  anomalies,
  currentCycle,
  onSelectSensorByCode,
}) => {
  const activeAnomalies = anomalies.filter((a) => a.cycle <= currentCycle);

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#ef4444]">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f4f6] uppercase tracking-wider">
              Telemetry Anomaly & Exceedance Log
            </h3>
            <p className="text-xs text-[#9ca3af]">
              Automated FADEC fault triggers and threshold crossings
            </p>
          </div>
        </div>

        <span className="badge-elegant badge-accent font-mono text-[10px]">
          {activeAnomalies.length} Active Events
        </span>
      </div>

      {/* Events List */}
      <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
        {activeAnomalies.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#111827] border border-[#374151] text-center flex flex-col items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-[#10b981] mb-2 opacity-80" />
            <h4 className="text-xs font-bold text-[#f3f4f6] uppercase">All Systems Nominal</h4>
            <p className="text-[11px] text-[#9ca3af] mt-0.5">
              No parameter exceedances recorded for cycle 1 through {currentCycle}.
            </p>
          </div>
        ) : (
          activeAnomalies.map((anom) => {
            const isCritical = anom.severity === 'Critical';
            const isWarning = anom.severity === 'Warning';

            return (
              <div
                key={anom.id}
                id={`anomaly-item-${anom.id}`}
                onClick={() => onSelectSensorByCode(anom.sensorCode)}
                className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-[1.01] ${
                  isCritical
                    ? 'bg-red-950/20 border-[#ef4444]/40 hover:border-[#ef4444]'
                    : isWarning
                    ? 'bg-amber-950/20 border-[#f59e0b]/40 hover:border-[#f59e0b]'
                    : 'bg-[#111827] border-[#374151] hover:border-[#3b82f6]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {isCritical ? (
                      <AlertOctagon className="w-3.5 h-3.5 text-[#ef4444] flex-shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#f59e0b] flex-shrink-0" />
                    )}
                    <span className="text-xs font-bold text-[#f3f4f6]">
                      {anom.sensorName} ({anom.sensorCode})
                    </span>
                  </div>

                  <span
                    className={`badge-elegant text-[9px] font-mono font-bold ${
                      isCritical
                        ? 'badge-danger'
                        : 'badge-warning'
                    }`}
                  >
                    {anom.severity.toUpperCase()}
                  </span>
                </div>

                <p className="text-[11px] text-[#f3f4f6]/90 font-medium leading-normal mb-1.5">
                  {anom.message}
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#9ca3af] pt-1 border-t border-[#374151]">
                  <span>Occurred: {anom.timestamp}</span>
                  <span className="text-[#3b82f6] hover:underline">Inspect Sensor &rarr;</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-2 pt-2 border-t border-[#374151] text-[10px] font-mono text-[#9ca3af] flex justify-between">
        <span>FADEC Event Logging: Active</span>
        <span>Auto-synced with Flight Data Recorder (FDR)</span>
      </div>
    </div>
  );
};
