import { useState } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Badge } from "../ui/badge"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { ScrollArea } from "../ui/scroll-area"
import {
  Calendar,
  User,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { toast } from "../hooks/toast-provider"
import { httpServices } from "../../services/http.service"
import { updateTaskUrl } from "../../services/reqUrls.service"

interface TaskModalProps {
  selectedProject: number
  task: Task
  onClose: () => void
  onUpdate: (task: Task) => void
}

const mockActivityLog = [
  {
    id: "1",
    user: { name: "John Doe", avatar: "/abstract-geometric-shapes.png" },
    action: "moved task from To Do to In Progress",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    user: { name: "Jane Smith", avatar: "/abstract-geometric-shapes.png" },
    action: "updated priority to High",
    timestamp: "1 day ago",
  },
  {
    id: "3",
    user: { name: "Mike Johnson", avatar: "/abstract-geometric-shapes.png" },
    action: "added comment",
    timestamp: "2 days ago",
  },
  {
    id: "4",
    user: { name: "Sarah Wilson", avatar: "/abstract-geometric-shapes.png" },
    action: "created task",
    timestamp: "3 days ago",
  },
]

export default function TaskModal({ selectedProject, task, onClose, onUpdate }: TaskModalProps) {
  const [editedTask, setEditedTask] = useState<Task>(task)
  const [activeTab, setActiveTab] = useState<"details" | "activity">("details")

  const formik = useFormik({
    initialValues: {
      title: task.title,
      description: task.description,
    },
    validationSchema: Yup.object({
      title: Yup.string().required("Title is required"),
      description: Yup.string().required("Description is required"),
    }),
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        const body = {
          title: values.title,
          description: values.description,
          status: editedTask.status,
          priority: editedTask.priority,
          due_date: editedTask.due_date,
          project_id: selectedProject,
          assignee_id: editedTask.assignee.id,
        }
        await httpServices.patchData(updateTaskUrl(editedTask.id), body)
        onUpdate({
          ...editedTask,
          ...values,
          updated_at: new Date().toISOString(),
        })
      } catch (error: any) {
        toast({
          title: "Error saving task.",
          description: error?.message ?? "",
        })
      }
    },
  })

  const priorityColors = {
    Low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    Medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    High: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  }

  const statusIcons = {
    "To Do": <AlertCircle className="h-4 w-4" />,
    "In Progress": <Clock className="h-4 w-4" />,
    "Done": <CheckCircle className="h-4 w-4" />,
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-hidden max-w-[800px] bg-[#212121]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="truncate">{editedTask.title}</span>
            <div className="flex items-center space-x-2 mr-10">
              <Badge className={priorityColors[editedTask.priority]} variant="secondary">
                {editedTask.priority}
              </Badge>
              <Badge variant="outline" className="flex items-center">
                {statusIcons[editedTask.status]}
                <span className="ml-1 capitalize">{editedTask.status.replace("-", " ")}</span>
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex space-x-6 h-full">
          <div className="flex-1 space-y-6 m-[10px]">
            <div className="flex space-x-4 border-b">
              <Button
                variant={activeTab === "details" ? "default" : "ghost"}
                onClick={() => setActiveTab("details")}
                size="sm"
              >
                Details
              </Button>
              <Button
                variant={activeTab === "activity" ? "default" : "ghost"}
                onClick={() => setActiveTab("activity")}
                size="sm"
              >
                Activity
              </Button>
            </div>

            {activeTab === "details" ? (
              <form onSubmit={formik.handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formik.values.title}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.title && formik.errors.title && (
                    <p className="text-sm text-red-500">{formik.errors.title}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    rows={4}
                  />
                  {formik.touched.description && formik.errors.description && (
                    <p className="text-sm text-red-500">{formik.errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={editedTask.status}
                      onValueChange={(value: Task["status"]) =>
                        setEditedTask((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="To Do">To Do</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={editedTask.priority}
                      onValueChange={(value: Task["priority"]) =>
                        setEditedTask((prev) => ({ ...prev, priority: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={editedTask.due_date ? editedTask.due_date.split("T")[0] : ""}
                    onChange={(e) =>
                      setEditedTask((prev) => ({
                        ...prev,
                        due_date: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : new Date().toISOString(),
                      }))
                    }
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Changes</Button>
                </div>
              </form>
            ) : (
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  <h3 className="font-semibold">Activity Log</h3>
                  {mockActivityLog.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={activity.user.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{activity.user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{activity.user.name}</span> {activity.action}
                        </p>
                        <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>

          <div className="w-64 space-y-4 border-l m-[10px] pl-[10px]">
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <User className="h-4 w-4 mr-2" />
                Assignee
              </h4>
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{editedTask.assignee.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="text-sm">{editedTask.assignee.name}</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Due Date
              </h4>
              <p className="text-sm text-muted-foreground">
                {editedTask.due_date
                  ? new Date(editedTask.due_date).toLocaleDateString()
                  : "No due date"}
              </p>
            </div>

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center">
                <MessageSquare className="h-4 w-4 mr-1" />
                {editedTask.activityLogs.length} comments
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Timestamps</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Created: {new Date(editedTask.created_at).toLocaleDateString()}</p>
                <p>Updated: {new Date(editedTask.updated_at).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
