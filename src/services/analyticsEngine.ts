export interface UsageData {
  energy_usage: number;
  water_usage: number;
  household_size?: number;
  timestamp: Date;
}

export interface PredictionResult {
  predicted_energy: number;
  predicted_water: number;
  predicted_cost: number;
  wastage: {
    energy: number;
    water: number;
    percentage: number;
  };
  savings_potential: number;
  confidence: number;
}

export class AnalyticsEngine {
  private readonly ENERGY_RATE = 8;
  private readonly WATER_RATE = 0.05;
  
  private readonly BENCHMARKS = {
    energy: { low: 100, medium: 150, high: 200 },
    water: { low: 2500, medium: 3500, high: 5000 }
  };

  calculatePrediction(
    historicalData: UsageData[],
    currentUsage: UsageData,
    weatherFactor: number = 1.0
  ): PredictionResult {
    const trend = this.calculateTrend(historicalData);
    const seasonalFactor = this.getSeasonalFactor();
    
    const predictedEnergy = currentUsage.energy_usage * trend.energy * seasonalFactor * weatherFactor;
    const predictedWater = currentUsage.water_usage * trend.water * seasonalFactor;
    
    const householdSize = currentUsage.household_size || 4;
    const energyBenchmark = this.BENCHMARKS.energy.medium * householdSize;
    const waterBenchmark = this.BENCHMARKS.water.medium * householdSize;
    
    const energyWastage = Math.max(0, predictedEnergy - energyBenchmark);
    const waterWastage = Math.max(0, predictedWater - waterBenchmark);
    
    const totalWastage = energyWastage + waterWastage;
    const totalUsage = predictedEnergy + predictedWater;
    const wastagePercentage = (totalWastage / totalUsage) * 100;
    
    const predictedCost = (predictedEnergy * this.ENERGY_RATE) + (predictedWater * this.WATER_RATE);
    const savingsPotential = (energyWastage * this.ENERGY_RATE) + (waterWastage * this.WATER_RATE);
    
    const confidence = this.calculateConfidence(historicalData);
    
    return {
      predicted_energy: Math.round(predictedEnergy),
      predicted_water: Math.round(predictedWater),
      predicted_cost: Math.round(predictedCost),
      wastage: {
        energy: Math.round(energyWastage),
        water: Math.round(waterWastage),
        percentage: Math.round(wastagePercentage)
      },
      savings_potential: Math.round(savingsPotential),
      confidence: Math.round(confidence)
    };
  }

  private calculateTrend(data: UsageData[]): { energy: number; water: number } {
    if (data.length < 7) return { energy: 1.0, water: 1.0 };
    
    const recent = data.slice(0, 7);
    const older = data.slice(7, 14);
    
    const recentEnergyAvg = recent.reduce((sum, d) => sum + d.energy_usage, 0) / recent.length;
    const olderEnergyAvg = older.reduce((sum, d) => sum + d.energy_usage, 0) / older.length;
    
    const recentWaterAvg = recent.reduce((sum, d) => sum + d.water_usage, 0) / recent.length;
    const olderWaterAvg = older.reduce((sum, d) => sum + d.water_usage, 0) / older.length;
    
    return {
      energy: olderEnergyAvg > 0 ? recentEnergyAvg / olderEnergyAvg : 1.0,
      water: olderWaterAvg > 0 ? recentWaterAvg / olderWaterAvg : 1.0
    };
  }

  private getSeasonalFactor(): number {
    const month = new Date().getMonth();
    if (month >= 5 && month <= 7) return 1.15; // summer
    if (month >= 11 || month <= 1) return 1.25; // winter
    return 0.95; // spring/fall
  }

  private calculateConfidence(data: UsageData[]): number {
    const dataPoints = data.length;
    const baseConfidence = Math.min(100, (dataPoints / 30) * 100);
    
    if (dataPoints < 7) return baseConfidence * 0.7;
    
    const recent = data.slice(0, 7);
    const energyStdDev = this.standardDeviation(recent.map(d => d.energy_usage));
    const energyAvg = recent.reduce((sum, d) => sum + d.energy_usage, 0) / recent.length;
    
    const energyCV = energyStdDev / energyAvg;
    const consistencyFactor = 1 - Math.min(0.5, energyCV);
    
    return baseConfidence * consistencyFactor;
  }

  private standardDeviation(values: number[]): number {
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squareDiffs = values.map(val => Math.pow(val - avg, 2));
    const avgSquareDiff = squareDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(avgSquareDiff);
  }

  generateRecommendations(prediction: PredictionResult): string[] {
    const recommendations: string[] = [];
    
    if (prediction.wastage.energy > 50) {
      recommendations.push('High energy wastage detected. Consider upgrading to energy-efficient appliances.');
    }
    
    if (prediction.wastage.water > 500) {
      recommendations.push('Significant water wastage. Check for leaks and install water-saving fixtures.');
    }
    
    if (prediction.wastage.percentage > 30) {
      recommendations.push(`Potential monthly savings: ₹${prediction.savings_potential}`);
    }
    
    if (prediction.confidence < 70) {
      recommendations.push('Collect more data for accurate predictions. Continue tracking for 2-3 weeks.');
    }
    
    return recommendations;
  }
}

export const analyticsEngine = new AnalyticsEngine();
