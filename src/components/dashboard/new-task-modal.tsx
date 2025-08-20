import { useFormik } from "formik"
import * as Yup from "yup"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Calendar, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { toast } from "../hooks/toast-provider"
import { httpServices } from "../../services/http.service"
import { postTaskUrl } from "../../services/reqUrls.service"

interface TaskModalProps {
  selectedProject: number
  onClose: () => void
  onCreate: (task: Task) => void
}

const validationSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  description: Yup.string().required("Description is required"),
  status: Yup.string().oneOf(["To Do", "In Progress", "Done"]).required("Status is required"),
  priority: Yup.string().oneOf(["Low", "Medium", "High"]).required("Priority is required"),
  due_date: Yup.date().required("Due date is required"),
})

export default function NewTaskModal({ selectedProject, onClose, onCreate }: TaskModalProps) {
  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      status: null as null | "To Do" | "In Progress" | "Done",
      priority: null as null | "Low" | "Medium" | "High",
      due_date: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const body = { ...values, project_id: selectedProject, assignee_id: 3 }
        const res = await httpServices.postData(postTaskUrl, body)
        onCreate(res.data)
      } catch (error: any) {
        toast({ title: "Error saving task.", description: error?.message ?? '' })
      }
    },
  })

  const { values, errors, touched, handleChange, handleSubmit, setFieldValue } = formik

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
            <span className="truncate">{values.title || 'New Task'}</span>
            <div className="flex items-center space-x-2 mr-10">
              <Badge className={values.priority ? priorityColors[values.priority] : ''} variant="secondary">
                {values.priority}
              </Badge>
              {values.status && <Badge variant="outline" className="flex items-center">
                {statusIcons[values.status]}
                <span className="ml-1 capitalize">{values.status.replace("-", " ")}</span>
              </Badge>}
            </div>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex space-x-6 h-full">
          <div className="flex-1 space-y-6 m-[10px]">
            <div className="flex space-x-4 border-b">
              <Button variant={"default"} size="sm">Details</Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" value={values.title} onChange={handleChange} />
                {touched.title && errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" value={values.description} onChange={handleChange} rows={4} />
                {touched.description && errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={values.status as any} onValueChange={(v) => setFieldValue("status", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null as any}>Select Status</SelectItem>
                      <SelectItem value="To Do">To Do</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                  {touched.status && errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={values.priority as any} onValueChange={(v) => setFieldValue("priority", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null as any}>Select Priority</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                  {touched.priority && errors.priority && <p className="text-sm text-red-500">{errors.priority}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="due_date">Due Date</Label>
                <Input id="due_date" name="due_date" type="date" value={values.due_date} onChange={handleChange} />
                {touched.due_date && errors.due_date && <p className="text-sm text-red-500">{errors.due_date}</p>}
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </div>

          <div className="w-64 space-y-4 border-l m-[10px] pl-[10px]">
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Due Date
              </h4>
              <p className="text-sm text-muted-foreground">
                {values.due_date ? new Date(values.due_date).toLocaleDateString() : "No due date"}
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Timestamps</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Created: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
