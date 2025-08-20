import { useState } from "react"
import { Droppable, Draggable } from "react-beautiful-dnd"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import TaskCard from "../dashboard/task-card"
import { Search, Filter } from "lucide-react"

interface KanbanBoardProps {
  tasks: Task[]
  onTaskClick: (task?: Task) => void
  filters: {
    status: string
    priority: string
    assignee: string
    search: string
  }
  onFiltersChange: (filters: any) => void
  loading: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export default function KanbanBoard({
  tasks,
  onTaskClick,
  filters,
  onFiltersChange,
  loading,
  hasMore,
  onLoadMore,
}: KanbanBoardProps) {
  const [showFilters, setShowFilters] = useState(false)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold">Project Board</h2>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks by title or assignee..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="pl-10"
            />
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select value={filters.status} onValueChange={(value: string) => onFiltersChange({ ...filters, status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null as any}>All Statuses</SelectItem>
                  <SelectItem value="To Do">To Do</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Done">Done</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.priority}
                onValueChange={(value: string) => onFiltersChange({ ...filters, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null as any}>All Priorities</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex-1 overflow-x-auto">
        <div className="flex h-full min-w-max">
          <div className="flex-1 min-w-80 p-4">
            <div className="h-full flex flex-col">
              <div className={`bg-gray-100 dark:bg-gray-800 rounded-lg p-3 mb-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">Tasks</h3>
                    <Badge variant="secondary">{tasks.length}</Badge>
                  </div>
                  <Button onClick={() => onTaskClick()}>Create task</Button>
                </div>
              </div>

              <Droppable droppableId={"1"}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 space-y-3 min-h-32 rounded-lg p-2 transition-colors ${
                      snapshot.isDraggingOver ? "bg-muted/50 border-2 border-dashed border-primary" : ""
                    }`}
                  >
                    {tasks.length > 0 ? (
                      <>
                        {tasks.sort((a, b) => a.order_index - b.order_index).map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`${snapshot.isDragging ? "rotate-2 scale-105" : ""}`}
                              >
                                <TaskCard
                                  task={task}
                                  onClick={() => onTaskClick(task)}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </>
                    ) : (
                      <div className="text-center">No tasks found!</div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          </div>
        </div>
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="p-4 border-t text-center">
          <Button onClick={onLoadMore} disabled={loading} variant="outline">
            {loading ? "Loading..." : "Load More Tasks"}
          </Button>
        </div>
      )}
    </div>
  )
}
