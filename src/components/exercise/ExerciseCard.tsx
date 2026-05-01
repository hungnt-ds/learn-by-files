import { motion } from 'framer-motion'
import { FileText, ChevronRight, Clock } from 'lucide-react'

interface ExerciseCardProps {
  title: string
  questionCount: number
  onClick: () => void
}

export default function ExerciseCard({ title, questionCount, onClick }: ExerciseCardProps) {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full text-left glass-card rounded-2xl p-5 flex items-center justify-between group"
    >
      <div className="flex items-center gap-4">
        <div className="bg-brand/10 w-12 h-12 rounded-xl flex items-center justify-center text-brand group-hover:bg-brand/20 transition-colors">
          <FileText size={24} />
        </div>
        <div>
          <h4 className="font-bold text-white group-hover:text-brand transition-colors">
            {title}
          </h4>
          <div className="flex items-center gap-3 mt-1 text-white/40 text-sm">
            <span className="flex items-center gap-1">
              <Clock size={14} />
              5-10 phút
            </span>
            <span>•</span>
            <span>{questionCount} câu hỏi</span>
          </div>
        </div>
      </div>
      <ChevronRight size={20} className="text-white/20 group-hover:text-brand transition-all group-hover:translate-x-1" />
    </motion.button>
  )
}
