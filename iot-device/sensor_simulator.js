const http = require('http');

/**
 * AI-Based Food Chemical Contamination Detection System
 * IoT SENSOR SIMULATOR (v1.1.0) - ZERO DEPENDENCY VERSION
 * 
 * This script behaves like a real IoT device with multiple gas sensors.
 * It sends real-time data to the backend API for AI analysis.
 * 
 * NOTE: Rewritten to use native Node.js 'http' module to eliminate 'axios' dependency.
 */

const API_URL = 'http://localhost:5000/api/sensors';
const HOST = 'localhost';
const PORT = 5000;
const PATH = '/api/sensors';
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
 * Helper to perform HTTP POST without dependencies
 */
function postData(data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: HOST,
      port: PORT,
      path: PATH,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve({ body });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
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
      const result = await postData(payload);
      const status = result?.data?.status || 'Sent';
      console.log(`✅ [${type}] Sent: ${val} ppm | Status: ${status}`);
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
console.log('🚀 Starting IoT Sensor Simulator (Zero-Dependency v1.1.0)...');
console.log(`📡 Target API: ${API_URL}`);
console.log(`⏱️ Interval: ${INTERVAL_MS}ms`);

setInterval(generateAndSendReadings, INTERVAL_MS);
cycleModes();
