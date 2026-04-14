# AI-Based Food Chemical Contamination Detection System - Frontend

A modern, futuristic React frontend for an AI-powered food contamination detection system that integrates IoT sensor data, deep learning predictions, and food safety analytics.

## 🚀 Features

### 🎯 Core Functionality
- **Real-time IoT Sensor Monitoring** - Live data from ammonia, methane, ethanol, and hydrogen sulfide sensors
- **AI Contamination Prediction** - Deep learning-powered safety analysis with confidence scores
- **Interactive Data Visualization** - Advanced charts and analytics using Recharts
- **Smart Alert System** - Real-time notifications for contamination events
- **Comprehensive Reporting** - Historical data analysis and export capabilities

### 📱 Pages & Components

#### 🏠 Dashboard
- Live sensor monitoring with animated cards
- AI prediction panel with risk indicators
- Real-time chemical trend graphs
- Smart alerts panel
- System overview statistics

#### 🔬 Scan Food
- Food sample input form
- Live sensor data display during scanning
- AI analysis with animated scanning effects
- Detailed contamination results
- Safety recommendations

#### 📊 Reports
- Advanced filtering and search
- Contamination history table
- Trend analysis charts
- PDF/CSV export functionality
- Data visualization

#### ⚙️ Admin Panel
- System overview with real-time stats
- IoT sensor device monitoring
- AI model control and retraining
- User management
- Alert management

### 🎨 Design Features
- **Glassmorphism UI** - Modern frosted glass effects
- **Animated Components** - Smooth transitions and micro-interactions
- **Responsive Design** - Works seamlessly on all devices
- **Dark Theme** - Easy on the eyes for extended monitoring
- **Real-time Updates** - Live data streaming animations

## 🛠️ Technology Stack

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS + Custom animations
- **Icons**: Lucide React
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Routing**: React Router DOM
- **State Management**: React Hooks

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend Integration
The frontend is configured to connect to a backend API running on `localhost:5000`. Update the `VITE_API_URL` environment variable to match your backend server.

## 📱 Usage

### Navigation
- **Dashboard** - Real-time monitoring overview
- **Scan Food** - Test new food samples
- **Reports** - View historical data and analytics
- **Admin Panel** - System administration (admin access required)

### Key Features
1. **Live Monitoring** - Watch sensor data update in real-time
2. **Sample Scanning** - Submit food samples for AI analysis
3. **Data Export** - Download reports in PDF or CSV format
4. **Alert Management** - Monitor and resolve system alerts
5. **User Administration** - Add/remove system users

## 🎯 Mock Data

The frontend includes comprehensive mock data for demonstration purposes:
- Simulated sensor readings with realistic variations
- Sample analysis results with different contamination levels
- Historical reports and analytics
- User and system statistics

## 🔌 API Integration

### Available Endpoints
```javascript
// Sensor APIs
GET /api/sensors
GET /api/sensors/:id
PUT /api/sensors/:id

// Analysis APIs
POST /api/analyze
GET /api/analyze/history
GET /api/analyze/:id

// Reports APIs
GET /api/reports
GET /api/reports/download

// Admin APIs
GET /api/admin/stats
GET /api/admin/users
POST /api/admin/retrain-model
```

## 🎨 Customization

### Theming
The application uses Tailwind CSS with custom configurations:
- Custom color schemes for risk levels
- Glassmorphism effects
- Animated gradients
- Custom animations and transitions

### Component Structure
```
src/
├── components/
│   ├── SensorCard.jsx      # Reusable sensor display
│   ├── RiskIndicator.jsx   # Risk level visualization
│   └── Charts.jsx          # Data visualization
├── pages/
│   ├── Dashboard.jsx       # Main monitoring dashboard
│   ├── ScanFood.jsx        # Food scanning interface
│   ├── Reports.jsx         # Historical reports
│   └── AdminPanel.jsx      # Admin control panel
└── services/
    └── api.js              # API service layer
```

## 🚀 Build & Deploy

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🐛 Troubleshooting

### Common Issues

1. **Dependencies not found**
   ```bash
   npm install --force
   ```

2. **Port already in use**
   ```bash
   npm run dev -- --port 3000
   ```

3. **API connection issues**
   - Check backend server is running
   - Verify environment variables
   - Check CORS settings on backend

---

**Built with ❤️ for food safety and public health**
