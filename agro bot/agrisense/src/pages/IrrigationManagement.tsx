import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader';
import SmartIrrigationPlanner from '../components/SmartIrrigationPlanner';
import { Droplets } from 'lucide-react';

export default function IrrigationManagement() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <PageHeader
        icon={Droplets}
        title="Irrigation Management"
        subtitle="Smart water management and automated irrigation scheduling"
        badge="Water Intelligence"
      />
      
      <SmartIrrigationPlanner />
    </motion.div>
  );
}