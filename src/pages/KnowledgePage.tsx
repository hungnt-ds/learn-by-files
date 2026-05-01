import { useState } from 'react'
import MarkdownRenderer from '@/components/knowledge/MarkdownRenderer'
import { motion, AnimatePresence } from 'framer-motion'
import { Book, ChevronRight, Search } from 'lucide-react'

const SAMPLES = [
  {
    id: 'intro',
    title: 'Giới thiệu về React 19',
    content: `# Giới thiệu về React 19

React 19 mang đến nhiều tính năng mới thú vị nhằm cải thiện hiệu suất và trải nghiệm phát triển.

## Các tính năng chính:
1. **Actions**: Đơn giản hóa việc xử lý biểu mẫu và cập nhật trạng thái.
2. **New Hooks**: \`useActionState\`, \`useFormStatus\`, và \`useOptimistic\`.
3. **Document Metadata**: Hỗ trợ tốt hơn cho việc quản lý thẻ meta, tiêu đề trang.

![React 19](https://react.dev/images/og-home.png)

### Ví dụ về Action:
\`\`\`jsx
async function updateName(name) {
  const error = await api.updateName(name);
  if (error) {
    return error;
  }
  redirect("/path");
}
\`\`\`
`
  },
  {
    id: 'tailwind-v4',
    title: 'Tailwind CSS v4.0',
    content: `# Tailwind CSS v4.0 Alpha

Thế hệ tiếp theo của Tailwind CSS đã xuất hiện với công cụ engine mới cực nhanh.

## Điểm mới:
- **Engine hiệu suất cao**: Tốc độ build nhanh hơn gấp nhiều lần.
- **CSS-first configuration**: Không còn cần file config JS phức tạp.
- **Zero-runtime**: Hoàn toàn không có JS runtime.

> "The future of CSS is here."

### Cài đặt:
\`\`\`bash
npm install tailwindcss@next @tailwindcss/vite@next
\`\`\`
`
  }
]

export default function KnowledgePage() {
  const [selectedId, setSelectedId] = useState(SAMPLES[0].id)
  const activeSample = SAMPLES.find(s => s.id === selectedId) || SAMPLES[0]

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-[calc(100vh-12rem)]">
      {/* Sidebar */}
      <aside className="md:col-span-4 lg:col-span-3 space-y-4 overflow-y-auto pr-2">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <input 
            type="text" 
            placeholder="Tìm kiếm kiến thức..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand/50 transition-all"
          />
        </div>

        <div className="space-y-2">
          {SAMPLES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => setSelectedId(sample.id)}
              className={`w-full text-left p-4 rounded-xl transition-all duration-300 flex items-center justify-between group ${
                selectedId === sample.id 
                  ? 'bg-white/10 border-white/20 text-white' 
                  : 'bg-transparent border-transparent text-white/40 hover:bg-white/5 hover:text-white/70'
              } border`}
            >
              <div className="flex items-center gap-3">
                <Book size={18} className={selectedId === sample.id ? 'text-brand' : ''} />
                <span className="font-medium truncate">{sample.title}</span>
              </div>
              <ChevronRight 
                size={16} 
                className={`transition-transform duration-300 ${selectedId === sample.id ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-hover:opacity-50'}`} 
              />
            </button>
          ))}
        </div>
      </aside>

      {/* Content Area */}
      <section className="md:col-span-8 lg:col-span-9 glass rounded-3xl p-6 md:p-10 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedId}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            <MarkdownRenderer content={activeSample.content} />
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  )
}
