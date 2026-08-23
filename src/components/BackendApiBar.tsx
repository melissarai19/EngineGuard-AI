import React, { useState } from 'react';
import { 
  Server, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Code2, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink,
  Zap,
  Sliders
} from 'lucide-react';
import { PredictionRequestBody, PredictionResponse, BackendApiStatus } from '../services/predictionApi';

interface BackendApiBarProps {
  apiStatus: BackendApiStatus;
  apiEndpoint: string;
  onChangeEndpoint: (newUrl: string) => void;
  onManualPredict: () => void;
  lastPayload: PredictionRequestBody | null;
  lastResponse: PredictionResponse | null;
}

export const BackendApiBar: React.FC<BackendApiBarProps> = ({
  apiStatus,
  apiEndpoint,
  onChangeEndpoint,
  onManualPredict,
  lastPayload,
  lastResponse,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [editingUrl, setEditingUrl] = useState<string>(apiEndpoint);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeEndpoint(editingUrl);
    setIsEditing(false);
  };

  return (
    <div className="bg-[#111827] border border-[#374151] rounded-xl p-3 shadow-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Left: Endpoint Connection Info */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className={`p-1.5 rounded-lg flex items-center justify-center ${
            apiStatus.isConnected 
              ? 'bg-[#10b981]/20 text-[#10b981]' 
              : 'bg-[#3b82f6]/20 text-[#3b82f6]'
          }`}>
            <Server className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase text-[#9ca3af]">
                ML Prediction Backend:
              </span>
              <span className="text-xs font-mono font-bold text-[#f3f4f6] px-2 py-0.5 rounded bg-[#1f2937] border border-[#374151]">
                POST {apiEndpoint}
              </span>
              {apiStatus.isConnected ? (
                <span className="badge-elegant badge-success text-[10px] font-mono py-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Live Model Connected
                </span>
              ) : (
                <span className="badge-elegant badge-accent text-[10px] font-mono py-0.5">
                  <Activity className="w-3 h-3 animate-pulse" />
                  Auto-Sync Active
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-[#9ca3af] font-mono mt-0.5">
              <span>Method: <strong className="text-[#3b82f6]">POST</strong></span>
              <span>Content-Type: <strong className="text-[#f3f4f6]">application/json</strong></span>
              {apiStatus.lastLatencyMs !== undefined && (
                <span>Latency: <strong className="text-[#10b981]">{apiStatus.lastLatencyMs}ms</strong></span>
              )}
              {lastResponse && (
                <span>Alert Threshold: <strong className="text-[#f59e0b]">{lastResponse.alert_threshold} cycles</strong></span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            id="btn-edit-endpoint"
            onClick={() => setIsEditing(!isEditing)}
            className="px-2.5 py-1.5 rounded-lg bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-[#9ca3af] hover:text-[#f3f4f6] text-xs font-medium transition-all flex items-center gap-1 cursor-pointer"
            title="Configure endpoint URL"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Config</span>
          </button>

          <button
            id="btn-inspect-payload"
            onClick={() => setIsOpen(!isOpen)}
            className="px-2.5 py-1.5 rounded-lg bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-[#9ca3af] hover:text-[#f3f4f6] text-xs font-medium transition-all flex items-center gap-1 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>JSON Inspector</span>
            {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            id="btn-trigger-predict"
            onClick={onManualPredict}
            disabled={apiStatus.isPredicting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 text-white font-bold text-xs shadow transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${apiStatus.isPredicting ? 'animate-spin' : ''}`} />
            <span>{apiStatus.isPredicting ? 'Predicting...' : 'Predict RUL'}</span>
          </button>
        </div>
      </div>

      {/* Editing Endpoint URL Form */}
      {isEditing && (
        <form onSubmit={handleSaveUrl} className="mt-3 pt-3 border-t border-[#374151] flex items-center gap-2">
          <input
            id="input-endpoint-url"
            type="text"
            value={editingUrl}
            onChange={(e) => setEditingUrl(e.target.value)}
            placeholder="http://127.0.0.1:8000/predict"
            className="flex-1 bg-[#0b0f19] border border-[#374151] rounded-lg px-3 py-1.5 text-xs font-mono text-[#f3f4f6] focus:border-[#3b82f6] outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-[#3b82f6] text-white text-xs font-bold hover:bg-blue-600 transition-colors"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingUrl('http://127.0.0.1:8000/predict');
              onChangeEndpoint('http://127.0.0.1:8000/predict');
              setIsEditing(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#1f2937] text-[#9ca3af] hover:text-[#f3f4f6] text-xs font-mono transition-colors"
          >
            Reset Default
          </button>
        </form>
      )}

      {/* JSON Payload and Response Inspector Accordion */}
      {isOpen && (
        <div className="mt-3 pt-3 border-t border-[#374151] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          {/* Request Payload */}
          <div className="bg-[#0b0f19] border border-[#374151] rounded-lg p-3">
            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#374151]">
              <span className="text-[#3b82f6] font-bold uppercase text-[10px]">
                Request Payload (POST Body):
              </span>
              <span className="text-[#9ca3af] text-[10px]">17 NASA Features</span>
            </div>
            <pre className="text-[11px] text-[#9ca3af] overflow-x-auto max-h-48 scrollbar-thin">
              {lastPayload ? JSON.stringify(lastPayload, null, 2) : 'No payload sent yet'}
            </pre>
          </div>

          {/* Response */}
          <div className="bg-[#0b0f19] border border-[#374151] rounded-lg p-3">
            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#374151]">
              <span className="text-[#10b981] font-bold uppercase text-[10px]">
                Backend Response (JSON):
              </span>
              {lastResponse && (
                <span className={`text-[10px] font-bold ${lastResponse.alert ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                  Alert: {lastResponse.alert ? 'TRIGGERED (TRUE)' : 'NOMINAL (FALSE)'}
                </span>
              )}
            </div>
            <pre className="text-[11px] text-[#10b981] overflow-x-auto max-h-48 scrollbar-thin">
              {lastResponse ? JSON.stringify(lastResponse, null, 2) : 'Awaiting prediction response...'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
