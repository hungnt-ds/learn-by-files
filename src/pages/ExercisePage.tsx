import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ExerciseRenderer from '@/components/exercise/ExerciseRenderer'
import AddExerciseModal from '@/components/exercise/AddExerciseModal'
import CategoryGroup from '@/components/exercise/CategoryGroup'
import ExerciseCard from '@/components/exercise/ExerciseCard'
import { Play, Plus, LayoutGrid, ArrowLeft } from 'lucide-react'

import { IExerciseData } from '@/types/exercise'

const INITIAL_EXERCISES: IExerciseData[] = [
  {
    id: '1',
    title: "Kiến thức hệ mặt trời",
    category: "Thiên văn học",
    questions: [
      {
        questionText: "Hành tinh nào lớn nhất trong hệ mặt trời?",
        questionType: "Multiple Choice",
        option1: "Trái đất",
        option2: "Sao hỏa",
        option3: "Sao thủy",
        option4: "Sao mộc",
        option5: "Sao diêm vương",
        correctAnswer: "4",
        timeInSeconds: 20,
        imageLink: "https://cdn.pixabay.com/photo/2014/09/08/09/24/solar-system-439046_1280.jpg",
        answerExplanation: "Sao Mộc là hành tinh khí khổng lồ, chủ yếu là hydro và heli."
      },
      {
        questionText: "Những hành tinh nào sau đây là hành tinh?",
        questionType: "Checkbox",
        option1: "Sao kim",
        option2: "Sao hải vương",
        option3: "Sao thiên vương",
        option4: "Sao diêm vương",
        correctAnswer: "1,2,3",
        timeInSeconds: 45,
        imageLink: "https://upload.wikimedia.org/wikipedia/commons/7/71/Protoplanetary-disk.jpg"
      }
    ]
  }
]

export default function ExercisePage() {
  const [exercises, setExercises] = useState<IExerciseData[]>(INITIAL_EXERCISES)
  const [selectedExercise, setSelectedExercise] = useState<IExerciseData | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleAddExercise = (data: any) => {
    const newExercise: IExerciseData = {
      ...data,
      id: Math.random().toString(36).substr(2, 9)
    }
    setExercises([...exercises, newExercise])
  }

  const groupedExercises = exercises.reduce((acc, curr) => {
    if (!acc[curr.category]) acc[curr.category] = []
    acc[curr.category].push(curr)
    return acc
  }, {} as Record<string, IExerciseData[]>)

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!selectedExercise ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <LayoutGrid className="text-brand" />
                  Danh sách bài tập
                </h2>
                <p className="text-white/40 mt-1">Chọn một bài tập để bắt đầu hoặc thêm mới.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-[0_0_20px_rgba(var(--color-brand),0.3)]"
              >
                <Plus size={20} />
                Thêm bài tập
              </button>
            </div>

            <div className="space-y-10">
              {Object.entries(groupedExercises).map(([category, items]) => (
                <CategoryGroup key={category} name={category}>
                  {items.map((ex) => (
                    <ExerciseCard
                      key={ex.id}
                      title={ex.title}
                      questionCount={ex.questions.length}
                      onClick={() => setSelectedExercise(ex)}
                    />
                  ))}
                </CategoryGroup>
              ))}

              {exercises.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-3xl">
                  <p className="text-white/20">Chưa có bài tập nào. Hãy thêm bài tập đầu tiên!</p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="renderer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <button
              onClick={() => setSelectedExercise(null)}
              className="flex items-center gap-2 text-white/40 hover:text-white transition-colors group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              Quay lại danh sách
            </button>
            
            <div className="glass rounded-3xl p-8">
              <ExerciseRenderer data={selectedExercise} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AddExerciseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddExercise}
      />
    </div>
  )
}
