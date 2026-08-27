import { Draggable } from '@hello-pangea/dnd'
import { CalendarDays, GripVertical, SquarePen, Trash2 } from 'lucide-react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { PRIORITIES } from '../data'
import { cn, initials } from '../lib/utils'
import type { Task } from '../types'
import TiltCard from './TiltCard'

interface TaskCardProps {
  task: Task
  index: number
  onEdit: (task: Task) => void
  onDelete: (taskId: string, slotEl: HTMLElement) => void
}

function formatDue(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function isOverdue(iso: string): boolean {
  const due = new Date(iso)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return due.getTime() < today.getTime()
}

export default function TaskCard({ task, index, onEdit, onDelete }: TaskCardProps) {
  const priority = PRIORITIES[task.priority]

  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    const slot = event.currentTarget.closest<HTMLElement>('.card-slot')
    onDelete(task.id, slot ?? event.currentTarget)
  }

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onEdit(task)
    }
  }

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="card-slot"
          style={{ ...provided.draggableProps.style, animationDelay: `${Math.min(index, 8) * 60}ms` }}
        >
          <TiltCard
            disabled={snapshot.isDragging}
            className={cn('task-card glass glare group', snapshot.isDragging && 'is-dragging')}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => onEdit(task)}
              onKeyDown={handleKey}
              aria-label={`Edit task: ${task.title}`}
              className="flex flex-col gap-2.5 outline-none"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="priority-chip"
                  style={{
                    color: `hsl(${priority.hue} 90% 72%)`,
                    background: `hsl(${priority.hue} 90% 55% / 0.14)`,
                    borderColor: `hsl(${priority.hue} 90% 60% / 0.35)`,
                  }}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: `hsl(${priority.hue} 90% 62%)` }}
                  />
                  {priority.label}
                </span>
                {task.dueDate && (
                  <span className={cn('due-chip', isOverdue(task.dueDate) && 'overdue')}>
                    <CalendarDays size={12} aria-hidden="true" />
                    {formatDue(task.dueDate)}
                  </span>
                )}
              </div>

              <h4 className="card-title">{task.title}</h4>
              {task.description && <p className="card-desc line-clamp-2">{task.description}</p>}

              {task.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-0.5 flex items-center justify-between">
                {task.assignee ? (
                  <span
                    className="avatar"
                    title={task.assignee.name}
                    style={{
                      background: `linear-gradient(135deg, hsl(${task.assignee.hue} 70% 45%), hsl(${task.assignee.hue + 40} 70% 40%))`,
                    }}
                  >
                    {initials(task.assignee.name)}
                  </span>
                ) : (
                  <span className="avatar avatar-empty" title="Unassigned" aria-label="Unassigned">
                    ?
                  </span>
                )}

                <div className="card-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Edit task"
                    onClick={(event) => {
                      event.stopPropagation()
                      onEdit(task)
                    }}
                  >
                    <SquarePen size={13} aria-hidden="true" />
                  </button>
                  <button type="button" className="icon-btn danger" aria-label="Delete task" onClick={handleDelete}>
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                  <span className="drag-hint" aria-hidden="true">
                    <GripVertical size={14} />
                  </span>
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
      )}
    </Draggable>
  )
}
