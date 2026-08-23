import { CycleTelemetry } from '../types';

export interface PredictionRequestBody {
  op_setting_1: number;
  op_setting_2: number;
  op_setting_3: number;
  sensor_2: number;
  sensor_3: number;
  sensor_4: number;
  sensor_7: number;
  sensor_8: number;
  sensor_9: number;
  sensor_11: number;
  sensor_12: number;
  sensor_13: number;
  sensor_14: number;
  sensor_15: number;
  sensor_17: number;
  sensor_20: number;
  sensor_21: number;
}

export interface PredictionResponse {
  predicted_rul: number;
  alert: boolean;
  alert_threshold: number;
}

export interface BackendApiStatus {
  endpoint: string;
  isConnected: boolean;
  isPredicting: boolean;
  lastResponse?: PredictionResponse;
  lastLatencyMs?: number;
  error?: string | null;
  lastPredictedAt?: string;
}

/**
 * Builds the exact 17-feature telemetry payload specified for the turbofan RUL model.
 */
export function buildPredictionPayload(telemetry: CycleTelemetry): PredictionRequestBody {
  return {
    op_setting_1: Number(telemetry.setting1),
    op_setting_2: Number(telemetry.setting2),
    op_setting_3: Number(telemetry.setting3),
    sensor_2: Number(telemetry.s2),
    sensor_3: Number(telemetry.s3),
    sensor_4: Number(telemetry.s4),
    sensor_7: Number(telemetry.s7),
    sensor_8: Number(telemetry.s8),
    sensor_9: Number(telemetry.s9),
    sensor_11: Number(telemetry.s11),
    sensor_12: Number(telemetry.s12),
    sensor_13: Number(telemetry.s13),
    sensor_14: Number(telemetry.s14),
    sensor_15: Number(telemetry.s15),
    sensor_17: Number(telemetry.s17),
    sensor_20: Number(telemetry.s20),
    sensor_21: Number(telemetry.s21),
  };
}

/**
 * Primary function that calls the ML backend endpoint via POST http://127.0.0.1:8000/predict
 * Uses fetch() with method POST and Content-Type: application/json header as required.
 */
export async function fetchRULPrediction(
  telemetry: CycleTelemetry,
  endpointUrl: string = 'http://127.0.0.1:8000/predict'
): Promise<PredictionResponse> {
  const payload = buildPredictionPayload(telemetry);

  const response = await fetch(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Backend API returned HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  
  if (typeof data.predicted_rul !== 'number') {
    throw new Error('Invalid response structure: predicted_rul number is required');
  }

  return {
    predicted_rul: Math.round(data.predicted_rul * 10) / 10,
    alert: Boolean(data.alert),
    alert_threshold: typeof data.alert_threshold === 'number' ? data.alert_threshold : 30,
  };
}
