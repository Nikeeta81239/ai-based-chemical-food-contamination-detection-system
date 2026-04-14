# AI-Based Food Chemical Contamination Detection System - Backend

A comprehensive Node.js/Express backend API for the AI-powered food contamination detection system, featuring real-time IoT sensor monitoring, machine learning predictions, and comprehensive reporting.

## 🚀 Features

### 🎯 Core APIs
- **Sensor Management** - Real-time IoT sensor data collection and monitoring
- **AI Analysis** - Machine learning-powered contamination prediction
- **Reporting System** - Comprehensive reports with PDF/CSV export
- **User Management** - Role-based authentication and authorization
- **Admin Panel** - System administration and monitoring
- **Real-time Updates** - WebSocket integration for live data

### 📡 API Endpoints

#### **Authentication**
```
POST /api/auth/login          - User login
POST /api/auth/register       - User registration
POST /api/auth/logout         - User logout
GET  /api/auth/me            - Get current user
PUT  /api/auth/change-password - Change password
POST /api/auth/refresh       - Refresh token
```

#### **Sensors**
```
GET    /api/sensors           - Get all sensors
GET    /api/sensors/:id       - Get specific sensor data
PUT    /api/sensors/:id       - Update sensor
POST   /api/sensors           - Add sensor reading
GET    /api/sensors/stats/summary - Get sensor statistics
```

#### **Analysis**
```
POST   /api/analyze           - Analyze food sample
GET    /api/analyze/history   - Get analysis history
GET    /api/analyze/:id       - Get specific analysis
GET    /api/analyze/stats/summary - Get analysis statistics
GET    /api/analyze/stats/food-types - Get food type distribution
```

#### **Reports**
```
GET    /api/reports           - Get reports with filtering
POST   /api/reports/generate  - Generate report
GET    /api/reports/download  - Download reports (PDF/CSV)
GET    /api/reports/:id       - Get specific report
PUT    /api/reports/:id/status - Update report status
```

#### **Admin**
```
GET    /api/admin/stats       - Get system statistics
GET    /api/admin/users       - Get all users
POST   /api/admin/users       - Add new user
PUT    /api/admin/users/:id   - Update user
DELETE /api/admin/users/:id   - Delete user
GET    /api/admin/alerts      - Get system alerts
POST   /api/admin/notifications - Send notification
POST   /api/admin/retrain-model - Retrain AI model
GET    /api/admin/health      - System health check
```

## 🛠️ Technology Stack

- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO
- **File Processing**: PDFKit, CSV-Writer
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator
- **Logging**: Morgan

## 📦 Installation

### Prerequisites
- Node.js 16+ 
- MongoDB 4.4+
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/food-contamination
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod
   ```

5. **Seed the database**
   ```bash
   node seed.js
   ```

6. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 🗄️ Database Schema

### **Users Collection**
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  role: ['admin', 'inspector', 'viewer'],
  department: String,
  permissions: Object,
  isActive: Boolean,
  lastLogin: Date,
  loginCount: Number
}
```

### **SensorData Collection**
```javascript
{
  sensorId: String,
  sensorType: ['ammonia', 'methane', 'ethanol', 'hydrogenSulfide'],
  value: Number,
  unit: String,
  status: ['normal', 'warning', 'danger'],
  location: String,
  timestamp: Date,
  metadata: Object
}
```

### **Analysis Collection**
```javascript
{
  sampleInfo: {
    foodType: String,
    sampleSource: String,
    location: String,
    notes: String
  },
  sensorData: Object,
  prediction: {
    result: ['safe', 'moderate', 'dangerous'],
    confidence: Number,
    safetyScore: Number,
    contaminationType: String,
    explanation: String,
    recommendations: Array
  },
  inspector: ObjectId,
  status: ['pending', 'processing', 'completed', 'failed'],
  timestamp: Date
}
```

