import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader';
import PestRiskForecast from '../components/PestRiskForecast';
import { Bug } from 'lucide-react';

export default function PestManagement() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <PageHeader
        icon={Bug}
        title="Pest Management"
        subtitle="AI-powered pest prediction and integrated pest management"
        badge="Risk Intelligence"
      />
      
      <PestRiskForecast />
    </motion.div>
  );
}