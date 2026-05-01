import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import KnowledgePage from '@/pages/KnowledgePage'
import ExercisePage from '@/pages/ExercisePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/knowledge" replace />} />
          <Route path="knowledge" element={<KnowledgePage />} />
          <Route path="exercise" element={<ExercisePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
