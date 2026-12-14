/**
 * Enhanced Disease Detection Pro
 * Advanced AI-powered disease scanning with drag & drop, camera capture, and detailed analysis
 */
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Camera, Scan, Target, Brain, AlertTriangle,
  CheckCircle, Eye, RefreshCw, Zap, Leaf,
  Shield, Clock, TrendingUp, Plus
} from 'lucide-react';
import Card from './Card';
import { useState, useCallback } from 'react';

// ── Mock Analysis Data ─────────────────────────────────────────────────────

const mockAnalysisResult = {
  disease: {
    name: 'Rice Blast',
    scientificName: 'Pyricularia oryzae',
    confidence: 92.5,
    severity: 'Moderate',
    affectedArea: 35,
    riskLevel: 'high'
  },
  symptoms: [
    'Diamond-shaped lesions on leaves',
    'Brown to gray spots with darker borders',
    'Lesions may have a yellow halo',
    'Potential for rapid spread in humid conditions'
  ],
  treatment: {
    organic: {
      immediate: [
        'Apply neem oil spray (2-3% concentration)',
        'Use Trichoderma-based bio-fungicide',
        'Improve air circulation in crop canopy'
      ],
      preventive: [
        'Resistant variety selection for next season',
        'Balanced nutrition (avoid excess nitrogen)',
        'Proper spacing between plants'
      ]
    },
    chemical: {
      immediate: [
        'Propiconazole 25% EC @ 1ml/liter',
        'Tricyclazole 75% WP @ 0.6g/liter',
        'Spray during cooler hours (early morning/evening)'
      ],
      schedule: [
        'First spray: Immediately',
        'Second spray: 10-12 days later',
        'Third spray: If symptoms persist'
      ]
    }
  },
  prevention: [
    'Monitor weather conditions (high humidity risk)',
    'Use blast-resistant varieties',
    'Avoid overhead irrigation',
    'Maintain proper plant spacing',
    'Apply silicon fertilizer for plant resistance'
  ],
  economicImpact: {
    potentialLoss: 15000,
    treatmentCost: 800,
    preventionCost: 400
  }
};

interface ScanResult {
  id: string;
  image: string;
  timestamp: Date;
  disease: string;
  confidence: number;
  severity: string;
}

// ── Components ─────────────────────────────────────────────────────────────

