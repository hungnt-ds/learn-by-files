import { motion } from 'framer-motion'
import { FileText, ChevronRight, Clock, CloudUpload, Check } from 'lucide-react'

interface ExerciseCardProps {
  title: string
  questionCount: number
  onClick: () => void
  onSync?: () => void
  isSynced?: boolean
}

export default function ExerciseCard({ title, questionCount, onClick, onSync, isSynced }: ExerciseCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      className="w-full glass-card rounded-2xl p-5 flex items-center justify-between group relative cursor-pointer"
      onClick={onClick}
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
      
      <div className="flex items-center gap-3">
        {onSync && (
          <button 
            onClick={(e) => {
              e.stopPropagation()
              onSync()
            }}
            className={`p-2 rounded-lg transition-all ${isSynced ? 'text-green-400 hover:bg-green-400/10' : 'text-white/40 hover:bg-brand/20 hover:text-brand'}`}
            title={isSynced ? "Đã sync lên GitHub" : "Sync lên GitHub"}
          >
            {isSynced ? <Check size={20} /> : <CloudUpload size={20} />}
          </button>
        )}
        <ChevronRight size={20} className="text-white/20 group-hover:text-brand transition-all group-hover:translate-x-1" />
      </div>
    </motion.div>
  )
}
