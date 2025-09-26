import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

interface Task {
  id: string;
  taskName: string;
  completed: boolean;
  priority: "High" | "Medium" | "Low";
}

interface TaskState {
  status: "idle" | "loading" | "succeeded" | "failed";
  tasks: Task[];
  error: string | null;
}

const initialState: TaskState = {
  status: "idle",
  tasks: [],
  error: null,
};

const API_URL = "http://localhost:8080/tasks";

export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async () => {
  const res = await axios.get<Task[]>(API_URL);
  return res.data;
});

export const addTask = createAsyncThunk(
  "tasks/addTask",
  async ({
    taskName,
    priority,
  }: {
    taskName: string;
    priority: "High" | "Medium" | "Low";
  }) => {
    const newTask: Omit<Task, "id"> = {
      taskName,
      completed: false,
      priority,
    };
    const res = await axios.post<Task>(API_URL, newTask);
    return res.data;
  }
);

export const toggleTask = createAsyncThunk(
  "tasks/toggleTask",
  async (task: Task) => {
    const updated = { ...task, completed: !task.completed };
    const res = await axios.put<Task>(`${API_URL}/${task.id}`, updated);
    return res.data;
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (id: string) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

export const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchTasks
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.status = "succeeded";
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Fetch failed";
      })
      // addTask
      .addCase(addTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.tasks.push(action.payload);
      })
      // toggleTask
      .addCase(toggleTask.fulfilled, (state, action: PayloadAction<Task>) => {
        const index = state.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.tasks[index] = action.payload;
      })
      // deleteTask
      .addCase(deleteTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      });
  },
});

export default taskSlice.reducer;