function UploadZone({ onFileUpload, isScanning }: { 
  onFileUpload: (file: File) => void;
  isScanning: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      onFileUpload(imageFile);
    }
  }, [onFileUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  }, [onFileUpload]);

  return (
    <Card>
      <div className="text-center">
        <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4">Disease Detection Scanner</h3>
        
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
            isDragging
              ? 'border-[var(--green-primary)] bg-[var(--green-light)]'
              : isScanning
                ? 'border-blue-400 bg-blue-50'
                : 'border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)]/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isScanning ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 mx-auto mb-4"
            >
              <Scan size={64} className="text-blue-500" />
            </motion.div>
          ) : (
            <Upload size={48} className={`mx-auto mb-4 ${
              isDragging ? 'text-[var(--green-primary)]' : 'text-[var(--text-light)]'
            }`} />
          )}
          
          {isScanning ? (
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">AI Analysis in Progress</p>
              <p className="text-xs text-blue-500">Scanning image for disease indicators...</p>
              <div className="mt-4 w-32 h-2 bg-blue-200 rounded-full overflow-hidden mx-auto">
                <motion.div
                  className="h-full bg-blue-500 rounded-full"
                  animate={{ width: ['0%', '100%'] }}
                  transition={{ duration: 3, ease: 'easeInOut' }}
                />
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-[var(--text-dark)] mb-2">
                Drag & drop your plant image here
              </p>
              <p className="text-xs text-[var(--text-light)] mb-4">
                Supports JPG, PNG, HEIC • Max 10MB
              </p>
              
              <div className="flex items-center justify-center gap-3">
                <label className="btn-primary cursor-pointer">
                  <Upload size={16} />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
                
                <button className="btn-outline">
                  <Camera size={16} />
                  Take Photo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function ScanningAnimation() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
    >
      <Card className="max-w-md w-full mx-4" padding="lg">
        <div className="text-center">
          <motion.div
            animate={{ 
              rotate: [0, 360],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              rotate: { duration: 2, repeat: Infinity, ease: 'linear' },
              scale: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="w-20 h-20 mx-auto mb-6 relative"
          >
            <div className="absolute inset-0 rounded-full border-4 border-[var(--green-primary)] border-t-transparent" />
            <Brain size={40} className="absolute inset-0 m-auto text-[var(--green-primary)]" />
          </motion.div>
          
          <h3 className="text-lg font-bold text-[var(--text-dark)] mb-2">AI Analysis Running</h3>
          <p className="text-sm text-[var(--text-mid)] mb-4">
            Analyzing plant image with deep learning models...
          </p>
          
          <div className="space-y-2 text-xs text-[var(--text-light)]">
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-between"
            >
              <span>Preprocessing image</span>
              <CheckCircle size={12} className="text-green-500" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 }}
              className="flex items-center justify-between"
            >
              <span>Feature extraction</span>
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                <RefreshCw size={12} className="text-blue-500" />
              </motion.div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="flex items-center justify-between"
            >
              <span>Disease classification</span>
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                <RefreshCw size={12} className="text-blue-500" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function AnalysisResults({ result, onNewScan }: { 
  result: typeof mockAnalysisResult;
  onNewScan: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'organic' | 'chemical'>('organic');
  
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'severe': return '#DC2626';
      case 'moderate': return '#D97706';
      case 'mild': return '#CA8A04';
      default: return '#16A34A';
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Results Header */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -translate-y-6 translate-x-6" />
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle size={24} className="text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--text-dark)]">{result.disease.name} Detected</h3>
              <p className="text-sm text-[var(--text-light)]">{result.disease.scientificName}</p>
            </div>
          </div>
          <button
            onClick={onNewScan}
            className="btn-outline"
          >
            <Plus size={16} />
            New Scan
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 rounded-xl bg-[var(--bg)]">
            <div className="text-2xl font-black text-red-600" style={{ fontFamily: 'Manrope' }}>
              {result.disease.confidence}%
            </div>
            <div className="text-xs text-[var(--text-light)]">Confidence</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-[var(--bg)]">
            <div 
              className="text-2xl font-black" 
              style={{ 
                fontFamily: 'Manrope',
                color: getSeverityColor(result.disease.severity)
              }}
            >
              {result.disease.severity}
            </div>
            <div className="text-xs text-[var(--text-light)]">Severity</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-[var(--bg)]">
            <div className="text-2xl font-black text-amber-600" style={{ fontFamily: 'Manrope' }}>
              {result.disease.affectedArea}%
            </div>
            <div className="text-xs text-[var(--text-light)]">Area Affected</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-[var(--bg)]">
            <div className="text-2xl font-black text-blue-600" style={{ fontFamily: 'Manrope' }}>
              ₹{(result.economicImpact.potentialLoss / 1000).toFixed(0)}K
            </div>
            <div className="text-xs text-[var(--text-light)]">Potential Loss</div>
          </div>
        </div>
      </Card>
      
      {/* Symptoms */}
      <Card>
        <h4 className="text-sm font-bold text-[var(--text-dark)] mb-3 flex items-center gap-2">
          <Eye size={16} className="text-blue-500" />
          Identified Symptoms
        </h4>
        <div className="space-y-2">
          {result.symptoms.map((symptom, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-2 text-sm"
            >
              <CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" />
              <span className="text-[var(--text-mid)]">{symptom}</span>
            </motion.div>
          ))}
        </div>
      </Card>
      
      {/* Treatment Options */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-[var(--text-dark)] flex items-center gap-2">
            <Shield size={16} className="text-green-500" />
            Treatment Recommendations
          </h4>
          <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg)]">
            <button
              onClick={() => setActiveTab('organic')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'organic'
                  ? 'bg-green-100 text-green-700'
                  : 'text-[var(--text-light)] hover:text-[var(--text-mid)]'
              }`}
            >
              Organic
            </button>
            <button
              onClick={() => setActiveTab('chemical')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'chemical'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-[var(--text-light)] hover:text-[var(--text-mid)]'
              }`}
            >
              Chemical
            </button>
          </div>
        </div>
        
        <AnimatePresence mode="wait">
          {activeTab === 'organic' && (
            <motion.div
              key="organic"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div>
                <h5 className="text-xs font-bold text-green-700 uppercase tracking-wider mb-2">
                  Immediate Actions
                </h5>
                <div className="space-y-2">
                  {result.treatment.organic.immediate.map((action, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Leaf size={14} className="text-green-500 mt-0.5 shrink-0" />
                      <span className="text-[var(--text-mid)]">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h5 className="text-xs font-bold text-green-700 uppercase tracking-wider mb-2">
                  Preventive Measures
                </h5>
                <div className="space-y-2">
                  {result.treatment.organic.preventive.map((action, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Shield size={14} className="text-green-500 mt-0.5 shrink-0" />
                      <span className="text-[var(--text-mid)]">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          
          {activeTab === 'chemical' && (
            <motion.div
              key="chemical"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div>
                <h5 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">
                  Chemical Treatment
                </h5>
                <div className="space-y-2">
                  {result.treatment.chemical.immediate.map((action, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Zap size={14} className="text-blue-500 mt-0.5 shrink-0" />
                      <span className="text-[var(--text-mid)]">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h5 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">
                  Application Schedule
                </h5>
                <div className="space-y-2">
                  {result.treatment.chemical.schedule.map((schedule, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Clock size={14} className="text-blue-500 mt-0.5 shrink-0" />
                      <span className="text-[var(--text-mid)]">{schedule}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
      
      {/* Prevention Tips */}
      <Card>
        <h4 className="text-sm font-bold text-[var(--text-dark)] mb-3 flex items-center gap-2">
          <Target size={16} className="text-purple-500" />
          Future Prevention
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {result.prevention.map((tip, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-2 p-3 rounded-lg bg-[var(--bg)] text-sm"
            >
              <TrendingUp size={14} className="text-purple-500 mt-0.5 shrink-0" />
              <span className="text-[var(--text-mid)]">{tip}</span>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function EnhancedDiseaseDetection() {
  const [isScanning, setIsScanning] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [scanResult, setScanResult] = useState<typeof mockAnalysisResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);

  const handleFileUpload = async (file: File) => {
    setIsScanning(true);
    setShowAnimation(true);
    
    // Simulate AI processing
    setTimeout(() => {
      setShowAnimation(false);
      setScanResult(mockAnalysisResult);
      setIsScanning(false);
      
      // Add to scan history
      const newScan: ScanResult = {
        id: Date.now().toString(),
        image: URL.createObjectURL(file),
        timestamp: new Date(),
        disease: mockAnalysisResult.disease.name,
        confidence: mockAnalysisResult.disease.confidence,
        severity: mockAnalysisResult.disease.severity
      };
      setScanHistory(prev => [newScan, ...prev.slice(0, 4)]);
    }, 3000);
  };

  const handleNewScan = () => {
    setScanResult(null);
    setIsScanning(false);
  };

  return (
    <div className="space-y-6">
      {/* Scanning Animation Overlay */}
      <AnimatePresence>
        {showAnimation && <ScanningAnimation />}
      </AnimatePresence>
      
      {!scanResult ? (
        <UploadZone onFileUpload={handleFileUpload} isScanning={isScanning} />
      ) : (
        <AnalysisResults result={scanResult} onNewScan={handleNewScan} />
      )}
      
      {/* Scan History */}
      {scanHistory.length > 0 && (
        <Card>
          <h4 className="text-sm font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Clock size={16} className="text-[var(--text-mid)]" />
            Recent Scans
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scanHistory.map((scan, i) => (
              <motion.div
                key={scan.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                    <AlertTriangle size={16} className="text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-sm font-medium text-[var(--text-dark)] truncate">{scan.disease}</h5>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs font-bold text-red-600">{scan.confidence}%</span>
                      <span className="text-xs text-[var(--text-light)]">
                        {scan.timestamp.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}