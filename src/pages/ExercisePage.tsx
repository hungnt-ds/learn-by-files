import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ExerciseRenderer from '@/components/exercise/ExerciseRenderer'
import AddExerciseModal from '@/components/exercise/AddExerciseModal'
import CategoryGroup from '@/components/exercise/CategoryGroup'
import ExerciseCard from '@/components/exercise/ExerciseCard'
import { Plus, LayoutGrid, ArrowLeft } from 'lucide-react'

import { IExerciseData } from '@/types/exercise'

const INITIAL_EXERCISES: IExerciseData[] = []

import { useGitHub } from '@/lib/GitHubContext'
import { githubService } from '@/lib/github'

export default function ExercisePage() {
  const { user, selectedRepo } = useGitHub()
  const [exercises, setExercises] = useState<IExerciseData[]>(INITIAL_EXERCISES)
  const [selectedExercise, setSelectedExercise] = useState<IExerciseData | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [syncedIds, setSyncedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('synced_exercises')
    return saved ? JSON.parse(saved) : []
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (user && selectedRepo) {
      loadExercisesFromGitHub()
    }
  }, [user, selectedRepo])

  const loadExercisesFromGitHub = async () => {
    if (!selectedRepo) return
    setIsLoading(true)
    try {
      const cloudExercises = await githubService.getFiles(selectedRepo, 'exercises')
      if (cloudExercises.length > 0) {
        // Hợp nhất với bài tập hiện tại, ưu tiên bài tập từ cloud nếu trùng ID
        setExercises(prev => {
          const combined = [...prev]
          cloudExercises.forEach(cloudEx => {
            const index = combined.findIndex(ex => ex.id === cloudEx.id)
            if (index > -1) {
              combined[index] = cloudEx
            } else {
              combined.push(cloudEx)
            }
          })
          return combined
        })
        
        // Đánh dấu tất cả bài tập từ cloud là đã sync
        const cloudIds = cloudExercises.map(ex => ex.id)
        const newSyncedIds = [...new Set([...syncedIds, ...cloudIds])]
        setSyncedIds(newSyncedIds)
        localStorage.setItem('synced_exercises', JSON.stringify(newSyncedIds))
      }
    } catch (err) {
      console.error("Failed to load cloud exercises:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSync = async (ex: IExerciseData) => {
    if (!user || !selectedRepo) {
      alert('Vui lòng kết nối GitHub và chọn Repository trước khi Sync!')
      return
    }

    try {
      const fileName = `exercises/${ex.title.toLowerCase().replace(/\s+/g, '-')}.json`
      await githubService.saveFile(
        selectedRepo,
        fileName,
        JSON.stringify(ex, null, 2),
        `Sync exercise: ${ex.title}`
      )
      
      const newSyncedIds = [...new Set([...syncedIds, ex.id])]
      setSyncedIds(newSyncedIds)
      localStorage.setItem('synced_exercises', JSON.stringify(newSyncedIds))
      
      alert(`Đã sync thành công bài tập "${ex.title}" lên GitHub!`)
    } catch (err: any) {
      alert(`Sync thất bại: ${err.message}`)
    }
  }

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
              {isLoading && (
                <div className="flex items-center justify-center py-10 gap-3 text-brand">
                  <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-medium">Đang tải bài tập từ GitHub...</span>
                </div>
              )}

              {Object.entries(groupedExercises).map(([category, items]) => (
                <CategoryGroup key={category} name={category}>
                  {items.map((ex) => (
                    <ExerciseCard
                      key={ex.id}
                      title={ex.title}
                      questionCount={ex.questions.length}
                      onClick={() => setSelectedExercise(ex)}
                      onSync={user && selectedRepo ? () => handleSync(ex) : undefined}
                      isSynced={syncedIds.includes(ex.id)}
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
