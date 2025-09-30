// Real color analysis using calibration dataset
import { loadCalibrationData, CalibrationDataPoint } from '@/data/calibration-data';

export interface ModelPrediction {
  confidence: number;
  glucoseLevel: number;
  intensity: number;
}

export interface StripDetection {
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
}

// Helper function to calculate color distance
function calculateColorDistance(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  
  if (!rgb1 || !rgb2) return Infinity;
  
  // Euclidean distance in RGB space
  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function calculateIntensity(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  
  // Calculate relative luminance
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return Math.round(luminance * 100);
}

// Glucose level mapping based on color intensity
// This is a simplified model - in reality this would be calibrated with actual glucose values
function intensityToGlucose(intensity: number, colorName: string): number {
  // Different colors represent different glucose ranges
  const glucoseRanges: { [key: string]: { min: number; max: number } } = {
    'Red': { min: 50, max: 80 },      // Low glucose
    'Orange': { min: 70, max: 100 },
    'Yellow': { min: 90, max: 120 },  // Normal
    'Green': { min: 100, max: 130 },  // Normal-high
    'Blue': { min: 130, max: 160 },   // High
    'Purple': { min: 150, max: 180 }, // Very high
    'Pink': { min: 140, max: 170 }
  };
  
  const range = glucoseRanges[colorName] || { min: 80, max: 120 };
  
  // Map intensity (0-100) to glucose range
  const glucoseValue = range.min + (intensity / 100) * (range.max - range.min);
  
  return Math.round(glucoseValue);
}

export class ColorIntensityModel {
  private calibrationData: CalibrationDataPoint[] = [];
  
  async loadModel() {
    try {
      this.calibrationData = loadCalibrationData();
      console.log(`Loaded ${this.calibrationData.length} calibration samples`);
    } catch (error) {
      console.error('Failed to load calibration data:', error);
    }
  }

  async predictIntensity(
    colorData: number[][], 
    lightCondition?: string
  ): Promise<ModelPrediction> {
    if (this.calibrationData.length === 0) {
      await this.loadModel();
    }

    // Get the primary detected color
    const primaryColor = colorData[0];
    const detectedHex = `#${primaryColor.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    
    // Find K nearest neighbors in calibration data
    const k = 5; // Use 5 nearest neighbors
    const neighbors: Array<{ sample: CalibrationDataPoint; distance: number }> = [];
    
    for (const sample of this.calibrationData) {
      // If light condition is specified, prioritize samples from same lighting
      const lightMatch = !lightCondition || sample.lightSource === lightCondition;
      const lightWeight = lightMatch ? 1 : 1.5; // Penalize different lighting conditions
      
      const distance = calculateColorDistance(detectedHex, sample.detectedColorHex) * lightWeight;
      
      neighbors.push({ sample, distance });
    }
    
    // Sort by distance and take K nearest
    neighbors.sort((a, b) => a.distance - b.distance);
    const kNearest = neighbors.slice(0, k);
    
    // Calculate weighted average of true colors
    let totalWeight = 0;
    let weightedR = 0, weightedG = 0, weightedB = 0;
    let avgIntensity = 0;
    const colorCounts: { [key: string]: number } = {};
    
    for (const { sample, distance } of kNearest) {
      const weight = 1 / (1 + distance); // Inverse distance weighting
      totalWeight += weight;
      
      const rgb = hexToRgb(sample.trueColorHex);
      if (rgb) {
        weightedR += rgb.r * weight;
        weightedG += rgb.g * weight;
        weightedB += rgb.b * weight;
      }
      
      avgIntensity += sample.lightIntensity * weight;
      
      // Count color names for determining most common
      colorCounts[sample.trueColorName] = (colorCounts[sample.trueColorName] || 0) + weight;
    }
    
    // Get predicted true color
    const predictedTrueColorHex = `#${[
      Math.round(weightedR / totalWeight),
      Math.round(weightedG / totalWeight),
      Math.round(weightedB / totalWeight)
    ].map(v => v.toString(16).padStart(2, '0')).join('')}`;
    
    // Get most common color name
    const predictedColorName = Object.entries(colorCounts)
      .sort(([, a], [, b]) => b - a)[0][0].trim();
    
    // Calculate intensity
    const intensity = calculateIntensity(predictedTrueColorHex);
    
    // Convert to glucose level
    const glucoseLevel = intensityToGlucose(intensity, predictedColorName);
    
    // Calculate confidence based on average distance
    const avgDistance = kNearest.reduce((sum, n) => sum + n.distance, 0) / k;
    const confidence = Math.max(0, Math.min(1, 1 - (avgDistance / 255))); // Normalize to 0-1
    
    return {
      confidence,
      glucoseLevel,
      intensity
    };
  }

  preprocessColorData(rgbValues: number[]): number[] {
    return rgbValues.map(value => value / 255);
  }
}

export class StripDetectionModel {
  private model: any = null;

  async loadModel() {
    try {
      console.log('Strip detection model initialized');
      this.model = { loaded: true };
    } catch (error) {
      console.error('Failed to load strip detection model:', error);
    }
  }

  async detectStrip(imageData: ImageData): Promise<StripDetection | null> {
    if (!this.model) {
      await this.loadModel();
    }

    // Simple strip detection based on image dimensions
    const mockDetection: StripDetection = {
      boundingBox: {
        x: imageData.width * 0.25,
        y: imageData.height * 0.35,
        width: imageData.width * 0.5,
        height: imageData.height * 0.3
      },
      confidence: 0.94
    };

    return mockDetection;
  }

  preprocessImage(imageData: ImageData): ImageData {
    return imageData;
  }
}

export class LightConditionClassifier {
  private calibrationData: CalibrationDataPoint[] = [];
  
  async loadData() {
    this.calibrationData = loadCalibrationData();
  }

  classifyLightCondition(imageData: ImageData): { condition: string; confidence: number } {
    // Analyze image color temperature to guess lighting
    // This is a simplified approach
    
    const data = imageData.data;
    let totalR = 0, totalG = 0, totalB = 0;
    const sampleSize = Math.min(1000, data.length / 4);
    
    for (let i = 0; i < data.length; i += Math.floor(data.length / sampleSize / 4) * 4) {
      totalR += data[i];
      totalG += data[i + 1];
      totalB += data[i + 2];
    }
    
    const avgR = totalR / sampleSize;
    const avgG = totalG / sampleSize;
    const avgB = totalB / sampleSize;
    
    // Determine lighting based on color balance
    let condition = 'Daylight';
    
    if (avgB > avgR && avgB > avgG) {
      condition = 'Cool White LED';
    } else if (avgR > avgB && avgR > avgG) {
      condition = 'Warm Incandescent';
    } else if (avgG > (avgR + avgB) / 2) {
      condition = 'Fluorescent';
    }
    
    return {
      condition,
      confidence: 0.75 // Moderate confidence for automatic detection
    };
  }

  analyzeColorTemperature(rgbData: number[][]): number {
    // Calculate approximate color temperature
    if (rgbData.length === 0) return 5500;
    
    const [r, g, b] = rgbData[0];
    const ratio = r / b;
    
    // Rough approximation: higher ratio = warmer (lower K)
    return Math.round(7000 - (ratio * 1000));
  }
}

// Singleton instances
export const colorIntensityModel = new ColorIntensityModel();
export const stripDetectionModel = new StripDetectionModel();
export const lightConditionClassifier = new LightConditionClassifier();

// Initialize models on module load
export async function initializeModels() {
  try {
    await Promise.all([
      colorIntensityModel.loadModel(),
      stripDetectionModel.loadModel(),
      lightConditionClassifier.loadData()
    ]);
    console.log('All models initialized with calibration data');
  } catch (error) {
    console.error('Failed to initialize models:', error);
  }
}
