export interface AnomalyResult {
  isAnomaly: boolean;
  severity: 'low' | 'medium' | 'high';
  message: string;
  deviation: number;
}

export function detectAnomalies(
  currentValue: number,
  historicalData: number[],
  threshold: number = 2
): AnomalyResult {
  if (historicalData.length < 7) {
    return {
      isAnomaly: false,
      severity: 'low',
      message: 'Insufficient data for anomaly detection',
      deviation: 0
    };
  }
  
  const mean = historicalData.reduce((sum, val) => sum + val, 0) / historicalData.length;
  const variance = historicalData.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historicalData.length;
  const stdDev = Math.sqrt(variance);
  
  const zScore = (currentValue - mean) / stdDev;
  const deviation = Math.abs(zScore);
  
  const isAnomaly = deviation > threshold;
  
  let severity: 'low' | 'medium' | 'high' = 'low';
  if (deviation > 3) severity = 'high';
  else if (deviation > 2.5) severity = 'medium';
  
  const message = isAnomaly
    ? `Unusual ${zScore > 0 ? 'increase' : 'decrease'} detected (${(deviation * 100).toFixed(0)}% deviation)`
    : 'Usage within normal range';
  
  return {
    isAnomaly,
    severity,
    message,
    deviation: Math.round(deviation * 100) / 100
  };
}
