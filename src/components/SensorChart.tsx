import React, { useEffect, useRef, useState } from 'react';
import { Chart as ChartJS, registerables } from 'chart.js';
import { TurbofanEngine, CycleTelemetry } from '../types';
import { CMAPSS_SENSORS } from '../data/cmapssSensors';
import { Activity, ZoomIn, Layers, TrendingUp, AlertTriangle, Eye } from 'lucide-react';

ChartJS.register(...registerables);

interface SensorChartProps {
  engine: TurbofanEngine;
  currentCycle: number;
  selectedSensorId: string;
  onSelectSensorId: (id: string) => void;
}

export const SensorChart: React.FC<SensorChartProps> = ({
  engine,
  currentCycle,
  selectedSensorId,
  onSelectSensorId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<ChartJS | null>(null);

  const [showForecast, setShowForecast] = useState<boolean>(true);
  const [showThreshold, setShowThreshold] = useState<boolean>(true);
  const [showConfidenceBands, setShowConfidenceBands] = useState<boolean>(true);
  const [secondarySensorId, setSecondarySensorId] = useState<string>('none');

  const sensorMeta = CMAPSS_SENSORS.find((s) => s.id === selectedSensorId) || CMAPSS_SENSORS[2];
  const secondaryMeta = CMAPSS_SENSORS.find((s) => s.id === secondarySensorId);

  useEffect(() => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Clean up previous chart instance if attached
    if (canvasRef.current) {
      const existingChart = ChartJS.getChart(canvasRef.current);
      if (existingChart) {
        existingChart.destroy();
      }
    }
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const history = engine.telemetryHistory;
    const labels = history.map((t) => `Cyc ${t.cycle}`);

    // Historical data up to currentCycle
    const historicalData: (number | null)[] = history.map((t) =>
      t.cycle <= currentCycle ? (t as any)[selectedSensorId] : null
    );

    // AI Forecast data from currentCycle onward to max cycle
    const forecastData: (number | null)[] = history.map((t) =>
      showForecast && t.cycle >= currentCycle ? (t as any)[selectedSensorId] : null
    );

    // Confidence bands
    const upperBand: (number | null)[] = history.map((t) => {
      if (!showForecast || !showConfidenceBands || t.cycle < currentCycle) return null;
      const val = (t as any)[selectedSensorId];
      const uncertainty = ((t.cycle - currentCycle) / engine.maxHistoricalCycle) * (val * 0.008);
      return +(val + uncertainty).toFixed(2);
    });

    const lowerBand: (number | null)[] = history.map((t) => {
      if (!showForecast || !showConfidenceBands || t.cycle < currentCycle) return null;
      const val = (t as any)[selectedSensorId];
      const uncertainty = ((t.cycle - currentCycle) / engine.maxHistoricalCycle) * (val * 0.008);
      return +(val - uncertainty).toFixed(2);
    });

    const datasets: any[] = [];

    // Upper & Lower Confidence Area
    if (showConfidenceBands && showForecast) {
      datasets.push({
        label: '95% Prognostic Confidence Upper',
        data: upperBand,
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        pointRadius: 0,
        fill: false,
      });
      datasets.push({
        label: '95% Confidence Interval Band',
        data: lowerBand,
        borderColor: 'transparent',
        backgroundColor: 'rgba(56, 189, 248, 0.12)',
        pointRadius: 0,
        fill: '-1', // Fill between upper and lower band
      });
    }

    // Historical Sensor Trace
    datasets.push({
      label: `${sensorMeta.code} (${sensorMeta.name}) - Real-Time Telemetry`,
      data: historicalData,
      borderColor: sensorMeta.color || '#38bdf8',
      backgroundColor: sensorMeta.color || '#38bdf8',
      borderWidth: 2.5,
      pointRadius: (ctx: any) => {
        const index = ctx.dataIndex;
        return index + 1 === currentCycle ? 6 : 0;
      },
      pointHoverRadius: 6,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: sensorMeta.color || '#38bdf8',
      pointBorderWidth: 2,
      tension: 0.2,
    });

    // AI Forecast Prognostic Curve
    if (showForecast) {
      datasets.push({
        label: `${sensorMeta.code} - AI Prognostic Degradation Path`,
        data: forecastData,
        borderColor: '#f59e0b',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
        tension: 0.2,
      });
    }

    // Threshold lines (Critical limit)
    if (showThreshold && (sensorMeta.criticalMax || sensorMeta.criticalMin)) {
      const thresholdVal = sensorMeta.criticalMax || sensorMeta.criticalMin;
      datasets.push({
        label: `Safety Alarm Threshold (${thresholdVal} ${sensorMeta.unit})`,
        data: history.map(() => thresholdVal),
        borderColor: '#ef4444',
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointRadius: 0,
        fill: false,
      });
    }

    // Secondary Sensor (Comparison mode)
    if (secondaryMeta && secondarySensorId !== 'none') {
      const secondaryHistorical = history.map((t) =>
        t.cycle <= currentCycle ? (t as any)[secondarySensorId] : null
      );
      datasets.push({
        label: `[Comp] ${secondaryMeta.code} (${secondaryMeta.name})`,
        data: secondaryHistorical,
        borderColor: secondaryMeta.color || '#a855f7',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.2,
        yAxisID: 'y1',
      });
    }

    const scalesConfig: Record<string, any> = {
      x: {
        grid: {
          color: 'rgba(55, 65, 81, 0.4)',
        },
        ticks: {
          color: '#9ca3af',
          font: {
            family: 'JetBrains Mono',
            size: 10,
          },
          maxTicksLimit: 12,
        },
      },
      y: {
        grid: {
          color: 'rgba(55, 65, 81, 0.4)',
        },
        ticks: {
          color: '#9ca3af',
          font: {
            family: 'JetBrains Mono',
            size: 10,
          },
        },
        title: {
          display: true,
          text: `${sensorMeta.code} [${sensorMeta.unit}]`,
          color: '#9ca3af',
          font: {
            family: 'JetBrains Mono',
            size: 11,
          },
        },
      },
    };

    if (secondaryMeta && secondarySensorId !== 'none') {
      scalesConfig.y1 = {
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: secondaryMeta.color || '#a855f7',
          font: {
            family: 'JetBrains Mono',
            size: 10,
          },
        },
        title: {
          display: true,
          text: `${secondaryMeta.code} [${secondaryMeta.unit}]`,
          color: secondaryMeta.color || '#a855f7',
          font: {
            family: 'JetBrains Mono',
            size: 11,
          },
        },
      };
    }

    chartInstanceRef.current = new ChartJS(ctx, {
      type: 'line',
      data: {
        labels,
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: '#9ca3af',
              font: {
                family: 'JetBrains Mono',
                size: 11,
              },
              boxWidth: 14,
              padding: 12,
            },
          },
          tooltip: {
            backgroundColor: '#111827',
            titleColor: '#f3f4f6',
            bodyColor: '#9ca3af',
            borderColor: '#374151',
            borderWidth: 1,
            padding: 10,
            titleFont: {
              family: 'JetBrains Mono',
              weight: 'bold',
            },
            bodyFont: {
              family: 'JetBrains Mono',
            },
          },
        },
        scales: scalesConfig,
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      if (canvasRef.current) {
        const existing = ChartJS.getChart(canvasRef.current);
        if (existing) {
          existing.destroy();
        }
      }
    };
  }, [
    engine,
    currentCycle,
    selectedSensorId,
    secondarySensorId,
    showForecast,
    showThreshold,
    showConfidenceBands,
  ]);

  const currentVal = (engine.telemetryHistory[currentCycle - 1] as any)?.[selectedSensorId];
  const delta = (currentVal - sensorMeta.nominalBaseline).toFixed(2);
  const deltaPercent = (((currentVal - sensorMeta.nominalBaseline) / sensorMeta.nominalBaseline) * 100).toFixed(2);

  return (
    <div className="bg-[#1f2937] rounded-xl border border-[#374151] p-4 shadow-lg flex flex-col justify-between h-full">
      {/* Sensor Selector & Current Stats Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 mb-3 border-b border-[#374151]">
        
        {/* Left: Sensor dropdown & details */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="p-1.5 rounded-lg bg-[#111827] border border-[#374151] text-[#3b82f6]">
            <Activity className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <label htmlFor="primary-sensor-select" className="text-xs font-bold text-[#f3f4f6] uppercase tracking-wider">
                Telemetry Sensor:
              </label>
              <select
                id="primary-sensor-select"
                value={selectedSensorId}
                onChange={(e) => onSelectSensorId(e.target.value)}
                className="bg-[#111827] border border-[#374151] text-[#3b82f6] font-mono font-bold text-xs rounded-lg px-2.5 py-1 outline-none cursor-pointer focus:border-[#3b82f6]"
              >
                {CMAPSS_SENSORS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#111827] text-[#f3f4f6]">
                    {s.code} - {s.name} ({s.unit}) [{s.subsystem}]
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-[#9ca3af] mt-0.5 max-w-xl truncate">
              {sensorMeta.description}
            </p>
          </div>
        </div>

        {/* Right: Live Sensor Value & Delta */}
        <div className="flex items-center gap-3 bg-[#111827] px-3 py-1.5 rounded-lg border border-[#374151]">
          <div>
            <span className="text-[9px] uppercase font-bold text-[#9ca3af] block">
              Live Reading (Cyc {currentCycle})
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black font-mono text-[#3b82f6]">
                {currentVal}
              </span>
              <span className="text-xs font-mono text-[#9ca3af]">{sensorMeta.unit}</span>
            </div>
          </div>

          <div className="border-l border-[#374151] pl-3">
            <span className="text-[9px] uppercase font-bold text-[#9ca3af] block">
              Δ vs Baseline
            </span>
            <span
              className={`text-xs font-mono font-bold ${
                Math.abs(+deltaPercent) > 2 ? 'text-[#ef4444]' : 'text-[#10b981]'
              }`}
            >
              {+delta >= 0 ? `+${delta}` : delta} ({+deltaPercent >= 0 ? `+${deltaPercent}` : deltaPercent}%)
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Chart Controls Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2 text-xs">
        <div className="flex items-center gap-2">
          {/* Compare with second sensor */}
          <div className="flex items-center gap-1.5 bg-[#111827] px-2 py-1 rounded border border-[#374151]">
            <Layers className="w-3 h-3 text-[#9ca3af]" />
            <span className="text-[10px] text-[#9ca3af] font-semibold uppercase">Overlay:</span>
            <select
              id="secondary-sensor-select"
              value={secondarySensorId}
              onChange={(e) => setSecondarySensorId(e.target.value)}
              className="bg-transparent text-[11px] text-purple-400 font-mono font-semibold outline-none cursor-pointer"
            >
              <option value="none" className="bg-[#111827] text-[#9ca3af]">None (Single Sensor)</option>
              {CMAPSS_SENSORS.filter((s) => s.id !== selectedSensorId).map((s) => (
                <option key={s.id} value={s.id} className="bg-[#111827] text-[#f3f4f6]">
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toggle Toggles */}
        <div className="flex items-center gap-2">
          <button
            id="toggle-prognostic-forecast"
            onClick={() => setShowForecast(!showForecast)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold border flex items-center gap-1.5 transition-colors ${
              showForecast
                ? 'badge-elegant badge-warning'
                : 'bg-[#111827] border-[#374151] text-[#9ca3af]'
            }`}
          >
            <TrendingUp className="w-3 h-3" />
            <span>AI Forecast</span>
          </button>

          <button
            id="toggle-confidence-bands"
            onClick={() => setShowConfidenceBands(!showConfidenceBands)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold border flex items-center gap-1.5 transition-colors ${
              showConfidenceBands
                ? 'badge-elegant badge-accent'
                : 'bg-[#111827] border-[#374151] text-[#9ca3af]'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>95% Bands</span>
          </button>

          <button
            id="toggle-safety-threshold"
            onClick={() => setShowThreshold(!showThreshold)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold border flex items-center gap-1.5 transition-colors ${
              showThreshold
                ? 'badge-elegant badge-danger'
                : 'bg-[#111827] border-[#374151] text-[#9ca3af]'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Thresholds</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-[280px] sm:h-[320px] relative">
        <canvas ref={canvasRef} id="sensor-degradation-canvas" />
      </div>

      {/* Footer Info */}
      <div className="mt-2 pt-2 border-t border-[#374151] flex items-center justify-between text-[10px] font-mono text-[#9ca3af]">
        <span>Current Simulation Cycle: {currentCycle} / {engine.maxHistoricalCycle}</span>
        <span>Sensor Degradation Signature: <strong className="text-[#f3f4f6] uppercase">{sensorMeta.degradationTrend}</strong></span>
      </div>
    </div>
  );
};
