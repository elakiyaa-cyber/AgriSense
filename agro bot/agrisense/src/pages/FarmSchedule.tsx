import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader';
import FarmCalendar from '../components/FarmCalendar';
import { Calendar } from 'lucide-react';

export default function FarmSchedule() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <PageHeader
        icon={Calendar}
        title="Farm Schedule"
        subtitle="Smart farming calendar with AI-powered task recommendations"
        badge="Task Intelligence"
      />
      
      <FarmCalendar />
    </motion.div>
  );
}