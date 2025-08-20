export const loginUrl = "auth/login"

export const getProjectsUrl = "projects/list";
export const getTasksUrl = (projectId: number) => `projects/${projectId}/tasks`;
export const updateTaskUrl = (taskId: number) => `projects/task/${taskId}`;
export const postTaskUrl = "projects/task";
export const updateOrderIndexUrl = (projectId: number) => `projects/${projectId}/order`;