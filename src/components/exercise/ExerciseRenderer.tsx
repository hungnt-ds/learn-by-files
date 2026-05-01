import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2, XCircle, RefreshCcw, Send, HelpCircle,
  ChevronLeft, ChevronRight, Check, Layout
} from 'lucide-react'
import { IExerciseData, IExerciseQuestion } from '@/types/exercise'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface ExerciseRendererProps {
  data: IExerciseData
  onComplete?: (score: number) => void
}

export default function ExerciseRenderer({ data, onComplete }: ExerciseRendererProps) {
  const [answers, setAnswers] = useState<Record<number, any>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayMode, setDisplayMode] = useState<'list' | 'step'>('step')
  const [showProgress, setShowProgress] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [filterMode, setFilterMode] = useState<'all' | 'wrong'>('all')
  const [markedQuestions, setMarkedQuestions] = useState<Set<number>>(new Set())
  const [showAllExplanations, setShowAllExplanations] = useState(false)
  const questionsPerPage = 5

  // Initialize and Shuffle
  useEffect(() => {
    const indices = Array.from({ length: data.questions.length }, (_, i) => i)
    if (isShuffled) {
      setShuffledIndices([...indices].sort(() => Math.random() - 0.5))
    } else {
      setShuffledIndices(indices)
    }
  }, [isShuffled, data.questions.length])

  const activeQuestions = useMemo(() => {
    return shuffledIndices.map(index => data.questions[index])
  }, [shuffledIndices, data.questions])

  // Filtering for wrong questions
  const filteredIndices = useMemo(() => {
    if (filterMode === 'all' || !submitted) return activeQuestions.map((_, i) => i)
    return activeQuestions.map((q, i) => {
      const isCorrect = (q.questionType === 'Multiple Choice' || q.questionType === 'Checkbox' 
        ? answers[i] === q.correctAnswer 
        : answers[i]?.trim().toLowerCase() === q.option1?.trim().toLowerCase())
      return isCorrect ? -1 : i
    }).filter(i => i !== -1)
  }, [activeQuestions, filterMode, submitted, answers])

  const totalPages = Math.ceil(filteredIndices.length / questionsPerPage)
  const pagedIndices = useMemo(() => {
    const start = (currentPage - 1) * questionsPerPage
    return filteredIndices.slice(start, start + questionsPerPage)
  }, [filteredIndices, currentPage, questionsPerPage])

  const handleAnswer = (questionIndex: number, answer: any) => {
    if (submitted) return
    setAnswers(prev => ({ ...prev, [questionIndex]: answer }))
  }

  const handleSubmit = () => {
    let totalScore = 0
    activeQuestions.forEach((q, i) => {
      const userAnswer = answers[i]
      if (q.questionType === 'Multiple Choice' || q.questionType === 'Checkbox') {
        if (userAnswer === q.correctAnswer) totalScore++
      } else if (q.questionType === 'Fill-in-the-Blank') {
        // Simple comparison for demo
        if (userAnswer?.trim().toLowerCase() === q.option1?.trim().toLowerCase()) totalScore++
      }
    })
    setScore(totalScore)
    setSubmitted(true)
    onComplete?.(totalScore)
    setShowProgress(false)
  }

  const toggleMark = (index: number) => {
    const newMarked = new Set(markedQuestions)
    if (newMarked.has(index)) newMarked.delete(index)
    else newMarked.add(index)
    setMarkedQuestions(newMarked)
  }

  const handleExport = () => {
    // Export marked questions or wrong questions
    const targetIndices = markedQuestions.size > 0 ? Array.from(markedQuestions) : filteredIndices
    if (targetIndices.length === 0) return

    const exportData: IExerciseData = {
      id: `review-${Date.now()}`,
      title: `Luyện tập lại: ${data.title}`,
      category: 'Luyện tập lại',
      questions: targetIndices.map(i => activeQuestions[i])
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `retry-${data.title.toLowerCase().replace(/\s+/g, '-')}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    setAnswers({})
    setSubmitted(false)
    setScore(0)
    setCurrentIndex(0)
    setCurrentPage(1)
    setShowProgress(false)
    setFilterMode('all')
    setMarkedQuestions(new Set())
  }

  const renderQuestion = (q: IExerciseQuestion, index: number) => {
    if (!q) return null;

    const isAnswered = answers[index] !== undefined
    const isCorrect = submitted && (
      (q.questionType === 'Multiple Choice' || q.questionType === 'Checkbox'
        ? answers[index] === q.correctAnswer
        : answers[index]?.trim().toLowerCase() === q.option1?.trim().toLowerCase())
    )

    const options = [q.option1, q.option2, q.option3, q.option4, q.option5].filter(Boolean) as string[]

    return (
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "glass-card p-6 rounded-3xl border transition-all duration-500",
          submitted
            ? (isCorrect ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5")
            : (isAnswered ? "border-brand/20 bg-brand/5" : "border-white/5 bg-white/2")
        )}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-black text-white/40 text-sm">
              {index + 1}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 text-[10px] font-bold text-white/30 uppercase tracking-widest">
              {q.questionType}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleMark(index)}
              className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-all border",
                markedQuestions.has(index) ? "bg-yellow-500/20 border-yellow-500/40 text-yellow-500" : "bg-white/5 border-white/5 text-white/20 hover:text-white/40"
              )}
              title="Đánh dấu làm lại"
            >
              <HelpCircle size={18} className={cn(markedQuestions.has(index) && "fill-yellow-500/20")} />
            </button>
            {submitted && (
              <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                isCorrect ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
              )}>
                {isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                {isCorrect ? 'Chính xác' : 'Sai rồi'}
              </div>
            )}
          </div>
        </div>

        <div className="prose prose-invert max-w-none mb-8">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {q.questionText}
          </ReactMarkdown>
        </div>

        {(q.questionType === 'Multiple Choice' || q.questionType === 'Checkbox' || q.questionType === 'Poll') && (
          <div className="grid gap-3">
            {options.map((option, optIdx) => {
              const optValue = (optIdx + 1).toString()
              const isSelected = answers[index] === optValue

              return (
                <button
                  key={optIdx}
                  disabled={submitted}
                  onClick={() => handleAnswer(index, optValue)}
                  className={cn(
                    "p-4 rounded-2xl text-left transition-all relative group flex items-center justify-between border",
                    isSelected
                      ? "bg-brand text-brand-foreground border-brand shadow-[0_0_20px_rgba(var(--color-brand),0.3)]"
                      : "bg-white/5 text-white/60 border-white/5 hover:border-white/20 hover:bg-white/10"
                  )}
                >
                  <span className="font-medium">{option}</span>
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                    isSelected
                      ? "border-brand-foreground bg-brand-foreground/20"
                      : "border-white/10"
                  )}>
                    {isSelected && <Check size={14} strokeWidth={4} />}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {q.questionType === 'Fill-in-the-Blank' && (
          <div className="relative group">
            <input
              type="text"
              disabled={submitted}
              value={answers[index] || ''}
              onChange={(e) => handleAnswer(index, e.target.value)}
              placeholder="Nhập câu trả lời của bạn..."
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-brand/50 transition-all"
            />
          </div>
        )}

        {submitted && (!isCorrect || showAllExplanations) && q.answerExplanation && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 text-brand text-xs font-black uppercase tracking-widest mb-2">
              <HelpCircle size={14} /> {isCorrect ? 'Thông tin thêm' : 'Đáp án đúng & Giải thích'}
            </div>
            {!isCorrect && (
              <p className="text-white font-bold mb-2">
                Đáp án: {q.questionType === 'Fill-in-the-Blank' ? q.option1 : `Lựa chọn ${q.correctAnswer}`}
              </p>
            )}
            <div className="text-white/60 text-sm italic leading-relaxed">
              {q.answerExplanation}
            </div>
          </motion.div>
        )}
      </motion.div>
    )
  }

  return (
    <div className="relative pb-32 min-h-screen">
      {/* Header / Controls */}
      <div className="max-w-4xl mx-auto mb-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">{data.title}</h1>
            <p className="text-white/40 font-medium">{data.category}</p>
          </div>

          <div className="flex items-center gap-3 bg-black/40 p-2 rounded-[2rem] border border-white/5">
            <button
              onClick={() => setDisplayMode('list')}
              className={cn("px-6 py-2 rounded-full text-xs font-black tracking-widest transition-all",
                displayMode === 'list' ? "bg-white/10 text-white" : "text-white/40 hover:text-white/60"
              )}
            >DANH SÁCH</button>
            <button
              onClick={() => setDisplayMode('step')}
              className={cn("px-6 py-2 rounded-full text-xs font-black tracking-widest transition-all",
                displayMode === 'step' ? "bg-white/10 text-white" : "text-white/40 hover:text-white/60"
              )}
            >TỪNG CÂU</button>
            <div className="w-[1px] h-6 bg-white/5 mx-1" />
            <button
              onClick={() => setIsShuffled(!isShuffled)}
              className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-all",
                isShuffled ? "bg-brand text-brand-foreground" : "bg-white/5 text-white/40"
              )}
              title="Tráo câu hỏi"
            >
              <RefreshCcw size={16} className={cn(isShuffled && "rotate-180")} />
            </button>
          </div>
        </motion.div>

        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 glass-card rounded-3xl border-brand/20 bg-brand/5"
          >
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-brand uppercase tracking-widest leading-none mb-1">Kết quả của bạn</span>
                <span className="text-2xl font-black text-white tabular-nums">{score} / {activeQuestions.length}</span>
              </div>
              <div className="w-[1px] h-10 bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest leading-none mb-1">Đánh dấu</span>
                <span className="text-lg font-black text-yellow-500 tabular-nums">{markedQuestions.size}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setFilterMode(filterMode === 'all' ? 'wrong' : 'all')
                  setCurrentPage(1)
                  setCurrentIndex(0)
                }}
                className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                  filterMode === 'wrong' ? "bg-red-500 text-white border-red-500" : "bg-white/5 text-white/40 border-white/5 hover:border-white/10"
                )}
              >
                {filterMode === 'wrong' ? 'HIỆN TẤT CẢ' : 'CHỈ HIỆN CÂU SAI'}
              </button>
              <button
                onClick={() => setShowAllExplanations(!showAllExplanations)}
                className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                  showAllExplanations ? "bg-brand text-white border-brand" : "bg-white/5 text-white/40 border-white/5 hover:border-white/10"
                )}
              >
                GIẢI THÍCH
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-white/10 text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all"
              >
                XUẤT FILE
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto space-y-8">
        {displayMode === 'list' ? (
          <>
            {pagedIndices.map((idx) => renderQuestion(activeQuestions[idx], idx))}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 py-8">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white disabled:opacity-20"
                ><ChevronLeft /></button>
                <span className="text-white/40 font-black tracking-widest text-xs">TRANG {currentPage} / {totalPages}</span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white disabled:opacity-20"
                ><ChevronRight /></button>
              </div>
            )}
            {filteredIndices.length === 0 && (
              <div className="text-center py-20 bg-white/2 rounded-3xl border border-dashed border-white/10">
                <CheckCircle2 size={40} className="mx-auto text-brand/20 mb-4" />
                <p className="text-white/40 font-medium">Không có câu hỏi nào trong mục này!</p>
              </div>
            )}
          </>
        ) : (
          <div className="min-h-[400px]">
            {filteredIndices.length > 0 ? (
              renderQuestion(activeQuestions[filteredIndices[currentIndex]], filteredIndices[currentIndex])
            ) : (
              <div className="text-center py-20 bg-white/2 rounded-3xl border border-dashed border-white/10">
                <CheckCircle2 size={40} className="mx-auto text-brand/20 mb-4" />
                <p className="text-white/40 font-medium">Chúc mừng! Bạn không sai câu nào!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating App-style Navigation Dock */}
      {createPortal(
        <div className="fixed bottom-6 left-0 right-0 px-4 z-[9999] pointer-events-none">
          <div className="max-w-2xl mx-auto pointer-events-auto">
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="glass-card rounded-[2.5rem] p-2 flex items-center justify-between gap-2 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)] bg-[#0A0A0A]/90 backdrop-blur-3xl"
            >
              {/* Map / Progress Button with Popover */}
              <div className="relative">
                <button
                  onClick={() => setShowProgress(!showProgress)}
                  className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center transition-all group relative z-10",
                    showProgress ? "bg-brand text-brand-foreground shadow-[0_0_20px_rgba(var(--color-brand),0.4)]" : "hover:bg-white/5 text-white/40 hover:text-white"
                  )}
                  title="Bản đồ câu hỏi"
                >
                  <Layout size={22} className={cn("transition-transform", showProgress && "scale-110")} />
                </button>

                {/* Progress Popover - Centered above the button */}
                <AnimatePresence>
                  {showProgress && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95, x: '-50%' }}
                      animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                      exit={{ opacity: 0, y: 10, scale: 0.95, x: '-50%' }}
                      className="absolute bottom-full left-1/2 mb-4 p-4 rounded-2xl border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.9)] origin-bottom bg-[#0A0A0A] backdrop-blur-3xl w-72 sm:w-80 z-50"
                    >
                      <div className="flex items-center justify-between mb-4 px-1">
                        <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">Bản đồ câu hỏi</span>
                        <span className="text-[11px] font-black text-brand uppercase">{Object.keys(answers).length}/{activeQuestions.length}</span>
                      </div>

                      <div className="flex gap-2 overflow-x-auto py-3 px-1 custom-scrollbar scroll-smooth no-scrollbar">
                        {activeQuestions.map((q, i) => {
                          const isAnswered = answers[i] !== undefined
                          const isCurrent = displayMode === 'step' ? currentIndex === i : pagedIndices.some((idx) => idx === i)
                          const isMarked = markedQuestions.has(i)
                          
                          const isCorrect = submitted && (
                            (q.questionType === 'Multiple Choice' || q.questionType === 'Checkbox' 
                              ? answers[i] === q.correctAnswer 
                              : answers[i]?.trim().toLowerCase() === q.option1?.trim().toLowerCase())
                          )

                          return (
                            <button
                              key={i}
                              onClick={() => {
                                if (displayMode === 'step') {
                                  const filteredIdx = filteredIndices.indexOf(i)
                                  if (filteredIdx !== -1) setCurrentIndex(filteredIdx)
                                  else {
                                    setFilterMode('all')
                                    setCurrentIndex(i)
                                  }
                                } else {
                                  const filteredIdx = filteredIndices.indexOf(i)
                                  if (filteredIdx !== -1) setCurrentPage(Math.floor(filteredIdx / questionsPerPage) + 1)
                                  else {
                                    setFilterMode('all')
                                    setCurrentPage(Math.floor(i / questionsPerPage) + 1)
                                  }
                                }
                                setShowProgress(false)
                              }}
                              className={cn(
                                "w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-[11px] font-black transition-all border relative",
                                !submitted ? (
                                  isAnswered 
                                    ? "bg-brand text-brand-foreground border-brand shadow-[0_0_10px_rgba(var(--color-brand),0.3)]" 
                                    : "bg-white/10 text-white/60 border-white/10 hover:border-white/20 hover:text-white"
                                ) : (
                                  isCorrect 
                                    ? "bg-green-500 text-white border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]"
                                    : (isAnswered 
                                        ? "bg-red-500 text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                                        : "bg-white/5 text-white/20 border-white/5")
                                ),
                                isCurrent && (isCorrect 
                                  ? "ring-2 ring-white ring-offset-1 ring-offset-green-500"
                                  : isAnswered && submitted ? "ring-2 ring-white ring-offset-1 ring-offset-red-500" : "bg-white/30 text-white border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]"),
                                isMarked && "after:content-[''] after:absolute after:-top-1 after:-right-1 after:w-2.5 after:h-2.5 after:bg-yellow-500 after:rounded-full after:border-2 after:border-black"
                              )}
                            >
                              {i + 1}
                            </button>
                          )
                        })}
                      </div>

                      {/* Tiny Arrow */}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white/10" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navigation Center (Only for step mode or summary) */}
              <div className="flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/5">
                <button
                  disabled={displayMode === 'step' ? currentIndex === 0 : currentPage === 1}
                  onClick={() => {
                    if (displayMode === 'step') setCurrentIndex(prev => prev - 1)
                    else setCurrentPage(prev => prev - 1)
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white/30 hover:text-white hover:bg-white/5 disabled:opacity-0 transition-all"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="px-4 flex flex-col items-center min-w-[80px]">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest leading-none mb-1">
                    {displayMode === 'step' ? 'Câu hỏi' : 'Trang'}
                  </span>
                  <span className="text-sm font-black text-white tabular-nums">
                    {(displayMode === 'step' ? currentIndex + 1 : currentPage) || 0}
                    <span className="text-white/20 mx-1">/</span>
                    {displayMode === 'step' ? filteredIndices.length : totalPages}
                  </span>
                </div>

                <button
                  disabled={displayMode === 'step' ? currentIndex === filteredIndices.length - 1 : currentPage === totalPages}
                  onClick={() => {
                    if (displayMode === 'step') setCurrentIndex(prev => prev + 1)
                    else setCurrentPage(prev => prev + 1)
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white/30 hover:text-white hover:bg-white/5 disabled:opacity-0 transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Submit / Status Button */}
              {!submitted ? (
                <button
                  onClick={handleSubmit}
                  className="h-14 px-8 bg-brand text-brand-foreground rounded-full font-black text-xs tracking-widest flex items-center gap-2 hover:opacity-90 transition-all shadow-[0_0_20px_rgba(var(--color-brand),0.3)] group"
                >
                  <Send size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  <span className="hidden sm:inline">NỘP BÀI</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="h-14 px-6 bg-white/5 border border-brand/20 rounded-full flex flex-col items-center justify-center min-w-[100px]">
                    <span className="text-[8px] font-black text-brand uppercase tracking-widest">Kết quả</span>
                    <span className="text-sm font-black text-white">{score}/{activeQuestions.length}</span>
                  </div>
                  <button
                    onClick={handleReset}
                    className="w-14 h-14 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all border border-white/10"
                  >
                    <RefreshCcw size={20} />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
