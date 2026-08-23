import { TurbofanEngine, CycleTelemetry, AnomalyLog, CmapssDatasetId, SubsystemHealth } from '../types';
import { CMAPSS_SENSORS } from './cmapssSensors';

// Helper to add pseudo-random repeatable noise based on cycle seed
function pseudoNoise(seed: number, magnitude: number = 1): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * magnitude;
}

// Generate realistic NASA C-MAPSS degradation trajectory for an engine
export function generateEngineTelemetry(
  unitNumber: number,
  totalCyclesToFail: number,
  currentSimCycle: number,
  faultType: 'HPC_Degradation' | 'Fan_Degradation' | 'HPT_Degradation' | 'Combustor_Thermal' | 'Multi_Mode',
  datasetId: CmapssDatasetId
): { telemetry: CycleTelemetry[]; anomalies: AnomalyLog[] } {
  const telemetry: CycleTelemetry[] = [];
  const anomalies: AnomalyLog[] = [];

  const maxCycles = totalCyclesToFail;
  const initialHealth = 100;

  for (let c = 1; c <= maxCycles; c++) {
    // Degradation follows exponential Weibull-type curve starting slowly then accelerating after ~60% life
    const lifeFraction = c / maxCycles;
    const expWear = Math.pow(lifeFraction, 2.5); // non-linear degradation factor 0 to 1

    // Health Index drops from 100% down to ~5% at failure
    const healthIndex = Math.max(2, Math.round(100 - expWear * 95 + pseudoNoise(c * 17 + unitNumber, 0.8)));
    const rul = Math.max(0, maxCycles - c);

    // EGT Margin drops from ~65°C down to 0°C (overtemp limit)
    const egtMarginC = Math.max(0, +(65 - expWear * 63 + pseudoNoise(c * 23, 1.2)).toFixed(1));

    // Rotor vibration (g) starts at 0.18g, climbs to 1.8g+ near failure
    const vibrationG = +(0.18 + expWear * 1.45 + pseudoNoise(c * 31, 0.04)).toFixed(3);

    // Failure probability (Weibull CDF: 1 - exp(-(t/eta)^beta))
    const beta = 3.2;
    const eta = maxCycles * 0.95;
    const failureProbability = +(1 - Math.exp(-Math.pow(c / eta, beta))).toFixed(4);

    // Sensors calculation based on C-MAPSS dataset physics
    const noiseLevel = 0.35;
    const n = (mult: number) => pseudoNoise(c * 7.1 + unitNumber * 13.7, mult * noiseLevel);

    // Sensor 1 (T2): 518.67
    const s1 = 518.67;
    // Sensor 2 (T24): 642.3 + wear
    const s2 = +(642.1 + (faultType === 'Fan_Degradation' || faultType === 'Multi_Mode' ? expWear * 3.8 : expWear * 1.8) + n(0.2)).toFixed(2);
    // Sensor 3 (T30): 1585.0 + wear (Strong HPC indicator)
    const s3 = +(1585.0 + expWear * 28.5 + n(1.5)).toFixed(2);
    // Sensor 4 (T50 / EGT): 1400.0 + wear (Primary EGT degradation indicator)
    const s4 = +(1400.0 + expWear * 36.2 + n(1.8)).toFixed(2);
    // Sensor 5 (P2): 14.62
    const s5 = 14.62;
    // Sensor 6 (P15): 21.61
    const s6 = +(21.61 + n(0.01)).toFixed(2);
    // Sensor 7 (P30): 554.5 - wear (Pressure drop)
    const s7 = +(554.5 - expWear * 6.8 + n(0.4)).toFixed(2);
    // Sensor 8 (Nf): 2388.1 + wear
    const s8 = +(2388.1 + expWear * 1.6 + n(0.1)).toFixed(2);
    // Sensor 9 (Nc): 9050.0 + wear
    const s9 = +(9050.0 + expWear * 46.0 + n(2.5)).toFixed(2);
    // Sensor 10 (epr): 1.30
    const s10 = 1.30;
    // Sensor 11 (Ps30): 47.1 + wear
    const s11 = +(47.1 + expWear * 1.5 + n(0.08)).toFixed(2);
    // Sensor 12 (phi): 522.0 - wear (Fuel efficiency deterioration)
    const s12 = +(522.0 - expWear * 5.4 + n(0.35)).toFixed(2);
    // Sensor 13 (NRf): 2388.1 + wear
    const s13 = +(2388.1 + expWear * 1.4 + n(0.1)).toFixed(2);
    // Sensor 14 (NRc): 8120.0 - wear
    const s14 = +(8120.0 - expWear * 42.0 + n(1.8)).toFixed(2);
    // Sensor 15 (BPR): 8.42 + wear
    const s15 = +(8.42 + expWear * 0.19 + n(0.015)).toFixed(4);
    // Sensor 16 (farB): 0.03
    const s16 = 0.03;
    // Sensor 17 (htBleed): 391.0 + wear
    const s17 = +(391.0 + expWear * 9.5 + n(0.5)).toFixed(1);
    // Sensor 18 (Nf_dmd): 2388
    const s18 = 2388;
    // Sensor 19 (PCNfR_dmd): 100
    const s19 = 100;
    // Sensor 20 (W31): 39.1 - wear
    const s20 = +(39.1 - expWear * 1.1 + n(0.06)).toFixed(2);
    // Sensor 21 (W32): 23.4 - wear
    const s21 = +(23.4 - expWear * 0.7 + n(0.04)).toFixed(2);

    // Settings (altitude, mach, throttle)
    const setting1 = datasetId === 'FD001' || datasetId === 'FD003' ? 0.0005 : +(pseudoNoise(c * 3.3, 0.002)).toFixed(4);
    const setting2 = datasetId === 'FD001' || datasetId === 'FD003' ? 0.0002 : +(pseudoNoise(c * 5.1, 0.0005)).toFixed(4);
    const setting3 = 100.0;

    telemetry.push({
      cycle: c,
      setting1,
      setting2,
      setting3,
      s1, s2, s3, s4, s5, s6, s7, s8, s9, s10,
      s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21,
      healthIndex,
      rulEstimate: rul,
      egtMarginC,
      vibrationG,
      failureProbability
    });

    // Check for Anomaly Events
    if (c <= currentSimCycle) {
      if (s4 > 1430 && anomalies.every(a => a.sensorCode !== 'T50' || Math.abs(a.cycle - c) > 15)) {
        anomalies.push({
          id: `ANOM-${unitNumber}-${c}-T50`,
          cycle: c,
          timestamp: `Cycle ${c} (T-${Math.max(0, maxCycles - c)} CYC)`,
          severity: s4 > 1436 ? 'Critical' : 'Warning',
          sensorCode: 'T50',
          sensorName: 'Exhaust Gas Temp (LPT Outlet)',
          actualValue: s4,
          thresholdValue: 1430,
          message: `EGT exceeded thermal threshold at ${s4}°R (EGT Margin eroded to ${egtMarginC}°C)`
        });
      }
      if (s3 > 1610 && anomalies.every(a => a.sensorCode !== 'T30' || Math.abs(a.cycle - c) > 15)) {
        anomalies.push({
          id: `ANOM-${unitNumber}-${c}-T30`,
          cycle: c,
          timestamp: `Cycle ${c} (T-${Math.max(0, maxCycles - c)} CYC)`,
          severity: 'Critical',
          sensorCode: 'T30',
          sensorName: 'HPC Delivery Temperature',
          actualValue: s3,
          thresholdValue: 1610,
          message: `High Pressure Compressor discharge temp climbed to ${s3}°R. Suspected stage stator seal wear.`
        });
      }
      if (s7 < 550 && anomalies.every(a => a.sensorCode !== 'P30' || Math.abs(a.cycle - c) > 20)) {
        anomalies.push({
          id: `ANOM-${unitNumber}-${c}-P30`,
          cycle: c,
          timestamp: `Cycle ${c} (T-${Math.max(0, maxCycles - c)} CYC)`,
          severity: 'Warning',
          sensorCode: 'P30',
          sensorName: 'HPC Outlet Pressure',
          actualValue: s7,
          thresholdValue: 550,
          message: `Combustor delivery pressure degraded below 550 psia.`
        });
      }
      if (vibrationG > 1.2 && anomalies.every(a => a.sensorCode !== 'VIB' || Math.abs(a.cycle - c) > 25)) {
        anomalies.push({
          id: `ANOM-${unitNumber}-${c}-VIB`,
          cycle: c,
          timestamp: `Cycle ${c} (T-${Math.max(0, maxCycles - c)} CYC)`,
          severity: vibrationG > 1.5 ? 'Critical' : 'Warning',
          sensorCode: 'VIB',
          sensorName: 'Rotor Vibration Amplitude',
          actualValue: vibrationG,
          thresholdValue: 1.2,
          message: `Broadband rotor shaft vibration elevated to ${vibrationG}g.`
        });
      }
    }
  }

  return { telemetry, anomalies };
}

