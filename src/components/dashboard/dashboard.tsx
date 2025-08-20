import { useState, useEffect } from "react"
import { DragDropContext, type DropResult } from "react-beautiful-dnd"
import Sidebar from "./sidebar"
import KanbanBoard from "./kanban-board"
import TaskModal from "./task-modal"
import ExportPanel from "./export-panel"
import { useToast } from "../hooks/toast-provider"
import { httpServices } from "../../services/http.service"
import { getProjectsUrl, getTasksUrl, updateOrderIndexUrl } from "../../services/reqUrls.service"
import { useDebounce } from "@uidotdev/usehooks";
import NewTaskModal from "./new-task-modal"

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[] | null>(null)
  const [selectedProject, setSelectedProject] = useState<number | null>(null)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [createNewTask, setCreateNewTask] = useState(false)
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    assignee: "",
    search: "",
  })
  const [showExport, setShowExport] = useState(false)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const { toast } = useToast()

  const debounced = useDebounce(filters.search, 300);

  useEffect(() => {
    getProjects()
  }, [])

  useEffect(() => {
    setPage(1)
    fetchTasks(1)
  }, [selectedProject, filters.assignee, filters.priority, filters.status])

  useEffect(() => {
    fetchTasks(1);
  }, [debounced]);

  useEffect(() => {
    setPage(1)
  }, [filters.search])

  const getProjects = async () => {
    try {
      const response = await httpServices.getData(getProjectsUrl)
      if (response.data?.[0]?.id) {
        setProjects(response.data)
        setSelectedProject(response.data?.[0]?.id)
      }
    } catch (error: any) {
      toast({
        title: "Error fetching projects.",
        description: error?.message ?? '',
      })
    }
  }

  const fetchTasks = async (pageNum = 1) => {
    try {
      if (!selectedProject) {
        return
      }
      setLoading(true)

      let reqUrl = `${getTasksUrl(selectedProject)}?recordPerPage=${5}&pageNumber=${pageNum}`
      if (filters.search) reqUrl += `&search=${filters.search}`
      if (filters.status) reqUrl += `&status=${filters.status}`
      if (filters.priority) reqUrl += `&priority=${filters.priority}`
      if (filters.assignee) reqUrl += `&assignee=${filters.assignee}`

      const response = await httpServices.getData(reqUrl)

      if (pageNum === 1) {
        setTasks(response.data.results)
      } else {
        setTasks((prev) => [...prev, ...response.data.results])
      }

      setHasMore(response.data.total > tasks.length + response.data.results.length)
    } catch (error: any) {
      toast({
        title: "Error fetching tasks.",
        description: error?.message ?? '',
      })
    } finally {
      setLoading(false)
    }
  }

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchTasks(nextPage)
  }

  const updateOrderIndex = async (order: number[]) => {
    try {
      if (!selectedProject) return
      await httpServices.patchData(updateOrderIndexUrl(selectedProject), { order })
    } catch (error: any) {
      toast({
        title: "Error while updating order index",
        description: error?.message || ""
      })

    }
  }

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const { source, destination } = result

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return
    }

    setTasks((prev) => {
      const prevTasks: Task[] = [...prev]
      const [moved] = prevTasks.splice(source.index, 1)
      prevTasks.splice(destination.index, 0, moved)
      const newTasks = prevTasks.map((task, ind) => ({ ...task, order_index: ind + 1 }))
      updateOrderIndex(newTasks.map(task => task.id))
      return newTasks
    })

    toast({
      title: "Task Moved",
    })
  }

  const updateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)))
    setSelectedTask(null)

    toast({
      title: "Task Updated",
      description: "Task has been successfully updated",
    })
  }

  const createTask = (newTask: Task) => {
    setTasks((prev) => [...prev, newTask])
    setCreateNewTask(false)

    toast({
      title: "Task Created",
      description: "Task has been successfully created",
    })
  }

  const overdueTasksCount = tasks.filter(
    (task) => task.due_date && new Date(task.due_date) < new Date() && task.status !== "Done",
  ).length

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        projects={projects}
        selectedProject={selectedProject}
        onProjectSelect={setSelectedProject}
        overdueCount={overdueTasksCount}
        onShowExport={() => setShowExport(true)}
      />

      <main className="flex-1 overflow-hidden">
        <DragDropContext onDragEnd={handleDragEnd}>
          <KanbanBoard
            tasks={tasks}
            onTaskClick={(task?: Task) => task ? setSelectedTask(task) : setCreateNewTask(true)}
            filters={filters}
            onFiltersChange={setFilters}
            loading={loading}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        </DragDropContext>
      </main>

      {selectedProject && selectedTask && <TaskModal selectedProject={selectedProject} task={selectedTask} onClose={() => setSelectedTask(null)} onUpdate={updateTask} />}

      {selectedProject && createNewTask && <NewTaskModal selectedProject={selectedProject} onClose={() => setCreateNewTask(false)} onCreate={createTask} />}

      {showExport && <ExportPanel tasks={tasks} onClose={() => setShowExport(false)} />}
    </div>
  )
}
