import { useEffect, useState } from "react";
import axios from "axios";

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newTask, setNewTask] = useState<string>("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editText, setEditText] = useState<string>("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Task[]>("http://localhost:3000/tasks");
      setTasks(res.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!newTask.trim()) return;
    try {
      const res = await axios.post<Task>("http://localhost:3000/tasks", {
        title: newTask,
        completed: false,
      });
      setTasks((prev) => [...prev, res.data]);
      setNewTask("");
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const deleteTask = async (id: number) => {
    try {
      await axios.delete(`http://localhost:3000/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const toggleTask = async (task: Task) => {
    try {
      const updated = { ...task, completed: !task.completed };
      await axios.put(`http://localhost:3000/tasks/${task.id}`, updated);
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updated : t))
      );
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setEditText(task.title);
  };

  const saveEdit = async () => {
    if (!editingTask) return;
    try {
      const updated = { ...editingTask, title: editText };
      await axios.put(
        `http://localhost:3000/tasks/${editingTask.id}`,
        updated
      );
      setTasks((prev) =>
        prev.map((t) => (t.id === editingTask.id ? updated : t))
      );
      setEditingTask(null);
      setEditText("");
    } catch (error) {
      console.error("Error saving edit:", error);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Todo List</h1>

      <div className="flex mb-4">
        <input
          className="border px-3 py-2 flex-1 rounded-l"
          type="text"
          placeholder="Thêm công việc..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button
          onClick={addTask}
          className="bg-blue-500 text-white px-4 py-2 rounded-r"
        >
          Thêm
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div
          className="border rounded p-2 max-h-64 overflow-y-auto"
          style={{ maxHeight: "250px" }}
        >
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex justify-between items-center p-2 border-b"
            >
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task)}
                />
                {editingTask?.id === task.id ? (
                  <input
                    className="border px-2 py-1"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                ) : (
                  <span
                    className={`${
                      task.completed ? "line-through text-gray-500" : ""
                    }`}
                  >
                    {task.title}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {editingTask?.id === task.id ? (
                  <button
                    onClick={saveEdit}
                    className="bg-green-500 text-white px-2 py-1 rounded"
                  >
                    Lưu
                  </button>
                ) : (
                  <button
                    onClick={() => startEdit(task)}
                    className="text-blue-500"
                  >
                    Sửa
                  </button>
                )}
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-500"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
