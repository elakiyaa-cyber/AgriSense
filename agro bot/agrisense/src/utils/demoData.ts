import type { Farm, RiskData, WeatherData, Alert, MarketData, TimelineDay } from '../types';

export const demoFarms: Farm[] = [
  { id: '1', name: 'Salem Farm', crop: 'Paddy', location: 'Salem, Tamil Nadu', area: 4.5, soilType: 'Clay', irrigationType: 'Drip', lat: 11.6643, lng: 78.1460, riskScore: 72, growthStage: 'Flowering' },
  { id: '2', name: 'Coimbatore Farm', crop: 'Cotton', location: 'Coimbatore, Tamil Nadu', area: 7.2, soilType: 'Black', irrigationType: 'Sprinkler', lat: 11.0168, lng: 76.9558, riskScore: 45, growthStage: 'Boll Formation' },
  { id: '3', name: 'Erode Farm', crop: 'Maize', location: 'Erode, Tamil Nadu', area: 3.1, soilType: 'Red Loamy', irrigationType: 'Flood', lat: 11.3410, lng: 77.7172, riskScore: 58, growthStage: 'Tasseling' },
  { id: '4', name: 'Madurai Farm', crop: 'Sugarcane', location: 'Madurai, Tamil Nadu', area: 9.8, soilType: 'Alluvial', irrigationType: 'Drip', lat: 9.9252, lng: 78.1198, riskScore: 30, growthStage: 'Grand Growth' },
  { id: '5', name: 'Thanjavur Farm', crop: 'Paddy', location: 'Thanjavur, Tamil Nadu', area: 6.3, soilType: 'Clay Loam', irrigationType: 'Canal', lat: 10.7870, lng: 79.1378, riskScore: 85, growthStage: 'Panicle Initiation' },
];

export const demoRiskData: RiskData = {
  drought: 81,
  flood: 35,
  pest: 62,
  disease: 48,
  weather: 55,
  market: 40,
  overall: 67,
};

export const demoWeather: WeatherData = {
  temperature: 34,
  humidity: 72,
  rainfall: 2.4,
  windSpeed: 18,
  description: 'Partly Cloudy',
  forecast: [
    { day: 'Today', temp: 34, rain: 2, humidity: 72, icon: '⛅' },
    { day: 'Tue', temp: 36, rain: 0, humidity: 65, icon: '☀️' },
    { day: 'Wed', temp: 37, rain: 0, humidity: 60, icon: '☀️' },
    { day: 'Thu', temp: 33, rain: 15, humidity: 82, icon: '🌧️' },
    { day: 'Fri', temp: 30, rain: 28, humidity: 88, icon: '⛈️' },
    { day: 'Sat', temp: 29, rain: 18, humidity: 85, icon: '🌦️' },
    { day: 'Sun', temp: 32, rain: 5, humidity: 74, icon: '⛅' },
  ],
};

export const demoAlerts: Alert[] = [
  { id: '1', type: 'critical', title: 'High Drought Risk', message: 'Salem Farm paddy field shows critical moisture deficit. Soil moisture dropped 18% in 48h. Immediate irrigation required.', farm: 'Salem Farm', timestamp: '2 min ago', read: false, actionLabel: 'View Prediction', actionRoute: '/prediction' },
  { id: '2', type: 'high', title: 'Pest Alert - Stem Borer', message: 'Coimbatore cotton farm shows conditions favorable for stem borer infestation. Humidity >70% sustained for 3 days.', farm: 'Coimbatore Farm', timestamp: '1 hr ago', read: false, actionLabel: 'Pest Control', actionRoute: '/pest-management' },
  { id: '3', type: 'medium', title: 'Market Price Surge', message: 'Paddy prices expected to rise 12% in next 48 hours. Consider delaying sale if storage permits.', farm: 'All Paddy Farms', timestamp: '3 hrs ago', read: true, actionLabel: 'View Market', actionRoute: '/market' },
  { id: '4', type: 'medium', title: 'Rainfall Forecast', message: 'Heavy rainfall expected Thursday-Friday. Ensure drainage channels are clear for Erode farm.', farm: 'Erode Farm', timestamp: '5 hrs ago', read: true, actionLabel: 'Check Weather', actionRoute: '/weather' },
  { id: '5', type: 'low', title: 'Growth Stage Update', message: 'Madurai sugarcane entering grand growth phase. Increase fertilizer application for optimal yield.', farm: 'Madurai Farm', timestamp: '1 day ago', read: true, actionLabel: 'Fertilizer Plan', actionRoute: '/fertilizer' },
];

