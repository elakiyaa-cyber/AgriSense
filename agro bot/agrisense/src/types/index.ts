export interface Farm {
  id: string;
  name: string;
  ownerName?: string;
  crop: string;
  location: string;
  state?: string;
  district?: string;
  village?: string;
  area: number;
  areaUnit?: 'acres' | 'hectares';
  soilType: string;
  soilPH?: number;
  irrigationType: string;
  irrigationSource?: string;
  lat: number;
  lng: number;
  riskScore: number;
  growthStage: string;
  plantingDate?: string;
  expectedHarvestDate?: string;
  boundary?: Array<{ lat: number; lng: number }>;
  isCustom?: boolean; // user-added farms
  createdAt?: string;
}

export interface RiskData {
  drought: number;
  flood: number;
  pest: number;
  disease: number;
  weather: number;
  market: number;
  overall: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
  forecast: ForecastDay[];
}

export interface ForecastDay {
  day: string;
  temp: number;
  rain: number;
  humidity: number;
  icon: string;
}

export interface Alert {
  id: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  message: string;
  farm: string;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionRoute?: string;
}

export interface MarketData {
  crop: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  forecast: string;
  bestSellDay: string;
}

export interface TimelineDay {
  day: string;
  date: string;
  risk: 'low' | 'moderate' | 'high' | 'critical';
  riskType: string;
  score: number;
  recommendation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export interface PredictionResult {
  riskType: string;
  probability: number;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  reasons: string[];
  recommendations: string[];
}

export interface DiseaseScan {
  id: string;
  farmId: string;
  farmName: string;
  disease: string;
  pathogen: string;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  imageUrl: string | null;
  scannedAt: string;
  treated: boolean;
}

export interface FarmerProfile {
  name: string;
  phone: string;
  email: string;
  state: string;
  district: string;
  language: string;
  notifications: {
    push: boolean;
    sms: boolean;
    whatsapp: boolean;
  };
  joinedAt: string;
}