// Compute individual Subsystem Health percentages based on current cycle telemetry
export function computeSubsystemHealth(telemetry: CycleTelemetry, engine: TurbofanEngine): SubsystemHealth {
  const current = telemetry;
  const wear = Math.min(1, Math.max(0, (100 - current.healthIndex) / 100));

  let fan = 100 - wear * 60;
  let lpc = 100 - wear * 70;
  let hpc = 100 - wear * 98;
  let combustor = 100 - wear * 75;
  let hpt = 100 - wear * 95;
  let lpt = 100 - wear * 80;
  let nozzle = 100 - wear * 40;

  if (engine.faultModes.includes('Fan')) {
    fan -= wear * 35;
  }
  if (engine.faultModes.includes('Combustor')) {
    combustor -= wear * 25;
  }

  return {
    fanModule: Math.max(5, Math.round(fan)),
    lpcModule: Math.max(5, Math.round(lpc)),
    hpcModule: Math.max(5, Math.round(hpc)),
    combustorModule: Math.max(5, Math.round(combustor)),
    hptModule: Math.max(5, Math.round(hpt)),
    lptModule: Math.max(5, Math.round(lpt)),
    exhaustNozzle: Math.max(10, Math.round(nozzle)),
  };
}

// Initial predefined Turbofan Engine Fleet (8 realistic units across various C-MAPSS subsets)
export function getInitialFleet(): TurbofanEngine[] {
  const rawEngines = [
    {
      unitNumber: 1,
      serialNumber: 'CFM56-E94821',
      aircraftTail: 'N784AA (B737-800)',
      airline: 'AeroSky Express',
      engineModel: 'CFM56-7B27 High-Bypass Turbofan',
      dataset: 'FD001' as CmapssDatasetId,
      operatingConditions: 'Sea Level / Single Condition',
      faultModes: 'HPC Degradation (Tip Erosion & Seal Leakage)',
      totalCyclesToFail: 192,
      currentCycle: 178, // Critical - RUL 14 cycles!
      totalFlightHours: 8420,
      flightCyclesSinceOverhaul: 178,
      faultType: 'HPC_Degradation' as const
    },
    {
      unitNumber: 2,
      serialNumber: 'CFM56-E94822',
      aircraftTail: 'N784AA (B737-800)',
      airline: 'AeroSky Express',
      engineModel: 'CFM56-7B27 High-Bypass Turbofan',
      dataset: 'FD001' as CmapssDatasetId,
      operatingConditions: 'Sea Level / Single Condition',
      faultModes: 'Nominal Health (Fresh Overhaul Baseline)',
      totalCyclesToFail: 287,
      currentCycle: 42, // Operational - RUL 245 cycles
      totalFlightHours: 1950,
      flightCyclesSinceOverhaul: 42,
      faultType: 'HPC_Degradation' as const
    },
    {
      unitNumber: 3,
      serialNumber: 'GE90-G88410',
      aircraftTail: 'N902DL (B777-200ER)',
      airline: 'Delta Trans-Global',
      engineModel: 'GE90-115B Dual-Rotor Turbofan',
      dataset: 'FD002' as CmapssDatasetId,
      operatingConditions: 'Six Multi-Altitude Conditions',
      faultModes: 'Fan Blade Leading Edge Erosion & FOD Pitting',
      totalCyclesToFail: 245,
      currentCycle: 205, // Warning - RUL 40 cycles
      totalFlightHours: 12480,
      flightCyclesSinceOverhaul: 205,
      faultType: 'Fan_Degradation' as const
    },
    {
      unitNumber: 4,
      serialNumber: 'PW4000-P3012',
      aircraftTail: 'N415UA (B767-300ER)',
      airline: 'United Horizons',
      engineModel: 'PW4062 High-Thrust Turbofan',
      dataset: 'FD003' as CmapssDatasetId,
      operatingConditions: 'Sea Level / 2 Fault Modes',
      faultModes: 'Combustor Thermal Hotspotting & HPT Blade Creep',
      totalCyclesToFail: 210,
      currentCycle: 168, // Warning - RUL 42 cycles
      totalFlightHours: 9810,
      flightCyclesSinceOverhaul: 168,
      faultType: 'Combustor_Thermal' as const
    },
    {
      unitNumber: 5,
      serialNumber: 'TRENT-T1089',
      aircraftTail: 'G-XWBA (A350-900)',
      airline: 'British Atlantic',
      engineModel: 'Trent XWB-84 Three-Shaft Turbofan',
      dataset: 'FD001' as CmapssDatasetId,
      operatingConditions: 'Standard Cruise / Single Condition',
      faultModes: 'Nominal Baseline (High Efficiency)',
      totalCyclesToFail: 320,
      currentCycle: 85, // Operational - RUL 235 cycles
      totalFlightHours: 3740,
      flightCyclesSinceOverhaul: 85,
      faultType: 'HPC_Degradation' as const
    },
    {
      unitNumber: 6,
      serialNumber: 'LEAP-L55210',
      aircraftTail: 'F-HPNX (A321neo)',
      airline: 'Air Europa Line',
      engineModel: 'CFM LEAP-1A26 Ultra-Efficient',
      dataset: 'FD004' as CmapssDatasetId,
      operatingConditions: 'Six Multi-Condition Flight Envelopes',
      faultModes: 'HPT Thermal Barrier Coating (TBC) Spallation',
      totalCyclesToFail: 260,
      currentCycle: 215, // Caution / Warning - RUL 45 cycles
      totalFlightHours: 10320,
      flightCyclesSinceOverhaul: 215,
      faultType: 'HPT_Degradation' as const
    },
    {
      unitNumber: 7,
      serialNumber: 'CFM56-E94998',
      aircraftTail: 'JA812A (B737-800)',
      airline: 'Pacific Airways',
      engineModel: 'CFM56-7B26 High-Bypass Turbofan',
      dataset: 'FD003' as CmapssDatasetId,
      operatingConditions: 'Standard Condition / Multi-Fault',
      faultModes: 'HPC Stator Wear + Fan Blade Imbalance',
      totalCyclesToFail: 185,
      currentCycle: 177, // Critical - RUL 8 cycles!
      totalFlightHours: 7950,
      flightCyclesSinceOverhaul: 177,
      faultType: 'Multi_Mode' as const
    },
    {
      unitNumber: 8,
      serialNumber: 'GE90-G88499',
      aircraftTail: 'VH-VPE (B777-300ER)',
      airline: 'Southern Cross Air',
      engineModel: 'GE90-115B Dual-Rotor Turbofan',
      dataset: 'FD002' as CmapssDatasetId,
      operatingConditions: 'Multi-Altitude Flight Conditions',
      faultModes: 'Nominal Operating Health',
      totalCyclesToFail: 290,
      currentCycle: 110, // Operational - RUL 180 cycles
      totalFlightHours: 5120,
      flightCyclesSinceOverhaul: 110,
      faultType: 'HPC_Degradation' as const
    }
  ];

  return rawEngines.map(raw => {
    const { telemetry, anomalies } = generateEngineTelemetry(
      raw.unitNumber,
      raw.totalCyclesToFail,
      raw.currentCycle,
      raw.faultType,
      raw.dataset
    );

    return {
      id: `engine-${raw.unitNumber}`,
      unitNumber: raw.unitNumber,
      serialNumber: raw.serialNumber,
      aircraftTail: raw.aircraftTail,
      airline: raw.airline,
      engineModel: raw.engineModel,
      dataset: raw.dataset,
      operatingConditions: raw.operatingConditions,
      faultModes: raw.faultModes,
      currentCycle: raw.currentCycle,
      maxHistoricalCycle: raw.totalCyclesToFail,
      projectedFailureCycle: raw.totalCyclesToFail,
      initialHealthIndex: 100,
      totalFlightHours: raw.totalFlightHours,
      flightCyclesSinceOverhaul: raw.flightCyclesSinceOverhaul,
      telemetryHistory: telemetry,
      anomalies
    };
  });
}
