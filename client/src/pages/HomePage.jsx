import React from "react";
import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const HomePage = () => {
    const [task, setTask] = useState({ title: "", description: "", dueDate: "" });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { token } = useContext(AuthContext);

    const validateForm = () => {
        const newErrors = {};

        if (!task.title.trim()) {
            newErrors.title = "Title is required";
        } else if (task.title.trim().length > 255) {
            newErrors.title = "Title cannot exceed 255 characters";
        }

        if (!task.description.trim()) {
            newErrors.description = "Description is required";
        } else if (task.description.trim().length > 2000) {
            newErrors.description = "Description cannot exceed 2000 characters";
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const newErrors = validateForm();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            const res = await axios.post("http://localhost:3001/api/create-task", {
                ...task,
                status: "Pending"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(res.data);
            setTask({ title: "", description: "", dueDate: "" });
            alert("Task created successfully!");
        } catch (err) {
            if (err.response?.data?.error) {
                setErrors({ submit: err.response.data.error });
            } else {
                setErrors({ submit: "Error creating task" });
            }
            console.error("Error creating task:", err);
        } finally {
            setLoading(false);
        }
    };

  return (
    <div className="pt-5">
      <h1 className="text-2xl font-bold mb-8">Add Task</h1>

      <form onSubmit={handleSubmit}>
        <div className="mb-5">
          <label className="block mb-2 text-sm font-medium text-gray-900">
            Title
          </label>
          <input
            type="text"
            className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 ${
              errors.title ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Task title"
            value={task.title}
            onChange={(e) => {
              setTask({ ...task, title: e.target.value });
              if (errors.title) setErrors({ ...errors, title: "" });
            }}
          />
          {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title}</p>}
          <p className="text-gray-500 text-xs mt-1">{task.title.length}/255</p>
        </div>

        <div className="mb-5">
          <label className="block mb-2 text-sm font-medium text-gray-900">
            Description
          </label>
          <textarea
            rows="4"
            className={`block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border focus:ring-blue-500 focus:border-blue-500 ${
              errors.description ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Task description..."
            value={task.description}
            onChange={(e) => {
              setTask({ ...task, description: e.target.value });
              if (errors.description) setErrors({ ...errors, description: "" });
            }}
          ></textarea>
          {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
          <p className="text-gray-500 text-xs mt-1">{task.description.length}/2000</p>
        </div>

        <div className="mb-5">
          <label className="block mb-2 text-sm font-medium text-gray-900">
            Due Date (Optional)
          </label>
          <input
            type="date"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            value={task.dueDate}
            onChange={(e) => setTask({ ...task, dueDate: e.target.value })}
          />
        </div>

        {errors.submit && (
          <div className="mb-5 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {errors.submit}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center disabled:bg-blue-400"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default HomePage;