interface User {
  id: string
  name: string
}

interface Task {
  id: number
  order_index: number
  title: string
  description: string
  status: "To Do" | "In Progress" | "Done"
  priority: "Low" | "Medium" | "High"
  due_date: string
  assignee: User
  activityLogs: []
  created_at: string
  updated_at: string
}

interface Project {
  id: number
  title: string
  description: string
}
