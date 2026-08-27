import type { Assignee, Column, Priority } from './types'

export const PRIORITIES: Record<Priority, { label: string; hue: number }> = {
  low: { label: 'Low', hue: 152 },
  medium: { label: 'Medium', hue: 205 },
  high: { label: 'High', hue: 32 },
  urgent: { label: 'Urgent', hue: 0 },
}

export const PRIORITY_ORDER: Priority[] = ['low', 'medium', 'high', 'urgent']

export const TEAM: Assignee[] = [
  { name: 'Maya Chen', hue: 262 },
  { name: 'Arjun Patel', hue: 205 },
  { name: 'Sofia Reyes', hue: 330 },
  { name: "Liam O'Connor", hue: 152 },
]

const day = 86_400_000
const due = (daysFromNow: number) => new Date(Date.now() + daysFromNow * day).toISOString()

export function seedColumns(): Column[] {
  return [
    {
      id: 'col-backlog',
      title: 'Backlog',
      hue: 262,
      tasks: [
        {
          id: 'task-spike-webgl',
          title: 'Spike: WebGL background performance',
          description:
            'Prototype the aurora background in WebGL and measure frame time on mid-tier laptops.',
          priority: 'high',
          tags: ['research', 'performance'],
          assignee: TEAM[1]!,
          dueDate: due(9),
          createdAt: Date.now() - 6 * day,
        },
        {
          id: 'task-empty-states',
          title: 'Design empty-state illustrations',
          description: 'Cover boards, search, and archive views with a consistent 3D style.',
          priority: 'medium',
          tags: ['design', 'illustration'],
          assignee: TEAM[2]!,
          dueDate: due(6),
          createdAt: Date.now() - 5 * day,
        },
        {
          id: 'task-onboarding-emails',
          title: 'Write onboarding email sequence',
          description: 'Three short emails: welcome, first board, invite the team.',
          priority: 'low',
          tags: ['copy'],
          assignee: TEAM[0]!,
          dueDate: due(12),
          createdAt: Date.now() - 4 * day,
        },
        {
          id: 'task-a11y-audit',
          title: 'Audit keyboard navigation',
          description: 'Every action reachable without a pointer; visible focus rings throughout.',
          priority: 'medium',
          tags: ['a11y'],
          assignee: null,
          dueDate: due(14),
          createdAt: Date.now() - 3 * day,
        },
      ],
    },
    {
      id: 'col-inprogress',
      title: 'In Progress',
      hue: 205,
      tasks: [
        {
          id: 'task-tilt-pass',
          title: '3D card tilt & glare pass',
          description:
            'Pointer-tracked tilt with a specular glare highlight. Must hold 60fps while dragging.',
          priority: 'urgent',
          tags: ['motion', 'ui'],
          assignee: TEAM[0]!,
          dueDate: due(1),
          createdAt: Date.now() - 2 * day,
        },
        {
          id: 'task-dnd',
          title: 'Drag and drop across columns',
          description: 'Smooth reorder with drop placeholders and spring settle on release.',
          priority: 'high',
          tags: ['interaction'],
          assignee: TEAM[1]!,
          dueDate: due(2),
          createdAt: Date.now() - 2 * day,
        },
        {
          id: 'task-persist',
          title: 'Persist boards to localStorage',
          description: 'Hydrate on load with a graceful fallback to the seed board.',
          priority: 'medium',
          tags: ['core'],
          assignee: TEAM[3]!,
          dueDate: due(4),
          createdAt: Date.now() - day,
        },
      ],
    },
    {
      id: 'col-review',
      title: 'Review',
      hue: 32,
      tasks: [
        {
          id: 'task-tokens',
          title: 'Dark theme token refactor',
          description:
            'Move every hardcoded hex into the HSL token set and derive hover states with color-mix().',
          priority: 'high',
          tags: ['design-system'],
          assignee: TEAM[2]!,
          dueDate: due(-1),
          createdAt: Date.now() - 3 * day,
        },
        {
          id: 'task-release-notes',
          title: 'Release notes for v2.3',
          description: 'Lead with the new motion system; keep the changelog scannable.',
          priority: 'low',
          tags: ['copy', 'release'],
          assignee: TEAM[0]!,
          dueDate: due(3),
          createdAt: Date.now() - day,
        },
      ],
    },
    {
      id: 'col-done',
      title: 'Done',
      hue: 152,
      tasks: [
        {
          id: 'task-data-model',
          title: 'Board data model & seed content',
          description: 'Columns, tasks, priorities, and assignees typed end to end.',
          priority: 'medium',
          tags: ['core'],
          assignee: TEAM[1]!,
          dueDate: due(-3),
          createdAt: Date.now() - 8 * day,
        },
        {
          id: 'task-material',
          title: 'Column glass material study',
          description: 'Blur, border gradient, and depth shadows tuned for dark backgrounds.',
          priority: 'medium',
          tags: ['design'],
          assignee: TEAM[2]!,
          dueDate: due(-2),
          createdAt: Date.now() - 7 * day,
        },
        {
          id: 'task-scaffold',
          title: 'Project scaffolding with Vite + Tailwind 4',
          description: 'Tokens, lint, and type-check all green from day one.',
          priority: 'low',
          tags: ['setup'],
          assignee: TEAM[3]!,
          dueDate: due(-6),
          createdAt: Date.now() - 9 * day,
        },
      ],
    },
  ]
}
