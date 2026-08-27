import type { DropResult } from '@hello-pangea/dnd'
import { useEffect, useMemo, useState } from 'react'
import { v4 as uuid } from 'uuid'
import Background from './components/Background'
import Board from './components/Board'
import Header from './components/Header'
import TaskModal, { type ModalState, type TaskFields } from './components/TaskModal'
import { seedColumns } from './data'
import type { Column, Task } from './types'

const STORAGE_KEY = 'flowboard.board.v1'

function loadColumns(): Column[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { columns?: unknown }
      if (parsed && Array.isArray(parsed.columns) && parsed.columns.length > 0) {
        return parsed.columns as Column[]
      }
    }
  } catch {
    // Corrupted storage falls back to the seed board.
  }
  return seedColumns()
}

export default function App() {
  const [columns, setColumns] = useState<Column[]>(loadColumns)
  const [modal, setModal] = useState<ModalState | null>(null)

  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ columns }))
    } catch {
      // Storage unavailable (private mode etc.) — the board just won't persist.
    }
  }, [columns])

  const cardCount = columns.reduce((sum, col) => sum + col.tasks.length, 0)

  const handleDragEnd = (result: DropResult) => {
    const { destination, source } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return
    }
    setColumns((prev) => {
      const next = prev.map((col) => ({ ...col, tasks: [...col.tasks] }))
      const from = next.find((col) => col.id === source.droppableId)
      const to = next.find((col) => col.id === destination.droppableId)
      if (!from || !to) return prev
      const [moved] = from.tasks.splice(source.index, 1)
      if (!moved) return prev
      to.tasks.splice(destination.index, 0, moved)
      return next
    })
  }

  const handleSave = (columnId: string, fields: TaskFields, existingId?: string) => {
    setColumns((prev) => {
      const existing = existingId
        ? prev.flatMap((col) => col.tasks).find((task) => task.id === existingId)
        : undefined
      const task: Task = existing
        ? { ...existing, ...fields }
        : { ...fields, id: uuid(), createdAt: Date.now() }
      const stripped = prev.map((col) =>
        existingId ? { ...col, tasks: col.tasks.filter((t) => t.id !== existingId) } : col,
      )
      const target = stripped.find((col) => col.id === columnId) ?? stripped[0]
      if (!target) return prev
      return stripped.map((col) =>
        col.id === target.id ? { ...col, tasks: [...col.tasks, task] } : col,
      )
    })
    setModal(null)
  }

  const handleDeleteTask = (columnId: string, taskId: string, slotEl: HTMLElement) => {
    const commit = () =>
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) } : col,
        ),
      )
    if (reducedMotion || typeof slotEl.animate !== 'function') {
      commit()
      return
    }
    const animation = slotEl.animate(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0.88)' },
      ],
      { duration: 170, easing: 'ease-in' },
    )
    animation.onfinish = commit
  }

  const handleDeleteTaskById = (taskId: string) => {
    setColumns((prev) =>
      prev.map((col) => ({ ...col, tasks: col.tasks.filter((t) => t.id !== taskId) })),
    )
    setModal(null)
  }

  const handleQuickAdd = (columnId: string, title: string) => {
    const task: Task = {
      id: uuid(),
      title,
      description: '',
      priority: 'medium',
      tags: [],
      assignee: null,
      dueDate: null,
      createdAt: Date.now(),
    }
    setColumns((prev) =>
      prev.map((col) => (col.id === columnId ? { ...col, tasks: [...col.tasks, task] } : col)),
    )
  }

  const handleAddColumn = (title: string) => {
    const hues = [262, 205, 32, 152, 330, 190]
    setColumns((prev) => [
      ...prev,
      { id: uuid(), title, hue: hues[prev.length % hues.length]!, tasks: [] },
    ])
  }

  const handleDeleteColumn = (columnId: string) => {
    setColumns((prev) => prev.filter((col) => col.id !== columnId))
    setModal((current) => (current?.columnId === columnId ? null : current))
  }

  return (
    <div className="app-shell">
      <Background />
      <Header
        cardCount={cardCount}
        columnCount={columns.length}
        canCreate={columns.length > 0}
        onNewTask={() => {
          const first = columns[0]
          if (first) setModal({ columnId: first.id, task: null })
        }}
      />
      <main className="board-wrap">
        <Board
          columns={columns}
          reducedMotion={reducedMotion}
          onDragEnd={handleDragEnd}
          onEditTask={(task, columnId) => setModal({ columnId, task })}
          onDeleteTask={handleDeleteTask}
          onQuickAdd={handleQuickAdd}
          onDeleteColumn={handleDeleteColumn}
          onAddColumn={handleAddColumn}
        />
      </main>
      <TaskModal
        state={modal}
        columns={columns}
        onClose={() => setModal(null)}
        onSave={handleSave}
        onDelete={handleDeleteTaskById}
      />
    </div>
  )
}