export const demoMarket: MarketData[] = [
  { crop: 'Paddy', currentPrice: 2180, change: 45, changePercent: 2.1, trend: 'up', forecast: 'Expected to rise 8% this week', bestSellDay: 'Thursday' },
  { crop: 'Cotton', currentPrice: 6850, change: -120, changePercent: -1.7, trend: 'down', forecast: 'Slight correction, stabilize by Friday', bestSellDay: 'Saturday' },
  { crop: 'Maize', currentPrice: 1920, change: 30, changePercent: 1.6, trend: 'up', forecast: 'Steady growth expected', bestSellDay: 'Wednesday' },
  { crop: 'Sugarcane', currentPrice: 340, change: 0, changePercent: 0, trend: 'stable', forecast: 'MSP protected, stable pricing', bestSellDay: 'Any Day' },
  { crop: 'Groundnut', currentPrice: 5200, change: 180, changePercent: 3.6, trend: 'up', forecast: 'Export demand driving prices up', bestSellDay: 'Friday' },
  { crop: 'Wheat', currentPrice: 2350, change: -25, changePercent: -1.1, trend: 'down', forecast: 'Post-harvest surplus, mild dip', bestSellDay: 'Next Week' },
];

export const demoTimeline: TimelineDay[] = [
  { day: 'Today', date: 'Sep 25', risk: 'low', riskType: 'Low Risk', score: 28, recommendation: 'Normal irrigation. Monitor soil moisture.' },
  { day: 'Tomorrow', date: 'Sep 26', risk: 'moderate', riskType: 'Moderate Heat', score: 52, recommendation: 'Increase irrigation frequency due to temperature rise.' },
  { day: 'Day 3', date: 'Sep 27', risk: 'high', riskType: 'High Drought', score: 81, recommendation: 'Critical: Irrigate western section. Soil moisture critical.' },
  { day: 'Day 4', date: 'Sep 28', risk: 'high', riskType: 'Drought Continues', score: 76, recommendation: 'Continue irrigation. Mulching recommended.' },
  { day: 'Day 5', date: 'Sep 29', risk: 'moderate', riskType: 'Pest Risk', score: 61, recommendation: 'Inspect for stem borer. Apply neem oil preventively.' },
  { day: 'Day 6', date: 'Sep 30', risk: 'low', riskType: 'Rain Relief', score: 30, recommendation: 'Expected rainfall. Reduce irrigation schedule.' },
  { day: 'Day 7', date: 'Oct 1', risk: 'low', riskType: 'Recovery', score: 22, recommendation: 'Good growing conditions. Continue monitoring.' },
];

export const riskTrendData = [
  { date: 'Sep 19', drought: 45, flood: 20, pest: 30, disease: 25 },
  { date: 'Sep 20', drought: 52, flood: 18, pest: 35, disease: 28 },
  { date: 'Sep 21', drought: 60, flood: 22, pest: 40, disease: 32 },
  { date: 'Sep 22', drought: 68, flood: 28, pest: 45, disease: 38 },
  { date: 'Sep 23', drought: 72, flood: 30, pest: 55, disease: 42 },
  { date: 'Sep 24', drought: 78, flood: 33, pest: 60, disease: 45 },
  { date: 'Sep 25', drought: 81, flood: 35, pest: 62, disease: 48 },
];

export const soilMoistureData = [
  { time: '6AM', moisture: 68 },
  { time: '9AM', moisture: 64 },
  { time: '12PM', moisture: 58 },
  { time: '3PM', moisture: 51 },
  { time: '6PM', moisture: 47 },
  { time: '9PM', moisture: 45 },
  { time: 'Now', moisture: 42 },
];
