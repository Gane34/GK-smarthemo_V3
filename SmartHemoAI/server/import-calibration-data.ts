// Script to import calibration data from JSON file into database
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { storage } from './db-storage';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CalibrationDataPoint {
  id: string;
  trueColorHex: string;
  trueColorName: string;
  lightSource: string;
  lightIntensity: number;
  capturedImage: string;
  detectedColorHex: string;
}

async function importCalibrationData() {
  try {
    console.log('Starting calibration data import...');
    
    // Read the calibration dataset
    const dataPath = join(__dirname, '../attached_assets/calibration_dataset.json');
    const rawData = readFileSync(dataPath, 'utf-8');
    const calibrationData: CalibrationDataPoint[] = JSON.parse(rawData);
    
    console.log(`Found ${calibrationData.length} calibration samples to import`);
    
    // Check if data already exists
    const existingSamples = await storage.getCalibrationSamples();
    
    if (existingSamples.length > 0) {
      console.log(`Database already contains ${existingSamples.length} samples. Skipping import.`);
      console.log('If you want to re-import, clear the database first.');
      return;
    }
    
    // Import each sample
    let imported = 0;
    for (const sample of calibrationData) {
      try {
        await storage.createCalibrationSample({
          trueColorHex: sample.trueColorHex,
          trueColorName: sample.trueColorName,
          lightSource: sample.lightSource,
          lightIntensity: sample.lightIntensity,
          capturedImage: sample.capturedImage,
          detectedColorHex: sample.detectedColorHex
        });
        imported++;
        
        if (imported % 10 === 0) {
          console.log(`Imported ${imported}/${calibrationData.length} samples...`);
        }
      } catch (error) {
        console.error(`Failed to import sample ${sample.id}:`, error);
      }
    }
    
    console.log(`\nSuccessfully imported ${imported} calibration samples!`);
    
    // Calculate and display metrics
    const accuracy = await storage.getCalibrationAccuracy();
    const metrics = await storage.getModelMetrics();
    
    console.log('\n=== Calibration Metrics ===');
    console.log(`Accuracy: ${accuracy}%`);
    console.log(`Precision: ${metrics.precision}%`);
    console.log(`Recall: ${metrics.recall}%`);
    console.log(`F1 Score: ${metrics.f1Score}%`);
    console.log(`MSE: ${metrics.mse}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Failed to import calibration data:', error);
    process.exit(1);
  }
}

// Run the import
importCalibrationData();
