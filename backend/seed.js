const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const SensorData = require('./models/SensorData');
const Analysis = require('./models/Analysis');
const Report = require('./models/Report');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/food-contamination', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await SensorData.deleteMany({});
    await Analysis.deleteMany({});
    await Report.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const users = [
      {
        name: 'John Smith',
        email: 'john@example.com',
        password: 'password123',
        role: 'admin',
        department: 'Food Safety'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        password: 'password123',
        role: 'inspector',
        department: 'Quality Control'
      },
      {
        name: 'Mike Wilson',
        email: 'mike@example.com',
        password: 'password123',
        role: 'inspector',
        department: 'Laboratory'
      },
      {
        name: 'Emily Davis',
        email: 'emily@example.com',
        password: 'password123',
        role: 'viewer',
        department: 'Management'
      }
    ];

    const createdUsers = await User.create(users);
    console.log('👥 Created users:', createdUsers.length);

    // Create sensor data
    const sensorTypes = ['ammonia', 'methane', 'ethanol', 'hydrogenSulfide'];
    const locations = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
    const sensorData = [];

    // Generate sensor data for the last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      for (let hour = 0; hour < 24; hour++) {
        for (const sensorType of sensorTypes) {
          for (const location of locations) {
            const baseValue = {
              ammonia: 20 + Math.random() * 30,
              methane: 80 + Math.random() * 60,
              ethanol: 25 + Math.random() * 30,
              hydrogenSulfide: 2 + Math.random() * 8
            };

            const value = baseValue[sensorType];
            let status = 'normal';
            
            const thresholds = {
              ammonia: { warning: 30, danger: 50 },
              methane: { warning: 100, danger: 150 },
              ethanol: { warning: 40, danger: 60 },
              hydrogenSulfide: { warning: 5, danger: 10 }
            };

            if (value >= thresholds[sensorType].danger) {
              status = 'danger';
            } else if (value >= thresholds[sensorType].warning) {
              status = 'warning';
            }

            sensorData.push({
              sensorId: `SENS${sensorType.slice(0, 3).toUpperCase()}${location.slice(-1)}`,
              sensorType,
              value: Math.round(value * 100) / 100,
              unit: 'ppm',
              status,
              location,
              timestamp: new Date(date.setHours(hour, Math.floor(Math.random() * 60), 0)),
              metadata: {
                temperature: 20 + Math.random() * 10,
                humidity: 40 + Math.random() * 30
              }
            });
          }
        }
      }
    }

    await SensorData.create(sensorData);
    console.log('📊 Created sensor data points:', sensorData.length);

    // Create sample analyses
    const foodTypes = ['Milk', 'Bread', 'Vegetables', 'Fruits', 'Meat', 'Fish', 'Rice', 'Pasta'];
    const sampleSources = ['Local Farm', 'Supermarket', 'Restaurant', 'Food Processing Plant', 'Import'];
    const analyses = [];

    for (let i = 0; i < 50; i++) {
      const sensorValues = {
        ammonia: { value: Math.round((15 + Math.random() * 45) * 100) / 100, unit: 'ppm' },
        methane: { value: Math.round((70 + Math.random() * 90) * 100) / 100, unit: 'ppm' },
        ethanol: { value: Math.round((20 + Math.random() * 40) * 100) / 100, unit: 'ppm' },
        hydrogenSulfide: { value: Math.round((1 + Math.random() * 9) * 100) / 100, unit: 'ppm' }
      };

      // Calculate risk score
      let riskScore = 0;
      const thresholds = {
        ammonia: { safe: 20, moderate: 40, danger: 60 },
        methane: { safe: 80, moderate: 120, danger: 160 },
        ethanol: { safe: 25, moderate: 45, danger: 65 },
        hydrogenSulfide: { safe: 3, moderate: 6, danger: 12 }
      };

      Object.entries(sensorValues).forEach(([chemical, data]) => {
        const value = data.value;
        const threshold = thresholds[chemical];
        if (value > threshold.danger) riskScore += 3;
        else if (value > threshold.moderate) riskScore += 2;
        else if (value > threshold.safe) riskScore += 1;
      });

      let result, confidence, safetyScore, contaminationType, explanation, recommendations;

      if (riskScore >= 6) {
        result = 'dangerous';
        confidence = 85 + Math.random() * 10;
        safetyScore = Math.max(0, 100 - riskScore * 15);
        contaminationType = 'chemical adulteration';
        explanation = 'Dangerous levels of contaminants detected. High chemical concentrations indicate potential adulteration.';
        recommendations = ['Do not consume', 'Report to authorities', 'Quarantine batch'];
      } else if (riskScore >= 3) {
        result = 'moderate';
        confidence = 75 + Math.random() * 15;
        safetyScore = Math.max(20, 100 - riskScore * 12);
        contaminationType = 'possible contamination';
        explanation = 'Moderate contamination levels detected. May indicate early spoilage.';
        recommendations = ['Avoid consumption', 'Additional testing', 'Review storage'];
      } else {
        result = 'safe';
        confidence = 90 + Math.random() * 8;
        safetyScore = Math.min(100, 100 - riskScore * 5);
        contaminationType = 'none detected';
        explanation = 'All parameters within safe limits. Good food quality.';
        recommendations = ['Safe to consume', 'Continue monitoring'];
      }

      analyses.push({
        sampleInfo: {
          foodType: foodTypes[Math.floor(Math.random() * foodTypes.length)],
          sampleSource: sampleSources[Math.floor(Math.random() * sampleSources.length)],
          location: `Location ${Math.floor(Math.random() * 10) + 1}`,
          notes: `Sample ${i + 1} analysis`
        },
        sensorData: sensorValues,
        prediction: {
          result,
          confidence: Math.round(confidence),
          safetyScore: Math.round(safetyScore),
          contaminationType,
          explanation,
          recommendations
        },
        inspector: createdUsers[Math.floor(Math.random() * createdUsers.length)]._id,
        status: 'completed',
        timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      });
    }

    const createdAnalyses = await Analysis.create(analyses);
    console.log('🔬 Created analyses:', createdAnalyses.length);

    // Create reports from analyses
    const reports = [];
    for (let i = 0; i < Math.min(30, createdAnalyses.length); i++) {
      const analysis = createdAnalyses[i];
      reports.push({
        reportId: `RPT${String(i + 1).padStart(3, '0')}`,
        analysisId: analysis._id,
        sampleInfo: analysis.sampleInfo,
        results: analysis.prediction,
        sensorValues: {
          ammonia: analysis.sensorData.ammonia.value,
          methane: analysis.sensorData.methane.value,
          ethanol: analysis.sensorData.ethanol.value,
          hydrogenSulfide: analysis.sensorData.hydrogenSulfide.value
        },
        inspector: {
          name: createdUsers.find(u => u._id.equals(analysis.inspector))?.name || 'Unknown',
          email: createdUsers.find(u => u._id.equals(analysis.inspector))?.email || 'unknown@example.com'
        },
        status: 'generated'
      });
    }

    await Report.create(reports);
    console.log('📄 Created reports:', reports.length);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Created:');
    console.log(`   - ${users.length} users`);
    console.log(`   - ${sensorData.length} sensor data points`);
    console.log(`   - ${analyses.length} analyses`);
    console.log(`   - ${reports.length} reports`);
    console.log('\n🔑 Login credentials:');
    console.log('   Admin: john@example.com / password123');
    console.log('   Inspector: sarah@example.com / password123');
    console.log('   Inspector: mike@example.com / password123');
    console.log('   Viewer: emily@example.com / password123');

  } catch (error) {
    console.error('❌ Seeding error:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seed
seedData();
