import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { TurbofanEngine, CmapssDatasetId, EngineStatus, CycleTelemetry } from './types';
import { getInitialFleet, generateEngineTelemetry } from './data/cmapssEngines';
import { CMAPSS_SENSORS } from './data/cmapssSensors';
import { Header } from './components/Header';
import { HeroRULOutput } from './components/HeroRULOutput';
import { BackendApiBar } from './components/BackendApiBar';
import { FleetOverview } from './components/FleetOverview';
import { TurbofanCrossSection } from './components/TurbofanCrossSection';
import { SensorChart } from './components/SensorChart';
import { RulPrognostics } from './components/RulPrognostics';
import { CycleSimulationController } from './components/CycleSimulationController';
import { TelemetryTable } from './components/TelemetryTable';
import { AnomalyLogs } from './components/AnomalyLogs';
import { AIDiagnosticsModal } from './components/AIDiagnosticsModal';
import { MaintenanceWorkOrderModal } from './components/MaintenanceWorkOrderModal';
import { 
  fetchRULPrediction, 
  buildPredictionPayload, 
  PredictionRequestBody, 
  PredictionResponse, 
  BackendApiStatus 
} from './services/predictionApi';
import { Plane, AlertTriangle, Cpu, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function App() {
  // State
  const [fleet, setFleet] = useState<TurbofanEngine[]>(() => getInitialFleet());
  const [selectedEngineId, setSelectedEngineId] = useState<string>('engine-1');
  const [selectedDataset, setSelectedDataset] = useState<CmapssDatasetId>('FD001');
  const [selectedSensorId, setSelectedSensorId] = useState<string>('s3'); // T30 HPC Temp default
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(2);
  const [audioAlertsEnabled, setAudioAlertsEnabled] = useState<boolean>(false);

  // Backend Prediction API State
  const [apiEndpoint, setApiEndpoint] = useState<string>('http://127.0.0.1:8000/predict');
  const [apiStatus, setApiStatus] = useState<BackendApiStatus>({
    endpoint: 'http://127.0.0.1:8000/predict',
    isConnected: false,
    isPredicting: false,
    error: null,
  });
  const [lastPayload, setLastPayload] = useState<PredictionRequestBody | null>(null);
  const [lastResponse, setLastResponse] = useState<PredictionResponse | null>(null);
  const [modelAlert, setModelAlert] = useState<boolean | undefined>(undefined);
  const [modelAlertThreshold, setModelAlertThreshold] = useState<number>(30);

  // Modals
  const [isAIDiagnosisOpen, setIsAIDiagnosisOpen] = useState<boolean>(false);
  const [isWorkOrderOpen, setIsWorkOrderOpen] = useState<boolean>(false);

  // Audio synthesizer ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Current selected engine
  const selectedEngine = useMemo(() => {
    return fleet.find((e) => e.id === selectedEngineId) || fleet[0];
  }, [fleet, selectedEngineId]);

  const currentCycle = selectedEngine.currentCycle;
  const currentTelemetry = useMemo(() => {
    return (
      selectedEngine.telemetryHistory[currentCycle - 1] ||
      selectedEngine.telemetryHistory[0]
    );
  }, [selectedEngine, currentCycle]);

  // Global fleet health status calculation
  const globalStatus: EngineStatus = useMemo(() => {
    const hasCritical = fleet.some((e) => {
      const current = e.telemetryHistory[e.currentCycle - 1];
      return current && (current.healthIndex <= 20 || current.rulEstimate <= 15 || (modelAlert && current.rulEstimate <= 15));
    });
    if (hasCritical) return 'Critical';

    const hasWarning = fleet.some((e) => {
      const current = e.telemetryHistory[e.currentCycle - 1];
      return current && (current.healthIndex <= 60 || current.rulEstimate <= modelAlertThreshold || modelAlert);
    });
    if (hasWarning) return 'Warning';

    return 'Operational';
  }, [fleet, modelAlert, modelAlertThreshold]);

  // Primary prediction function calling POST http://127.0.0.1:8000/predict
  const runPrediction = useCallback(async (
    telemetryToPredict = currentTelemetry,
    customEndpoint = apiEndpoint
  ) => {
    setApiStatus((prev) => ({ ...prev, isPredicting: true, error: null }));
    const payload = buildPredictionPayload(telemetryToPredict);
    setLastPayload(payload);

    const startTime = performance.now();
    try {
      let result: PredictionResponse;
      try {
        // Attempt direct call to specified model server (e.g. POST http://127.0.0.1:8000/predict)
        result = await fetchRULPrediction(telemetryToPredict, customEndpoint);
      } catch (directErr) {
        // If cross-origin or local port unreachable, proxy through server /api/predict
        result = await fetchRULPrediction(telemetryToPredict, '/api/predict');
      }

      const latency = Math.round(performance.now() - startTime);

      setLastResponse(result);
      setModelAlert(result.alert);
      setModelAlertThreshold(result.alert_threshold);

      setApiStatus({
        endpoint: customEndpoint,
        isConnected: true,
        isPredicting: false,
        lastResponse: result,
        lastLatencyMs: latency,
        error: null,
        lastPredictedAt: new Date().toLocaleTimeString(),
      });

      // Update current cycle RUL in fleet state based on backend response
      setFleet((prev) =>
        prev.map((eng) => {
          if (eng.id !== selectedEngineId) return eng;
          const historyCopy = [...eng.telemetryHistory];
          const cycleIdx = eng.currentCycle - 1;
          if (historyCopy[cycleIdx]) {
            historyCopy[cycleIdx] = {
              ...historyCopy[cycleIdx],
              rulEstimate: result.predicted_rul,
            };
          }
          return {
            ...eng,
            telemetryHistory: historyCopy,
          };
        })
      );
    } catch (err: any) {
      const latency = Math.round(performance.now() - startTime);
      setApiStatus((prev) => ({
        ...prev,
        isConnected: false,
        isPredicting: false,
        error: err?.message || 'Prediction failed',
        lastLatencyMs: latency,
      }));
    }
  }, [apiEndpoint, currentTelemetry, selectedEngineId]);

  // Debounced auto-prediction when cycle, engine, or endpoint changes
  useEffect(() => {
    const handler = setTimeout(() => {
      runPrediction();
    }, 150);

    return () => clearTimeout(handler);
  }, [currentCycle, selectedEngineId, apiEndpoint, runPrediction]);

  // Handle cycle scrub or step
  const handleSetCycle = (newCycle: number) => {
    setFleet((prev) =>
      prev.map((eng) =>
        eng.id === selectedEngineId
          ? {
              ...eng,
              currentCycle: Math.min(eng.maxHistoricalCycle, Math.max(1, newCycle)),
            }
          : eng
      )
    );
  };

  // Switch Dataset
  const handleSelectDataset = (dataset: CmapssDatasetId) => {
    setSelectedDataset(dataset);
    const matching = fleet.find((e) => e.dataset === dataset);
    if (matching) {
      setSelectedEngineId(matching.id);
    }
  };

  // Play audio alert beep for critical events
  const playAlertTone = (freq = 880, type: OscillatorType = 'sine', duration = 0.15) => {
    if (!audioAlertsEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Ignore audio failure
    }
  };

  // Trigger audio alert when state becomes critical or model alert is active
  useEffect(() => {
    if (modelAlert || currentTelemetry.healthIndex <= 20 || currentTelemetry.rulEstimate <= 15) {
      playAlertTone(750, 'sawtooth', 0.25);
    }
  }, [modelAlert, currentTelemetry.healthIndex, currentTelemetry.rulEstimate]);

  // Inject Anomaly / Stress test
  const handleInjectAnomaly = (type: string) => {
    playAlertTone(600, 'square', 0.3);
    setFleet((prev) =>
      prev.map((eng) => {
        if (eng.id !== selectedEngineId) return eng;
        const targetCycle = eng.currentCycle;
        const historyCopy = [...eng.telemetryHistory];

        if (type === 'HPC_SURGE') {
          for (let i = targetCycle - 1; i < historyCopy.length; i++) {
            historyCopy[i].s3 = +(historyCopy[i].s3 + 35).toFixed(2);
            historyCopy[i].s7 = +(historyCopy[i].s7 - 12).toFixed(2);
            historyCopy[i].vibrationG = +(historyCopy[i].vibrationG + 0.6).toFixed(3);
            historyCopy[i].healthIndex = Math.max(5, historyCopy[i].healthIndex - 25);
            historyCopy[i].rulEstimate = Math.max(3, historyCopy[i].rulEstimate - 30);
          }
          eng.anomalies.push({
            id: `ANOM-INJECT-${Date.now()}`,
            cycle: targetCycle,
            timestamp: `Cycle ${targetCycle} (STRESS INJECTION)`,
            severity: 'Critical',
            sensorCode: 'T30',
            sensorName: 'HPC Temperature Surge',
            actualValue: historyCopy[targetCycle - 1].s3,
            thresholdValue: 1610,
            message: 'Simulated compressor stall / aerodynamic surge induced. Rapid HPC blade distress.',
          });
        } else if (type === 'EGT_SPIKE') {
          for (let i = targetCycle - 1; i < historyCopy.length; i++) {
            historyCopy[i].s4 = +(historyCopy[i].s4 + 40).toFixed(2);
            historyCopy[i].egtMarginC = Math.max(0, historyCopy[i].egtMarginC - 20);
            historyCopy[i].healthIndex = Math.max(5, historyCopy[i].healthIndex - 20);
            historyCopy[i].rulEstimate = Math.max(4, historyCopy[i].rulEstimate - 25);
          }
          eng.anomalies.push({
            id: `ANOM-INJECT-EGT-${Date.now()}`,
            cycle: targetCycle,
            timestamp: `Cycle ${targetCycle} (THERMAL SPIKE)`,
            severity: 'Critical',
            sensorCode: 'T50',
            sensorName: 'Combustor Hot-Spot & EGT Overtemp',
            actualValue: historyCopy[targetCycle - 1].s4,
            thresholdValue: 1435,
            message: 'Simulated thermal hot-spot in combustion zone. EGT margin eroded to limit.',
          });
        }

        return {
          ...eng,
          telemetryHistory: historyCopy,
        };
      })
    );
  };

  // Export full C-MAPSS Telemetry as CSV
  const handleExportCsv = () => {
    const history = selectedEngine.telemetryHistory;
    const header = [
      'unit_number',
      'cycle',
      'setting_1',
      'setting_2',
      'setting_3',
      ...CMAPSS_SENSORS.map((s) => s.code),
      'health_index',
      'rul_estimate',
      'egt_margin_c',
      'vibration_g',
    ].join(',');

    const rows = history.map((t) => {
      return [
        selectedEngine.unitNumber,
        t.cycle,
        t.setting1,
        t.setting2,
        t.setting3,
        t.s1, t.s2, t.s3, t.s4, t.s5, t.s6, t.s7, t.s8, t.s9, t.s10,
        t.s11, t.s12, t.s13, t.s14, t.s15, t.s16, t.s17, t.s18, t.s19, t.s20, t.s21,
        t.healthIndex,
        t.rulEstimate,
        t.egtMarginC,
        t.vibrationG,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `CMAPSS_${selectedEngine.dataset}_Unit_${selectedEngine.unitNumber}_telemetry.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col selection:bg-[#3b82f6] selection:text-white">
      
      {/* Top Cockpit Header */}
      <Header
        globalStatus={globalStatus}
        selectedDataset={selectedDataset}
        onSelectDataset={handleSelectDataset}
        onOpenAIDiagnosis={() => setIsAIDiagnosisOpen(true)}
        onOpenWorkOrder={() => setIsWorkOrderOpen(true)}
        onExportCsv={handleExportCsv}
        onResetSimulation={() => setFleet(getInitialFleet())}
        isSimulating={isPlaying}
        audioAlertsEnabled={audioAlertsEnabled}
        onToggleAudio={() => setAudioAlertsEnabled(!audioAlertsEnabled)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 space-y-4">
        
        {/* Fleet Selector Matrix */}
        <FleetOverview
          engines={fleet}
          selectedEngineId={selectedEngineId}
          onSelectEngine={(id) => {
            setSelectedEngineId(id);
            const eng = fleet.find((e) => e.id === id);
            if (eng) setSelectedDataset(eng.dataset);
          }}
        />

        {/* PRIMARY MAIN OUTPUT: Remaining Useful Life (RUL) Hero Prognostic Station */}
        <HeroRULOutput
          engine={selectedEngine}
          currentTelemetry={currentTelemetry}
          onOpenAIDiagnosis={() => setIsAIDiagnosisOpen(true)}
          onOpenWorkOrder={() => setIsWorkOrderOpen(true)}
          onStepCycle={(delta) => handleSetCycle(currentCycle + delta)}
          modelAlert={modelAlert}
          modelAlertThreshold={modelAlertThreshold}
          isModelConnected={apiStatus.isConnected}
          onManualPredict={() => runPrediction()}
          isPredicting={apiStatus.isPredicting}
        />

        {/* Real Backend ML Prediction Status & JSON Inspector Bar */}
        <BackendApiBar
          apiStatus={apiStatus}
          apiEndpoint={apiEndpoint}
          onChangeEndpoint={(newUrl) => setApiEndpoint(newUrl)}
          onManualPredict={() => runPrediction()}
          lastPayload={lastPayload}
          lastResponse={lastResponse}
        />

        {/* Top Active Unit Banner */}
        <div className="bg-[#1f2937] border border-[#374151] rounded-xl p-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#111827] border border-[#374151] flex items-center justify-center font-mono font-black text-[#3b82f6] text-base">
              #{selectedEngine.unitNumber}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-[#f3f4f6]">
                  {selectedEngine.engineModel}
                </h2>
                <span className="badge-elegant badge-accent text-xs font-mono">
                  {selectedEngine.aircraftTail}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#111827] text-[#9ca3af] border border-[#374151]">
                  SN: {selectedEngine.serialNumber}
                </span>
              </div>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                Dataset: <strong className="text-[#f3f4f6]">{selectedEngine.dataset}</strong> • Conditions: <span className="text-[#f3f4f6]/80">{selectedEngine.operatingConditions}</span> • Primary Fault: <span className="text-[#f59e0b] font-semibold">{selectedEngine.faultModes}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              id="btn-quick-diagnose-active"
              onClick={() => setIsAIDiagnosisOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3b82f6] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Health Diagnosis</span>
            </button>
          </div>
        </div>

        {/* Engine Cutaway Blueprint & Prognostics Dual Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Turbofan Interactive Blueprint (7 cols) */}
          <div className="lg:col-span-7">
            <TurbofanCrossSection
              engine={selectedEngine}
              currentTelemetry={currentTelemetry}
              selectedSensorCode={selectedSensorId}
              onSelectSensor={(sensorId) => setSelectedSensorId(sensorId)}
            />
          </div>

          {/* Right: RUL Prognostics & Failure Curves (5 cols) */}
          <div className="lg:col-span-5">
            <RulPrognostics
              engine={selectedEngine}
              currentTelemetry={currentTelemetry}
              modelAlert={modelAlert}
              modelAlertThreshold={modelAlertThreshold}
            />
          </div>
        </div>

        {/* Cycle Simulation Controller Bar */}
        <CycleSimulationController
          engine={selectedEngine}
          currentCycle={currentCycle}
          onSetCycle={handleSetCycle}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          playbackSpeed={playbackSpeed}
          onSetPlaybackSpeed={(spd) => setPlaybackSpeed(spd)}
          onInjectAnomaly={handleInjectAnomaly}
        />

        {/* Middle Section: Chart.js Sensor Degradation & Exceedance Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Interactive Degradation Chart (8 cols) */}
          <div className="lg:col-span-8">
            <SensorChart
              engine={selectedEngine}
              currentCycle={currentCycle}
              selectedSensorId={selectedSensorId}
              onSelectSensorId={(id) => setSelectedSensorId(id)}
            />
          </div>

          {/* Right: Anomaly Logs & Exceedances (4 cols) */}
          <div className="lg:col-span-4">
            <AnomalyLogs
              anomalies={selectedEngine.anomalies}
              currentCycle={currentCycle}
              onSelectSensorByCode={(code) => {
                const s = CMAPSS_SENSORS.find((x) => x.code === code);
                if (s) setSelectedSensorId(s.id);
              }}
            />
          </div>
        </div>

        {/* Bottom Section: Full 21-Sensor C-MAPSS Matrix */}
        <TelemetryTable
          currentTelemetry={currentTelemetry}
          selectedSensorId={selectedSensorId}
          onSelectSensor={(id) => setSelectedSensorId(id)}
        />

      </main>

      {/* Footer */}
      <footer className="bg-[#111827] border-t border-[#374151] py-4 px-4 text-center text-xs text-[#9ca3af] font-mono mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#f3f4f6]">EngineGuard AI</span>
            <span>•</span>
            <span className="text-[#3b82f6] italic font-sans font-semibold">“Stop unexpected failures before they stop production”</span>
          </div>
          <span className="text-[#9ca3af]/80">FAA FAR Part 33 / EASA CS-E Airworthiness Monitoring Standard • NASA C-MAPSS RUL Prognostics</span>
        </div>
      </footer>

      {/* AI Diagnostics Modal */}
      <AIDiagnosticsModal
        isOpen={isAIDiagnosisOpen}
        onClose={() => setIsAIDiagnosisOpen(false)}
        engine={selectedEngine}
        currentTelemetry={currentTelemetry}
        onCreateWorkOrder={() => setIsWorkOrderOpen(true)}
      />

      {/* Maintenance Work Order Modal */}
      <MaintenanceWorkOrderModal
        isOpen={isWorkOrderOpen}
        onClose={() => setIsWorkOrderOpen(false)}
        engine={selectedEngine}
        currentTelemetry={currentTelemetry}
      />

    </div>
  );
}

