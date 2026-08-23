import React, { useState } from 'react';
import { TurbofanEngine, CycleTelemetry } from '../types';
import { CMAPSS_SENSORS } from '../data/cmapssSensors';
import { Table, Search, Filter, ArrowUpRight, ArrowDownRight, Minus, AlertCircle } from 'lucide-react';

interface TelemetryTableProps {
  currentTelemetry: CycleTelemetry;
  selectedSensorId: string;
  onSelectSensor: (sensorId: string) => void;
}

export const TelemetryTable: React.FC<TelemetryTableProps> = ({
  currentTelemetry,
  selectedSensorId,
  onSelectSensor,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [subsystemFilter, setSubsystemFilter] = useState<string>('All');

  const filteredSensors = CMAPSS_SENSORS.filter((sensor) => {
    const matchesSearch =
      sensor.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sensor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sensor.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubsystem = subsystemFilter === 'All' || sensor.subsystem === subsystemFilter;
    return matchesSearch && matchesSubsystem;
  });

  const subsystems = ['All', 'Fan', 'LPC', 'HPC', 'Combustor', 'HPT', 'LPT', 'Exhaust', 'Fuel/Oil'];

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 mb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#3b82f6]">
            <Table className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f4f6] uppercase tracking-wider">
              NASA C-MAPSS 21-Sensor Telemetry Matrix
            </h3>
            <p className="text-xs text-[#9ca3af]">
              Real-time engineering values, baseline deviations (Δ%), and tolerance status
            </p>
          </div>
        </div>

        {/* Search & Subsystem filter */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 transform -translate-y-1/2 text-[#9ca3af]" />
            <input
              id="telemetry-search-input"
              type="text"
              placeholder="Filter sensors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#111827] border border-[#374151] text-xs rounded-lg pl-8 pr-2.5 py-1 text-[#f3f4f6] placeholder-[#9ca3af] outline-none focus:border-[#3b82f6]"
            />
          </div>

          <select
            id="subsystem-filter-select"
            value={subsystemFilter}
            onChange={(e) => setSubsystemFilter(e.target.value)}
            className="bg-[#111827] border border-[#374151] text-xs text-[#f3f4f6] rounded-lg px-2.5 py-1 outline-none cursor-pointer focus:border-[#3b82f6]"
          >
            {subsystems.map((sub) => (
              <option key={sub} value={sub} className="bg-[#111827] text-[#f3f4f6]">
                {sub === 'All' ? 'All Subsystems' : sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="sticky top-0 bg-[#111827] text-[#9ca3af] uppercase text-[10px] tracking-wider border-b border-[#374151] z-10">
            <tr>
              <th className="py-2 px-3 font-semibold">Sensor</th>
              <th className="py-2 px-3 font-semibold">Name / Parameter</th>
              <th className="py-2 px-3 font-semibold">Subsystem</th>
              <th className="py-2 px-3 font-semibold text-right">Current Value</th>
              <th className="py-2 px-3 font-semibold text-right">Baseline</th>
              <th className="py-2 px-3 font-semibold text-right">Δ Deviation</th>
              <th className="py-2 px-3 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#374151] text-[#f3f4f6]">
            {filteredSensors.map((sensor) => {
              const currentVal = (currentTelemetry as any)[sensor.id];
              const delta = +(currentVal - sensor.nominalBaseline).toFixed(2);
              const deltaPercent = +(((currentVal - sensor.nominalBaseline) / sensor.nominalBaseline) * 100).toFixed(2);
              const isSelected = sensor.id === selectedSensorId;

              const isOutOfTolerance =
                (sensor.criticalMax && currentVal >= sensor.criticalMax) ||
                (sensor.criticalMin && currentVal <= sensor.criticalMin);

              const isWarning =
                Math.abs(deltaPercent) > 1.5 ||
                (sensor.criticalMax && currentVal >= sensor.criticalMax * 0.98) ||
                (sensor.criticalMin && currentVal <= sensor.criticalMin * 1.02);

              return (
                <tr
                  key={sensor.id}
                  id={`sensor-row-${sensor.code}`}
                  onClick={() => onSelectSensor(sensor.id)}
                  className={`hover:bg-[#111827]/80 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#111827] border-l-2 border-[#3b82f6]' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 font-bold text-[#3b82f6]">
                    {sensor.code}
                  </td>
                  <td className="py-2.5 px-3 font-sans font-medium text-[#f3f4f6]">
                    <div>{sensor.name}</div>
                    <div className="text-[10px] text-[#9ca3af] font-mono">{sensor.id.toUpperCase()} • {sensor.description.slice(0, 45)}...</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-[#111827] text-[#9ca3af] border border-[#374151]">
                      {sensor.subsystem}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#f3f4f6]">
                    {currentVal} <span className="text-[10px] text-[#9ca3af] font-normal">{sensor.unit}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#9ca3af]">
                    {sensor.nominalBaseline} <span className="text-[10px] text-[#9ca3af]">{sensor.unit}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`inline-flex items-center gap-0.5 font-bold ${
                        Math.abs(deltaPercent) > 2
                          ? 'text-[#ef4444]'
                          : Math.abs(deltaPercent) > 0.8
                          ? 'text-[#f59e0b]'
                          : 'text-[#10b981]'
                      }`}
                    >
                      {delta > 0 ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : delta < 0 ? (
                        <ArrowDownRight className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                      {delta > 0 ? `+${delta}` : delta} ({deltaPercent > 0 ? `+${deltaPercent}` : deltaPercent}%)
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {isOutOfTolerance ? (
                      <span className="badge-elegant badge-danger text-[10px]">
                        CRITICAL
                      </span>
                    ) : isWarning ? (
                      <span className="badge-elegant badge-warning text-[10px]">
                        ELEVATED
                      </span>
                    ) : (
                      <span className="badge-elegant badge-success text-[10px]">
                        NOMINAL
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pt-2 border-t border-[#374151] flex items-center justify-between text-[11px] text-[#9ca3af]">
        <span>Displaying {filteredSensors.length} of 21 NASA C-MAPSS Parameters</span>
        <span className="font-mono text-[#3b82f6]">Click any row to display interactive degradation chart</span>
      </div>
    </div>
  );
};
