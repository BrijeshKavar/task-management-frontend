import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { useAuth } from "../hooks/auth-context"
import { Bell, Download, LogOut, ChevronDown } from "lucide-react"

interface SidebarProps {
  projects: Project[] | null
  selectedProject: number | null
  onProjectSelect: (projectId: number) => void
  overdueCount: number
  onShowExport: () => void
}

export default function Sidebar({
  projects,
  selectedProject,
  onProjectSelect,
  overdueCount,
  onShowExport,
}: SidebarProps) {
  const { user, logout } = useAuth()
  return (
    <div className={`bg-card border-r transition-all duration-300 w-64`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">TaskFlow</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* User Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start p-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar || "/placeholder.svg?height=32&width=32"} />
                <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="ml-2 text-left">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
              <ChevronDown className="ml-auto h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Overdue Tasks Notification */}
        {overdueCount > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <div className="flex items-center">
              <Bell className="h-4 w-4 text-red-600 dark:text-red-400" />
              <div className="ml-2">
                <p className="text-sm font-medium text-red-800 dark:text-red-200">Overdue Tasks</p>
                <p className="text-xs text-red-600 dark:text-red-400">
                  {overdueCount} task{overdueCount > 1 ? "s" : ""} overdue
                </p>
              </div>
              <Badge variant="destructive" className="ml-auto">
                {overdueCount}
              </Badge>
            </div>
          </div>
        )}

        {/* Projects */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Projects</h3>
          {projects?.map((project) => (
            <Button
              key={project.id}
              variant={selectedProject === project.id ? "secondary" : "ghost"}
              className="w-full justify-start"
              onClick={() => onProjectSelect(project.id)}
            >
              <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: "green" }} />
              <span className="truncate">{project.title}</span>
            </Button>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-4 border-t">
          <Button variant="outline" className="w-full justify-start bg-transparent" onClick={onShowExport}>
            <Download className="h-4 w-4 mr-2" />
            "Export"
          </Button>
        </div>
      </div>
    </div>
  )
}
