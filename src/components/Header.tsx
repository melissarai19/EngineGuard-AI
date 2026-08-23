import React from 'react';
import { 
  Plane, 
  Activity, 
  Sparkles, 
  FileSpreadsheet, 
  Wrench, 
  RefreshCw,
  Cpu,
  Layers,
  Volume2,
  VolumeX
} from 'lucide-react';
import { EngineStatus, CmapssDatasetId } from '../types';

interface HeaderProps {
  globalStatus: EngineStatus;
  selectedDataset: CmapssDatasetId;
  onSelectDataset: (dataset: CmapssDatasetId) => void;
  onOpenAIDiagnosis: () => void;
  onOpenWorkOrder: () => void;
  onExportCsv: () => void;
  onResetSimulation: () => void;
  isSimulating: boolean;
  audioAlertsEnabled: boolean;
  onToggleAudio: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  globalStatus,
  selectedDataset,
  onSelectDataset,
  onOpenAIDiagnosis,
  onOpenWorkOrder,
  onExportCsv,
  onResetSimulation,
  isSimulating,
  audioAlertsEnabled,
  onToggleAudio,
}) => {
  const getStatusBadge = (status: EngineStatus) => {
    switch (status) {
      case 'Critical':
        return (
          <div id="global-status-badge" className="badge-elegant badge-danger">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-ping" />
            <span className="font-mono tracking-wide uppercase font-bold text-[11px]">Critical Alert • AOG</span>
          </div>
        );
      case 'Warning':
        return (
          <div id="global-status-badge" className="badge-elegant badge-warning">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-pulse" />
            <span className="font-mono tracking-wide uppercase font-bold text-[11px]">Warning • Maint Due</span>
          </div>
        );
      case 'Operational':
      default:
        return (
          <div id="global-status-badge" className="badge-elegant badge-success">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
            <span className="font-mono tracking-wide uppercase font-bold text-[11px]">Operational • Nominal</span>
          </div>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#111827] border-b border-[#374151] px-4 lg:px-6 py-3.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        
        {/* Logo & Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-[#3b82f6] shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            <Plane className="w-5 h-5 text-white transform -rotate-45" />
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#111827] border border-[#374151] flex items-center justify-center">
              <Cpu className="w-2 h-2 text-[#3b82f6]" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 id="app-title" className="text-lg font-bold tracking-tight text-[#f3f4f6] flex items-center gap-2">
                EngineGuard <span className="text-[#3b82f6] font-extrabold">AI</span>
              </h1>
              <span className="badge-elegant badge-accent font-mono text-[10px]">
                NASA C-MAPSS
              </span>
              <span className="text-[11px] font-medium text-[#9ca3af] hidden lg:inline border-l border-[#374151] pl-2.5 italic">
                “Stop unexpected failures before they stop production”
              </span>
            </div>
            <p id="app-subtitle" className="text-xs text-[#9ca3af] font-medium tracking-normal mt-0.5">
              Turbofan Prognostics & Remaining Useful Life (RUL) Platform
            </p>
          </div>
        </div>

        {/* Status Badge & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto justify-end">
          
          {/* Global Status Badge */}
          {getStatusBadge(globalStatus)}

          {/* Dataset Selector */}
          <div className="flex items-center gap-1.5 bg-[#1f2937] border border-[#374151] rounded-lg px-2.5 py-1.5">
            <Layers className="w-3.5 h-3.5 text-[#9ca3af]" />
            <span className="text-[11px] text-[#9ca3af] font-semibold uppercase">Dataset:</span>
            <select
              id="dataset-selector"
              value={selectedDataset}
              onChange={(e) => onSelectDataset(e.target.value as CmapssDatasetId)}
              className="bg-transparent text-xs text-[#3b82f6] font-semibold font-mono outline-none cursor-pointer"
            >
              <option value="FD001" className="bg-[#1f2937] text-[#f3f4f6]">FD001 (1 Cond / 1 Fault)</option>
              <option value="FD002" className="bg-[#1f2937] text-[#f3f4f6]">FD002 (6 Cond / 1 Fault)</option>
              <option value="FD003" className="bg-[#1f2937] text-[#f3f4f6]">FD003 (1 Cond / 2 Faults)</option>
              <option value="FD004" className="bg-[#1f2937] text-[#f3f4f6]">FD004 (6 Cond / 2 Faults)</option>
            </select>
          </div>

          {/* Audio Telemetry Toggle */}
          <button
            id="toggle-audio-alerts"
            onClick={onToggleAudio}
            title={audioAlertsEnabled ? 'Telemetry Audio Alerts Enabled' : 'Audio Alerts Muted'}
            className={`p-2 rounded-lg border transition-colors ${
              audioAlertsEnabled 
                ? 'bg-[#1f2937] border-[#3b82f6] text-[#3b82f6]' 
                : 'bg-[#1f2937] border-[#374151] text-[#9ca3af] hover:text-[#f3f4f6]'
            }`}
          >
            {audioAlertsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Work Order Button */}
          <button
            id="btn-open-work-order"
            onClick={onOpenWorkOrder}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-xs font-semibold text-[#f3f4f6] transition-all"
          >
            <Wrench className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span className="hidden sm:inline">Work Order</span>
          </button>

          {/* CSV Export */}
          <button
            id="btn-export-csv"
            onClick={onExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-xs font-semibold text-[#f3f4f6] transition-all"
            title="Export C-MAPSS Flight Telemetry CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#10b981]" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* AI Diagnostics Trigger */}
          <button
            id="btn-ai-diagnostics"
            onClick={onOpenAIDiagnosis}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3b82f6] hover:bg-blue-600 text-white text-xs font-semibold transition-all shadow-[0_0_15px_rgba(59,130,246,0.25)] border border-blue-400/30 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>AI Diagnostics</span>
          </button>

        </div>

      </div>
    </header>
  );
};
