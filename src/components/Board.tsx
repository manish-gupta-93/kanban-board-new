import { DragDropContext, type DropResult } from '@hello-pangea/dnd'
import { Plus } from 'lucide-react'
import { motion, useSpring } from 'motion/react'
import { useEffect, useState, type FormEvent } from 'react'
import { cn } from '../lib/utils'
import type { Column as ColumnType, Task } from '../types'
import Column from './Column'

interface BoardProps {
  columns: ColumnType[]
  reducedMotion: boolean
  onDragEnd: (result: DropResult) => void
  onEditTask: (task: Task, columnId: string) => void
  onDeleteTask: (columnId: string, taskId: string, slotEl: HTMLElement) => void
  onQuickAdd: (columnId: string, title: string) => void
  onDeleteColumn: (columnId: string) => void
  onAddColumn: (title: string) => void
}

export default function Board({
  columns,
  reducedMotion,
  onDragEnd,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
  onDeleteColumn,
  onAddColumn,
}: BoardProps) {
  const rotateX = useSpring(0, { stiffness: 42, damping: 20 })
  const rotateY = useSpring(0, { stiffness: 42, damping: 20 })

  useEffect(() => {
    if (reducedMotion) return
    const handleMove = (event: globalThis.MouseEvent) => {
      rotateX.set((event.clientY / window.innerHeight - 0.5) * -2.2)
      rotateY.set((event.clientX / window.innerWidth - 0.5) * 3)
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [reducedMotion, rotateX, rotateY])

  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')

  const submitColumn = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAddColumn(trimmed)
    setTitle('')
    setAdding(false)
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <motion.div
        className="board-scene"
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        {columns.map((column, index) => (
          <Column
            key={column.id}
            column={column}
            index={index}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onQuickAdd={onQuickAdd}
            onDeleteColumn={onDeleteColumn}
          />
        ))}

        <div className="column-slot add-column-slot" style={{ animationDelay: `${columns.length * 90}ms` }}>
          {adding ? (
            <form onSubmit={submitColumn} className="add-column-form glass">
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setAdding(false)
                }}
                placeholder="Column name"
                aria-label="New column name"
                className="field"
              />
              <div className="flex gap-1.5">
                <button type="submit" className="btn btn-primary btn-sm">
                  Add column
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setAdding(false)
                    setTitle('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className={cn('add-column-btn', columns.length === 0 && 'add-column-btn-empty')}
              onClick={() => setAdding(true)}
            >
              <Plus size={16} aria-hidden="true" />
              Add column
            </button>
          )}
        </div>
      </motion.div>
    </DragDropContext>
  )
}
