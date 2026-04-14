const axios = require('axios');

/**
 * AI-Based Food Chemical Contamination Detection System
 * IoT SENSOR SIMULATOR (v1.0.0)
 * 
 * This script behaves like a real IoT device with multiple gas sensors.
 * It sends real-time data to the backend API for AI analysis.
 */

const API_URL = 'http://localhost:5000/api/sensors';
const INTERVAL_MS = 3000; // 3 seconds

// Simulation Modes
const MODES = {
  FRESH: 'fresh',
  SPOILED: 'spoiled',
  CONTAMINATED: 'contaminated'
};

let currentMode = MODES.FRESH;

// Thresholds & Base Values
const BASE_VALUES = {
  ammonia: { min: 5, max: 15 },
  methane: { min: 20, max: 50 },
  ethanol: { min: 10, max: 25 },
  hydrogenSulfide: { min: 0.1, max: 2 }
};

const SPOILED_MULTIPLIER = 3;
const CONTAMINATED_MULTIPLIER = 8;

/**
 * Generate a random value within a range
 */
function getRandom(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

/**
 * Generate sensor readings based on current mode
 */
async function generateAndSendReadings() {
  console.log(`\n--- [${new Date().toLocaleTimeString()}] Mode: ${currentMode.toUpperCase()} ---`);
  
  const sensors = ['ammonia', 'methane', 'ethanol', 'hydrogenSulfide'];
  
  for (const type of sensors) {
    let base = BASE_VALUES[type];
    let val;

    if (currentMode === MODES.FRESH) {
      val = getRandom(base.min, base.max);
    } else if (currentMode === MODES.SPOILED) {
      val = getRandom(base.min * SPOILED_MULTIPLIER, base.max * SPOILED_MULTIPLIER);
    } else {
      val = getRandom(base.min * CONTAMINATED_MULTIPLIER, base.max * CONTAMINATED_MULTIPLIER);
    }

    const payload = {
      sensorId: `S-${type.toUpperCase().substring(0, 3)}-001`,
      sensorType: type,
      value: val,
      location: "Storage-Zone-A",
      metadata: {
        deviceModel: "FoodGuard-IoT-v1",
        batteryLevel: 98,
        mode: currentMode
      }
    };

    try {
      const response = await axios.post(API_URL, payload);
      console.log(`✅ [${type}] Sent: ${val} ppm | Status: ${response.data.data.status}`);
    } catch (error) {
      console.error(`❌ [${type}] Error sending data: ${error.message}`);
    }
  }
}

/**
 * Cycle through modes for demo purposes
 */
function cycleModes() {
  setInterval(() => {
    if (currentMode === MODES.FRESH) currentMode = MODES.SPOILED;
    else if (currentMode === MODES.SPOILED) currentMode = MODES.CONTAMINATED;
    else currentMode = MODES.FRESH;
    
    console.log(`\n🔄 SYSTEM ALERT: Switching simulation to ${currentMode.toUpperCase()} logic...`);
  }, 30000); // Change mode every 30 seconds
}

// Start Simulator
console.log('🚀 Starting IoT Sensor Simulator...');
console.log(`📡 Target API: ${API_URL}`);
console.log(`⏱️ Interval: ${INTERVAL_MS}ms`);

setInterval(generateAndSendReadings, INTERVAL_MS);
cycleModes();
