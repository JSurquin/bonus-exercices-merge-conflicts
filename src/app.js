// Application principale – Gestionnaire de tâches
const APP_VERSION = "2.1.0";
const APP_NAME = "TaskManager";

class TaskManager {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  addTask(title, priority = "medium", assignee = null) {
    const task = {
      id: this.nextId++,
      title,
      priority,
      assignee,
      status: "todo",
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }

  getTasksByPriority(priority) {
    return this.tasks.filter((t) => t.priority === priority);
  }

  updateStatus(id, status) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) task.status = status;
    return task;
  }

  getSummary() {
    return {
      total: this.tasks.length,
      todo: this.tasks.filter((t) => t.status === "todo").length,
      inProgress: this.tasks.filter((t) => t.status === "in-progress").length,
      done: this.tasks.filter((t) => t.status === "done").length,
    };
  }
}

module.exports = { TaskManager, APP_VERSION, APP_NAME };
