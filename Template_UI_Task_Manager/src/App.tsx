import FilterControls from "./components/FilterControls";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "./stores/store";
import type { AppDispatch } from "./stores/store";
import {
  fetchTasks,
  addTask,
  toggleTask,
  deleteTask,
} from "./features/task/taskSlice";

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, status } = useSelector((state: RootState) => state.tasks);

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    search: "",
  });

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleAdd = (title: string, priority: "low" | "medium" | "high") => {
    // Map sang kiểu API (priority viết hoa chữ cái đầu)
    dispatch(
      addTask({
        taskName: title,
        priority: capitalize(priority) as "Low" | "Medium" | "High",
      })
    );
  };

  const handleToggle = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) dispatch(toggleTask(task));
  };

  const handleDelete = (id: string) => {
    dispatch(deleteTask(id));
  };

  const filteredTasks = tasks.filter((t) => {
    const matchStatus =
      filters.status === "all" ||
      (filters.status === "completed" && t.completed) ||
      (filters.status === "active" && !t.completed);

    const matchPriority =
      filters.priority === "all" ||
      t.priority.toLowerCase() === filters.priority;

    const matchSearch = t.taskName
      .toLowerCase()
      .includes(filters.search.toLowerCase());

    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>
      <TaskForm onAdd={handleAdd} />
      <FilterControls
        status={filters.status}
        priority={filters.priority}
        search={filters.search}
        onStatusChange={(status) => setFilters({ ...filters, status })}
        onPriorityChange={(priority) => setFilters({ ...filters, priority })}
        onSearchChange={(search) => setFilters({ ...filters, search })}
      />
      <div>
        {status === "loading" && <p>Đang tải...</p>}
        {filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            id={task.id}
            title={task.taskName}
            completed={task.completed}
            priority={task.priority.toLowerCase() as "low" | "medium" | "high"}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
};

// helper để chuẩn hóa priority
function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default App;
