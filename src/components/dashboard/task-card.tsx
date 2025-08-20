import { useFormik } from "formik"
import * as Yup from "yup"
import type React from "react"
import { Card, CardContent } from "../ui/card"
import { Badge } from "../ui/badge"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { Calendar, MessageSquare, AlertTriangle } from "lucide-react"

interface TaskCardProps {
  task: Task
  onClick: () => void
}

const priorityColors = {
  Low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  High: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
}

const validationSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  description: Yup.string().required("Description is required"),
  status: Yup.string().oneOf(["To Do", "In Progress", "Done"]).required("Status is required"),
  priority: Yup.string().oneOf(["Low", "Medium", "High"]).required("Priority is required"),
  due_date: Yup.date().required("Due date is required"),
})

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "Done"

  const formik = useFormik({
    initialValues: {
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      due_date: task.due_date?.split("T")[0] || "",
    },
    validationSchema,
    onSubmit: () => {},
  })

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".checkbox-container")) return
    onClick()
  }

  const { errors, touched } = formik

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${isOverdue ? "border-red-300 dark:border-red-700" : ""}`}
      onClick={handleCardClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <Badge className={priorityColors[task.priority]} variant="secondary">
            {task.priority}
          </Badge>
        </div>

        <h4 className="font-medium mb-2 line-clamp-2">{task.title}</h4>
        {touched.title && errors.title && <p className="text-xs text-red-500 mb-1">{errors.title}</p>}

        {task.description && (
          <>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{task.description}</p>
            {touched.description && errors.description && <p className="text-xs text-red-500 mb-1">{errors.description}</p>}
          </>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          {task.due_date && (
            <div className={`flex items-center ${isOverdue ? "text-red-600 dark:text-red-400" : ""}`}>
              {isOverdue && <AlertTriangle className="h-3 w-3 mr-1" />}
              <Calendar className="h-3 w-3 mr-1" />
              {new Date(task.due_date).toLocaleDateString()}
            </div>
          )}
          {touched.due_date && errors.due_date && <p className="text-xs text-red-500">{errors.due_date}</p>}

          <div className="flex items-center space-x-2">
            {task.activityLogs.length > 0 && (
              <div className="flex items-center">
                <MessageSquare className="h-3 w-3 mr-1" />
                {task.activityLogs.length}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center justify-between gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs">{task.assignee.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span>{task.assignee.name}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