### **Reports Collection**
```javascript
{
  reportId: String (auto-generated),
  analysisId: ObjectId,
  sampleInfo: Object,
  results: Object,
  sensorValues: Object,
  inspector: Object,
  status: ['generated', 'reviewed', 'approved'],
  generatedAt: Date,
  reviewedAt: Date,
  approvedAt: Date
}
```

## 🔌 Real-time Features

### **Socket.IO Events**
- `join-sensor-room` - Join sensor update room
- `new-sensor-data` - New sensor reading
- `sensor-status-update` - Sensor status change
- `analysis-completed` - AI analysis finished
- `system-notification` - System notifications
- `model-retrained` - Model retraining complete

### **WebSocket Connection**
```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:5000');

socket.on('new-sensor-data', (data) => {
  console.log('New sensor data:', data);
});
```

## 🔐 Authentication

### **JWT Token Structure**
```javascript
{
  userId: ObjectId,
  email: String,
  role: String,
  iat: Number,
  exp: Number
}
```

### **Authorization Headers**
```javascript
headers: {
  'Authorization': 'Bearer <jwt-token>'
}
```

### **Role-based Permissions**
- **Admin**: Full access to all features
- **Inspector**: Can analyze samples and view reports
- **Viewer**: Read-only access to reports

## 📊 AI Analysis Algorithm

The backend includes a sophisticated AI analysis algorithm that:

1. **Multi-factor Analysis** - Evaluates all sensor readings simultaneously
2. **Dynamic Thresholding** - Adapts thresholds based on food type
3. **Risk Scoring** - Calculates comprehensive risk scores
4. **Confidence Levels** - Provides prediction confidence metrics
5. **Smart Recommendations** - Generates context-aware recommendations

### **Risk Calculation**
```javascript
riskScore = Σ(individualSensorRisks)
prediction = riskScore >= 6 ? 'dangerous' : 
            riskScore >= 3 ? 'moderate' : 'safe'
```

## 📈 Monitoring & Analytics

### **System Statistics**
- Total samples analyzed
- Contamination detection rates
- Sensor health monitoring
- User activity tracking
- Model performance metrics

### **Real-time Monitoring**
- Live sensor data streaming
- Alert system for dangerous readings
- System health checks
- Performance monitoring

## 🔧 API Usage Examples

### **Analyze Food Sample**
```javascript
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({
    sampleInfo: {
      foodType: 'Milk',
      sampleSource: 'Local Farm',
      location: 'Warehouse A'
    },
    sensorData: {
      ammonia: 25.5,
      methane: 95.2,
      ethanol: 30.1,
      hydrogenSulfide: 4.3
    },
    inspector: {
      name: 'John Smith',
      email: 'john@example.com'
    }
  })
});
```

### **Get Real-time Sensor Data**
```javascript
const socket = io('http://localhost:5000');
socket.emit('join-sensor-room');

socket.on('new-sensor-data', (data) => {
  console.log('Sensor update:', data);
  // Update UI in real-time
});
```

## 🚨 Error Handling

### **Standard Error Response**
```javascript
{
  success: false,
  message: "Error description",
  ...(development && { stack: "Error stack trace" })
}
```

### **HTTP Status Codes**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## 🧪 Testing

### **Run Tests**
```bash
npm test
```

### **Test Coverage**
- API endpoint testing
- Database operations
- Authentication flows
- Error handling

## 📝 Logging

### **Log Levels**
- `error` - Error messages
- `warn` - Warning messages
- `info` - General information
- `debug` - Debug information

### **Log Format**
```javascript
:method :url :status :response-time ms - :remote-addr
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt for password security
- **Rate Limiting** - Prevent API abuse
- **CORS Protection** - Cross-origin security
- **Helmet.js** - Security headers
- **Input Validation** - Request sanitization
- **SQL Injection Prevention** - MongoDB sanitization

## 🚀 Deployment

### **Production Environment**
```bash
# Set production environment
export NODE_ENV=production

# Start production server
npm start
```

### **Docker Deployment**
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### **Environment Variables**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-secret
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation
- Review the error logs
- Contact the development team

---

**Built with ❤️ for food safety and public health**
