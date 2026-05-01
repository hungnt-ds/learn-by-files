import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Layers } from 'lucide-react'

interface CategoryGroupProps {
  name: string
  children: ReactNode
}

export default function CategoryGroup({ name, children }: CategoryGroupProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-white/40 mb-2">
        <Layers size={16} />
        <h3 className="text-sm font-semibold uppercase tracking-wider">{name}</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  )
}
