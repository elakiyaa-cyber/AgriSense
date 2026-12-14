import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader';
import CropRecommendationEngine from '../components/CropRecommendationEngine';
import YieldPredictionCenter from '../components/YieldPredictionCenter';
import { Sprout } from 'lucide-react';

export default function CropManagement() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <PageHeader
        icon={Sprout}
        title="Crop Management"
        subtitle="AI-powered crop recommendations and yield predictions"
        badge="Smart Analytics"
      />
      
      <div className="space-y-8">
        <CropRecommendationEngine />
        <YieldPredictionCenter />
      </div>
    </motion.div>
  );
}