import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, AlertCircle, Plus } from 'lucide-react'

interface AddExerciseModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: any) => void
}

const SAMPLE_JSON = {
  "title": "Bài tập tổng hợp mẫu",
  "category": "Mẫu giao diện",
  "questions": [
    {
      "questionText": "Hành tinh nào gần mặt trời nhất?",
      "questionType": "Multiple Choice",
      "option1": "Sao Kim",
      "option2": "Sao Thủy",
      "option3": "Trái Đất",
      "option4": "Sao Hỏa",
      "correctAnswer": "2",
      "timeInSeconds": 30,
      "answerExplanation": "Sao Thủy (Mercury) là hành tinh nằm gần Mặt Trời nhất trong Hệ Mặt Trời."
    },
    {
      "questionText": "Những quốc gia nào sau đây thuộc Đông Nam Á?",
      "questionType": "Checkbox",
      "option1": "Việt Nam",
      "option2": "Thái Lan",
      "option3": "Nhật Bản",
      "option4": "Lào",
      "correctAnswer": "1,2,4",
      "timeInSeconds": 45
    },
    {
      "questionText": "Thủ đô của Pháp là gì?",
      "questionType": "Fill-in-the-Blank",
      "option1": "Paris",
      "option2": "pa ri",
      "timeInSeconds": 20
    },
    // {
    //   "questionText": "Cảm nhận của bạn về công nghệ AI hiện nay?",
    //   "questionType": "Open-Ended",
    //   "timeInSeconds": 60
    // },
    // {
    //   "questionText": "Bạn thích học qua hình thức nào nhất?",
    //   "questionType": "Poll",
    //   "option1": "Video",
    //   "option2": "Đọc tài liệu",
    //   "option3": "Thực hành",
    //   "timeInSeconds": 30
    // }
  ]
}

export default function AddExerciseModal({ isOpen, onClose, onAdd }: AddExerciseModalProps) {
  const [jsonInput, setJsonInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      if (!parsed.title || !parsed.category || !Array.isArray(parsed.questions)) {
        throw new Error('Cấu trúc JSON không hợp lệ. Cần có "title", "category" và "questions".')
      }
      onAdd(parsed)
      setJsonInput('')
      setError(null)
      onClose()
    } catch (err: any) {
      setError(err.message || 'JSON không hợp lệ')
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setJsonInput(content)
    }
    reader.readAsText(file)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl glass rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Plus className="text-brand" />
                  Thêm bài tập mới
                </h3>
                <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 flex-1 overflow-y-auto space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-white/60">Dán mã JSON</label>
                    <button
                      onClick={() => setJsonInput(JSON.stringify(SAMPLE_JSON, null, 2))}
                      className="text-xs text-brand hover:underline font-medium"
                    >
                      Dùng mẫu
                    </button>
                  </div>
                  <textarea
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className="w-full h-64 bg-black/40 border border-white/10 rounded-2xl p-4 font-mono text-sm text-brand-foreground/80 focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all resize-none"
                    placeholder='{ "title": "...", "category": "...", "questions": [...] }'
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-white/5"></div>
                  <span className="text-xs text-white/20 uppercase font-bold tracking-widest">Hoặc</span>
                  <div className="flex-1 h-px bg-white/5"></div>
                </div>

                <div className="flex justify-center">
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all group"
                  >
                    <Upload size={18} className="text-brand group-hover:scale-110 transition-transform" />
                    Tải lên file .json
                  </button>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm"
                  >
                    <AlertCircle size={18} />
                    {error}
                  </motion.div>
                )}
              </div>

              <div className="p-6 border-t border-white/5 flex gap-4">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:bg-white/5 transition-all"
                >
                  Hủy
                </button>
                <button
                  onClick={handleAdd}
                  disabled={!jsonInput.trim()}
                  className="flex-1 py-3 bg-brand text-brand-foreground rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  Xác nhận thêm
                </button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
