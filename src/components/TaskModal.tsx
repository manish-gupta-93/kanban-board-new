import { AnimatePresence, motion } from 'motion/react'
import { Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { PRIORITIES, PRIORITY_ORDER, TEAM } from '../data'
import { cn } from '../lib/utils'
import type { Column, Priority, Task } from '../types'
import TiltCard from './TiltCard'

export interface ModalState {
  columnId: string
  task: Task | null
}

export type TaskFields = Omit<Task, 'id' | 'createdAt'>

interface TaskModalProps {
  state: ModalState | null
  columns: Column[]
  onClose: () => void
  onSave: (columnId: string, fields: TaskFields, existingId?: string) => void
  onDelete: (taskId: string) => void
}

export default function TaskModal({ state, columns, onClose, onSave, onDelete }: TaskModalProps) {
  useEffect(() => {
    if (!state) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [state, onClose])

  return (
    <AnimatePresence>
      {state && (
        <ModalPanel
          key={`${state.task?.id ?? 'new'}-${state.columnId}`}
          state={state}
          columns={columns}
          onClose={onClose}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </AnimatePresence>
  )
}

interface PanelProps {
  state: ModalState
  columns: Column[]
  onClose: () => void
  onSave: (columnId: string, fields: TaskFields, existingId?: string) => void
  onDelete: (taskId: string) => void
}

function ModalPanel({ state, columns, onClose, onSave, onDelete }: PanelProps) {
  const { task } = state
  const [columnId, setColumnId] = useState(state.columnId)
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium')
  const [tagsText, setTagsText] = useState(task?.tags.join(', ') ?? '')
  const [assigneeName, setAssigneeName] = useState(task?.assignee?.name ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ? task.dueDate.slice(0, 10) : '')
  const [titleError, setTitleError] = useState<string | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setTitleError('Give the card a title before saving.')
      return
    }
    const assignee = TEAM.find((member) => member.name === assigneeName) ?? null
    const tags = [
      ...new Set(
        tagsText
          .split(',')
          .map((tag) => tag.trim().replace(/^#/, ''))
          .filter(Boolean),
      ),
    ]
    onSave(
      columnId,
      {
        title: trimmed,
        description: description.trim(),
        priority,
        tags,
        assignee,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
      },
      task?.id,
    )
  }

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={task ? 'Edit card' : 'New card'}
        initial={{ opacity: 0, y: 28, scale: 0.94, rotateX: 10 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, y: 16, scale: 0.96, rotateX: 6 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        style={{ transformPerspective: 1000 }}
        onClick={(event) => event.stopPropagation()}
      >
        <TiltCard max={3} className="modal-panel glass glare">
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {task ? 'Edit card' : 'New card'}
              </h2>
              <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}>
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <label className="field-block">
              <span className="field-label">Title</span>
              <input
                autoFocus
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value)
                  if (titleError) setTitleError(null)
                }}
                placeholder="e.g. Polish the drop animation"
                className={cn('field', titleError && 'field-error')}
                aria-invalid={titleError ? true : undefined}
              />
              {titleError && (
                <span className="field-hint" role="alert">
                  {titleError}
                </span>
              )}
            </label>

            <label className="field-block">
              <span className="field-label">Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="Add enough context for the next person to pick this up."
                className="field resize-none"
              />
            </label>

            <div className="field-block">
              <span className="field-label">Priority</span>
              <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Priority">
                {PRIORITY_ORDER.map((key) => {
                  const meta = PRIORITIES[key]
                  const active = priority === key
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPriority(key)}
                      className={cn('priority-option', active && 'active')}
                      style={
                        active
                          ? {
                              color: `hsl(${meta.hue} 90% 74%)`,
                              background: `hsl(${meta.hue} 90% 55% / 0.16)`,
                              borderColor: `hsl(${meta.hue} 90% 60% / 0.5)`,
                              boxShadow: `0 0 18px hsl(${meta.hue} 90% 55% / 0.25)`,
                            }
                          : undefined
                      }
                    >
                      {meta.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="field-block">
                <span className="field-label">Assignee</span>
                <select
                  value={assigneeName}
                  onChange={(event) => setAssigneeName(event.target.value)}
                  className="field"
                >
                  <option value="">Unassigned</option>
                  {TEAM.map((member) => (
                    <option key={member.name} value={member.name}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-block">
                <span className="field-label">Due date</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="field"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="field-block">
                <span className="field-label">Column</span>
                <select
                  value={columnId}
                  onChange={(event) => setColumnId(event.target.value)}
                  className="field"
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-block">
                <span className="field-label">Tags</span>
                <input
                  value={tagsText}
                  onChange={(event) => setTagsText(event.target.value)}
                  placeholder="design, motion"
                  className="field"
                />
              </label>
            </div>

            <div className="mt-1 flex items-center justify-between gap-2">
              {task ? (
                <button
                  type="button"
                  className="btn btn-ghost text-[hsl(0_90%_70%)]"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {task ? 'Save changes' : 'Add card'}
                </button>
              </div>
            </div>
          </form>
        </TiltCard>
      </motion.div>
    </motion.div>
  )
}
