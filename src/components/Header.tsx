import { Layers, Plus } from 'lucide-react'
import { motion } from 'motion/react'

interface HeaderProps {
  cardCount: number
  columnCount: number
  canCreate: boolean
  onNewTask: () => void
}

export default function Header({ cardCount, columnCount, canCreate, onNewTask }: HeaderProps) {
  return (
    <motion.header
      className="app-header"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      <div className="flex items-center gap-3">
        <span className="logo-chip gradient-primary shadow-glow" aria-hidden="true">
          <Layers size={18} />
        </span>
        <div>
          <h1 className="font-display text-xl font-bold leading-none tracking-tight">
            Flow<span className="text-gradient">board</span>
          </h1>
          <p className="header-tag">3D kanban for focused teams</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="stat-chip" title="Cards on the board">
          {cardCount} card{cardCount === 1 ? '' : 's'}
        </span>
        <span className="stat-chip hidden sm:inline" title="Columns on the board">
          {columnCount} column{columnCount === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onNewTask}
          disabled={!canCreate}
        >
          <Plus size={15} aria-hidden="true" />
          New card
        </button>
      </div>
    </motion.header>
  )
}
