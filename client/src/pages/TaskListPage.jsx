import React from "react";
import Badge from "../components/Badge";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useContext } from "react";
import axios from "axios";
import { useState } from "react";
import { AuthContext } from "../context/AuthContext";

const TaskListPage = () => {
  const [tasks, setTasks] = useState([]);
  const [searchParams] = useSearchParams();
  const showAllTasks = searchParams.get("view") === "all";
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchTasks = async () => {
    try {
      const endpoint = showAllTasks ? "http://localhost:3001/api/all-tasks" : "http://localhost:3001/api/tasks";
      const headers = !showAllTasks ? { Authorization: `Bearer ${token}` } : {};
      
      const res = await axios.get(endpoint, { headers });
      const data = res.data;
      if (Array.isArray(data?.tasks)) setTasks(data.tasks);
      else if (Array.isArray(data)) setTasks(data);
      else setTasks([]);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const res = await axios.delete(
        `http://localhost:3001/api/tasks/${taskId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.status === 200) {
        setTasks(tasks.filter((task) => task.id !== taskId));
        console.log("Task deleted successfully");
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [showAllTasks, token]);
  
  console.log("Tasks:", tasks);

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    const isThisWeek = date <= nextWeek && date > tomorrow;

    if (isToday) return "Today";
    if (isTomorrow) return "Tomorrow";
    if (isThisWeek) return date.toLocaleDateString("en-US", { weekday: "short" });
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getDueDateColor = (dueDate) => {
    if (!dueDate) return "gray";
    const date = new Date(dueDate);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return "red";
    if (date < today) return "red";
    return "blue";
  };

  return (
    <div className="pt-5">
      <h1 className="text-2xl font-bold mb-5">My Tasks</h1>
      
      <div className="h-[400px] overflow-y-auto pr-2">
        {tasks.length === 0 ? (
          <p>No tasks available.</p>
        ) : (
          tasks.map((task) => {
            return (
              <div key={task.id} className="border p-3 rounded-md mb-5">
                <h3 className="text-lg font-semibold">
                  <span className="me-2">{task.title}</span>
                  <Badge
                    props={
                      task.status === "Pending"
                        ? { color: "blue", text: "Pending" }
                        : task.status === "working"
                        ? { color: "yellow", text: "Working" }
                        : task.status === "Completed"
                        ? { color: "green", text: "Completed" }
                        : { color: "red", text: "Failed" }
                    }
                  />
                </h3>
                <p className="line-clamp-2 mb-3">{task.description}</p>
                {task.dueDate && (
                  <p className="text-sm mb-3" style={{ color: getDueDateColor(task.dueDate) }}>
                    📅 Due: {formatDueDate(task.dueDate)}
                  </p>
                )}
                <div className="flex gap-5 items-center">
                  <Link
                    to={`/task/${task.id}`}
                    state={{ task }}
                    className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm  text-center inline-flex items-center p-2"
                  >
                    <svg
                      className="w-5 h-5"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        d="M21 12c0 1.2-4.03 6-9 6s-9-4.8-9-6c0-1.2 4.03-6 9-6s9 4.8 9 6Z"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  </Link>
                  {task.userId === user?.id && (
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm  text-center inline-flex items-center p-2"
                    >
                      <svg
                        className="w-5 h-5"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TaskListPage;
