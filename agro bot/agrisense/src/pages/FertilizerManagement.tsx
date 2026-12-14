import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader';
import FertilizerAdvisor from '../components/FertilizerAdvisor';
import { Zap } from 'lucide-react';

export default function FertilizerManagement() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <PageHeader
        icon={Zap}
        title="Fertilizer Management"
        subtitle="AI-powered nutrient analysis and fertilizer recommendations"
        badge="Nutrient Intelligence"
      />
      
      <FertilizerAdvisor />
    </motion.div>
  );
}