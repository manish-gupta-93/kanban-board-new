import { Droppable } from '@hello-pangea/dnd'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { cn } from '../lib/utils'
import type { Column as ColumnType, Task } from '../types'
import TaskCard from './TaskCard'

interface ColumnProps {
  column: ColumnType
  index: number
  onEditTask: (task: Task, columnId: string) => void
  onDeleteTask: (columnId: string, taskId: string, slotEl: HTMLElement) => void
  onQuickAdd: (columnId: string, title: string) => void
  onDeleteColumn: (columnId: string) => void
}

export default function Column({
  column,
  index,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
  onDeleteColumn,
}: ColumnProps) {
  const [composing, setComposing] = useState(false)
  const [title, setTitle] = useState('')
  const [confirming, setConfirming] = useState(false)
  const confirmTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(confirmTimer.current), [])

  const askDelete = () => {
    setConfirming(true)
    window.clearTimeout(confirmTimer.current)
    confirmTimer.current = window.setTimeout(() => setConfirming(false), 3000)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onQuickAdd(column.id, trimmed)
    setTitle('')
  }

  return (
    <section
      className="column-slot"
      style={{ '--col-hue': column.hue, animationDelay: `${index * 90}ms` } as CSSProperties}
      aria-label={`${column.title} column, ${column.tasks.length} tasks`}
    >
      <div className="board-column glass">
        <header className="column-head">
          <span className="column-dot" aria-hidden="true" />
          <h3 className="column-title">{column.title}</h3>
          <span className="count-badge">{column.tasks.length}</span>
          <div className="column-tools">
            {confirming ? (
              <>
                <span className="confirm-label">Delete?</span>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={`Confirm delete ${column.title} column`}
                  onClick={() => onDeleteColumn(column.id)}
                >
                  <Check size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Cancel delete"
                  onClick={() => setConfirming(false)}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </>
            ) : (
              <button
                type="button"
                className="icon-btn"
                aria-label={`Delete ${column.title} column`}
                onClick={askDelete}
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <Droppable droppableId={column.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn('column-body kanban-scroll', snapshot.isDraggingOver && 'is-over')}
            >
              {column.tasks.map((task, i) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={i}
                  onEdit={(t) => onEditTask(t, column.id)}
                  onDelete={(id, el) => onDeleteTask(column.id, id, el)}
                />
              ))}
              {column.tasks.length === 0 && !snapshot.isDraggingOver && (
                <div className="drop-hint">Drop cards here</div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        <footer className="column-foot">
          {composing ? (
            <form onSubmit={submit} className="composer">
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setComposing(false)
                }}
                placeholder="What needs doing?"
                aria-label={`New card title in ${column.title}`}
                className="field composer-input"
              />
              <div className="flex gap-1.5">
                <button type="submit" className="btn btn-primary btn-sm">
                  Add card
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setComposing(false)
                    setTitle('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button type="button" className="add-card-btn" onClick={() => setComposing(true)}>
              <Plus size={14} aria-hidden="true" />
              Add card
            </button>
          )}
        </footer>
      </div>
    </section>
  )
}
