export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface Assignee {
  name: string
  hue: number
}

export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  tags: string[]
  assignee: Assignee | null
  dueDate: string | null
  createdAt: number
}

export interface Column {
  id: string
  title: string
  hue: number
  tasks: Task[]
}
