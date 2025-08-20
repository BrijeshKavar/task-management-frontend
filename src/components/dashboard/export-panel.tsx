import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Button } from "../ui/button"
import { Download } from "lucide-react"

interface ExportPanelProps {
  tasks: Task[]
  onClose: () => void
}

export default function ExportPanel({ tasks, onClose }: ExportPanelProps) {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)

    // Simulate export process
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Create mock download
    const data = generateCSV(tasks)

    const blob = new Blob([data], {
      type: "text/csv",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `tasks-export.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setLoading(false)
    onClose()
  }

  const generateCSV = (tasks: Task[]) => {
    const headers = ["Title", "Description", "Status", "Priority", "Assignee", "Due Date", "Created", "Updated"]
    const rows = tasks.map((task) => [
      task.title,
      task.description,
      task.status,
      task.priority,
      task.assignee.name,
      task.due_date ? new Date(task.due_date).toLocaleDateString() : "",
      new Date(task.created_at).toLocaleDateString(),
      new Date(task.updated_at).toLocaleDateString(),
    ])

    return [headers, ...rows].map((row) => row.join(",")).join("\n")
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Export Tasks
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              CSV file will include all task details in spreadsheet format
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={loading}>
              {loading ? "Exporting..." : `Export CSV`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
