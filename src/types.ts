export type EngineStatus = 'Operational' | 'Warning' | 'Critical';

export type CmapssDatasetId = 'FD001' | 'FD002' | 'FD003' | 'FD004';

export interface SensorMeta {
  id: string;
  code: string;
  name: string;
  unit: string;
  subsystem: 'Fan' | 'LPC' | 'HPC' | 'Combustor' | 'HPT' | 'LPT' | 'Exhaust' | 'Fuel/Oil';
  nominalMin: number;
  nominalMax: number;
  nominalBaseline: number;
  criticalMin?: number;
  criticalMax?: number;
  degradationTrend: 'increasing' | 'decreasing' | 'stable';
  description: string;
  color: string;
}

export interface CycleTelemetry {
  cycle: number;
  // 3 Operational Settings
  setting1: number; // Altitude (kft) or normalized
  setting2: number; // Mach Number
  setting3: number; // TRA (Throttle Resolver Angle)
  // 21 Sensors
  s1: number;  // T2 Total temperature at fan inlet (°R)
  s2: number;  // T24 Total temp at LPC outlet (°R)
  s3: number;  // T30 Total temp at HPC outlet (°R)
  s4: number;  // T50 Total temp at LPT outlet / EGT (°R)
  s5: number;  // P2 Pressure at fan inlet (psia)
  s6: number;  // P15 Total pressure in bypass-duct (psia)
  s7: number;  // P30 Total pressure at HPC outlet (psia)
  s8: number;  // Nf Physical fan speed (rpm)
  s9: number;  // Nc Physical core speed (rpm)
  s10: number; // epr Engine pressure ratio (P50/P2)
  s11: number; // Ps30 Static pressure at HPC outlet (psia)
  s12: number; // phi Ratio of fuel flow to Ps30 (pps/psi)
  s13: number; // NRf Corrected fan speed (rpm)
  s14: number; // NRc Corrected core speed (rpm)
  s15: number; // BPR Bypass Ratio
  s16: number; // farB Burner fuel-air ratio
  s17: number; // htBleed Bleed Enthalpy
  s18: number; // Nf_dmd Demanded fan speed (rpm)
  s19: number; // PCNfR_dmd Demanded corrected fan speed (rpm)
  s20: number; // W31 HPT coolant bleed (lbm/s)
  s21: number; // W32 LPT coolant bleed (lbm/s)
  // Computed Health Metrics
  healthIndex: number; // 0 - 100%
  rulEstimate: number; // Remaining cycles
  egtMarginC: number;  // EGT margin in °C
  vibrationG: number;  // Rotor vibration amplitude (g)
  failureProbability: number; // 0 - 1
}

export interface SubsystemHealth {
  fanModule: number;     // 0 - 100
  lpcModule: number;     // 0 - 100
  hpcModule: number;     // 0 - 100
  combustorModule: number; // 0 - 100
  hptModule: number;     // 0 - 100
  lptModule: number;     // 0 - 100
  exhaustNozzle: number; // 0 - 100
}

export interface AnomalyLog {
  id: string;
  cycle: number;
  timestamp: string;
  severity: 'Info' | 'Warning' | 'Critical';
  sensorCode: string;
  sensorName: string;
  actualValue: number;
  thresholdValue: number;
  message: string;
}

export interface TurbofanEngine {
  id: string;
  unitNumber: number;
  serialNumber: string;
  aircraftTail: string;
  airline: string;
  engineModel: string; // e.g. "CFM56-7B / GE90-115B equivalent"
  dataset: CmapssDatasetId;
  operatingConditions: string;
  faultModes: string;
  currentCycle: number;
  maxHistoricalCycle: number;
  projectedFailureCycle: number;
  initialHealthIndex: number;
  totalFlightHours: number;
  flightCyclesSinceOverhaul: number;
  telemetryHistory: CycleTelemetry[];
  anomalies: AnomalyLog[];
}

export interface AIDiagnosticReport {
  summary: string;
  primaryDegradation: string;
  severity: 'Nominal' | 'Warning' | 'Critical';
  findings: string[];
  recommendedActions: string[];
  dispatchRecommendation: string;
  maintenanceWindowHours: number;
  estimatedCostImpact: string;
}

export interface MaintenanceWorkOrder {
  orderId: string;
  engineId: string;
  aircraftTail: string;
  issuedAt: string;
  priority: 'AOG Emergency (Critical)' | 'Urgent Line Check' | 'Routine Scheduled';
  targetCycle: number;
  technicianName: string;
  mechanicBadge: string;
  tasks: {
    id: string;
    description: string;
    referenceManual: string;
    completed: boolean;
  }[];
  notes: string;
  airworthinessStatus: 'PENDING INSPECTION' | 'RETURN TO SERVICE' | 'GROUNDED (AOG)';
}
