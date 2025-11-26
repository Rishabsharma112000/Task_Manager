import React, { useState, useContext } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import Badge from "../components/Badge";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

export default function ShowTask() {
    const { state } = useLocation();
    const taskData = state?.task;
    const navigate = useNavigate();
    const { token, user } = useContext(AuthContext);
    const [task, setTask] = useState(taskData || {});
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(taskData || {});
    const [saving, setSaving] = useState(false);
    const [editErrors, setEditErrors] = useState({});
    
    const isOwner = task?.userId === user?.id;

    function fmt(d) {
        if (!d) return "-";
        try {
            return new Date(d).toLocaleString();
        } catch {
            return d;
        }
    }

    async function handleDelete() {
        if (!task || !task.id) return;
        if (!isOwner) {
            alert("You can only delete your own tasks");
            return;
        }
        if (!window.confirm("Delete this task? This action cannot be undone.")) return;
        setSaving(true);
        try {
            const res = await axios.delete(`http://localhost:3001/api/tasks/${task.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 200) {
                console.log("Task deleted successfully");
                setSaving(false);
                navigate("/task-list");
            }
        } catch (err) {
            console.error("Error deleting task:", err);
            setSaving(false);
        }
    }

    function toggleStatus() {
        if (!task) return;
        setSaving(true);
        setTimeout(() => {
            const newStatus = task.status === "Pending" ? "Completed" : "Pending";
            setTask((t) => ({ ...t, status: newStatus, updatedAt: new Date().toISOString() }));
            setSaving(false);
        }, 200);
    }

    function handleEditClick() {
        if (!isOwner) {
            alert("You can only edit your own tasks");
            return;
        }
        setEditData({ ...task });
        setIsEditing(true);
    }

    function handleCancelEdit() {
        setIsEditing(false);
        setEditData({});
        setEditErrors({});
    }

    async function handleSaveEdit() {
        if (!task || !task.id) return;
        
        const newErrors = {};
        
        if (!editData.title?.trim()) {
            newErrors.title = "Title is required";
        } else if (editData.title.trim().length > 255) {
            newErrors.title = "Title cannot exceed 255 characters";
        }

        if (!editData.description?.trim()) {
            newErrors.description = "Description is required";
        } else if (editData.description.trim().length > 2000) {
            newErrors.description = "Description cannot exceed 2000 characters";
        }

        if (Object.keys(newErrors).length > 0) {
            setEditErrors(newErrors);
            return;
        }

        setEditErrors({});
        setSaving(true);
        try {
            const res = await axios.put(`http://localhost:3001/api/tasks/${task.id}`, {
                title: editData.title || task.title,
                description: editData.description || task.description,
                status: editData.status || task.status,
                dueDate: editData.dueDate || task.dueDate
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 200) {
                setTask(res.data.task);
                setIsEditing(false);
                setSaving(false);
                console.log("Task updated successfully");
            }
        } catch (err) {
            console.error("Error updating task:", err);
            if (err.response?.data?.error) {
                setEditErrors({ submit: err.response.data.error });
            }
            setSaving(false);
        }
    }

    function handleInputChange(e) {
        const { name, value } = e.target;
        setEditData((prev) => ({ ...prev, [name]: value }));
    }

    const hasChanges = () => {
        return (
            editData.title !== task.title ||
            editData.description !== task.description ||
            editData.status !== task.status ||
            editData.dueDate !== task.dueDate
        );
    };

    const formatDueDate = (dueDate) => {
        if (!dueDate) return "Set due date";
        const date = new Date(dueDate);
        return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {isEditing ? (
                    <div style={styles.editContainer}>
                        <h2 style={{ margin: "0 0 16px 0", fontSize: "20px" }}>Edit Task</h2>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Title</label>
                            <input
                                type="text"
                                name="title"
                                value={editData.title || ""}
                                onChange={handleInputChange}
                                style={{...styles.input, borderColor: editErrors.title ? "red" : "inherit"}}
                                placeholder="Task title"
                            />
                            {editErrors.title && <p style={{color: "red", fontSize: "12px", marginTop: "4px"}}>{editErrors.title}</p>}
                            <p style={{color: "#999", fontSize: "12px", marginTop: "4px"}}>{(editData.title || "").length}/255</p>
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Description</label>
                            <textarea
                                name="description"
                                value={editData.description || ""}
                                onChange={handleInputChange}
                                style={{ ...styles.input, ...styles.textarea, borderColor: editErrors.description ? "red" : "inherit" }}
                                placeholder="Task description"
                            />
                            {editErrors.description && <p style={{color: "red", fontSize: "12px", marginTop: "4px"}}>{editErrors.description}</p>}
                            <p style={{color: "#999", fontSize: "12px", marginTop: "4px"}}>{(editData.description || "").length}/2000</p>
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Status</label>
                            <select
                                name="status"
                                value={editData.status || "Pending"}
                                onChange={handleInputChange}
                                style={styles.input}
                            >
                                <option value="Pending">Pending</option>
                                <option value="working">Working</option>
                                <option value="Completed">Completed</option>
                                <option value="Failed">Failed</option>
                            </select>
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Due Date</label>
                            <input
                                type="date"
                                name="dueDate"
                                value={editData.dueDate ? editData.dueDate.split('T')[0] : ""}
                                onChange={handleInputChange}
                                style={styles.input}
                            />
                        </div>
                        <div style={styles.editActions}>
                            <button
                                onClick={handleSaveEdit}
                                disabled={saving || !hasChanges()}
                                style={{ ...styles.button, ...styles.success, opacity: (!hasChanges() && !saving) ? 0.5 : 1, cursor: (!hasChanges() && !saving) ? "not-allowed" : "pointer" }}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                disabled={saving}
                                style={styles.button}
                            >
                                Cancel
                            </button>
                        </div>
                        {editErrors.submit && (
                            <div style={{marginTop: "12px", padding: "12px", background: "#ffecec", border: "1px solid #f5c6c6", color: "#a00", borderRadius: "6px"}}>
                                {editErrors.submit}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <div style={styles.header}>
                            <div>
                                <h2 style={{ margin: "0 0 8px 0" }}>{task.title || "Untitled task"}</h2>
                                <div>
                                    <Badge props={{ color: task.status === "Pending" ? "blue" : task.status === "working" ? "yellow" : task.status === "Completed" ? "green" : "red", text: task.status || "Pending" }} />
                                </div>
                            </div>
                            <div style={styles.actions}>
                                <button onClick={handleEditClick} disabled={saving || !isOwner} style={{ ...styles.button, ...styles.linkButton, opacity: !isOwner ? 0.5 : 1, cursor: !isOwner ? "not-allowed" : "pointer" }}>
                                    Update
                                </button>
                                <button onClick={handleDelete} disabled={saving || !isOwner} style={{ ...styles.button, ...styles.danger, opacity: !isOwner ? 0.5 : 1, cursor: !isOwner ? "not-allowed" : "pointer" }}>
                                    Delete
                                </button>
                            </div>
                        </div>

                        {task.description ? (
                            <div style={styles.section}>
                                <strong>Description</strong>
                                <p style={{ whiteSpace: "pre-wrap" }}>{task.description}</p>
                            </div>
                        ) : null}

                        {task.dueDate ? (
                            <div style={styles.section}>
                                <strong>Due Date</strong>
                                <p>📅 {formatDueDate(task.dueDate)}</p>
                            </div>
                        ) : null}

                        <div style={styles.metaGrid}>
                            <div style={styles.metaItem}>
                                <small>Created</small>
                                <div>{fmt(task.createdAt)}</div>
                            </div>
                            <div style={styles.metaItem}>
                                <small>Updated</small>
                                <div>{fmt(task.updatedAt)}</div>
                            </div>
                            <div style={styles.metaItem}>
                                <small>ID</small>
                                <div style={{ fontSize: "12px", fontFamily: "monospace", wordBreak: "break-all" }}>{task.id || "-"}</div>
                            </div>
                        </div>

                        <div style={{ marginTop: 16 }}>
                            <Link to="/">← Back to tasks</Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: 20,
        display: "flex",
        justifyContent: "center",
    },
    card: {
        width: "100%",
        maxWidth: 780,
        border: "1px solid #e6e6e6",
        borderRadius: 8,
        padding: 20,
        boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
        background: "#fff",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
        gap: 12,
    },
    actions: {
        display: "flex",
        gap: 8,
        alignItems: "center",
    },
    button: {
        padding: "8px 12px",
        borderRadius: 6,
        border: "1px solid #ccc",
        background: "#f7f7f7",
        cursor: "pointer",
        textDecoration: "none",
        color: "#111",
        fontSize: "14px",
    },
    danger: {
        background: "#ffecec",
        borderColor: "#f5c6c6",
        color: "#a00",
    },
    success: {
        background: "#ecffec",
        borderColor: "#c6f5c6",
        color: "#0a0",
    },
    linkButton: {
        display: "inline-block",
        lineHeight: "normal",
    },
    row: {
        display: "flex",
        justifyContent: "space-between",
        padding: "8px 0",
        borderTop: "1px solid #f0f0f0",
        borderBottom: "1px solid #f0f0f0",
        marginTop: 8,
    },
    section: {
        marginTop: 12,
    },
    metaGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12,
        marginTop: 12,
    },
    metaItem: {
        padding: 8,
        borderRadius: 6,
        background: "#fafafa",
        border: "1px solid #f0f0f0",
    },
    error: {
        color: "#a00",
    },
    editContainer: {
        padding: "12px 0",
    },
    formGroup: {
        marginBottom: "16px",
    },
    label: {
        display: "block",
        marginBottom: "6px",
        fontWeight: "600",
        fontSize: "14px",
        color: "#333",
    },
    input: {
        width: "100%",
        padding: "8px 12px",
        border: "1px solid #ccc",
        borderRadius: "6px",
        fontSize: "14px",
        fontFamily: "inherit",
        boxSizing: "border-box",
    },
    textarea: {
        minHeight: "120px",
        resize: "vertical",
    },
    editActions: {
        display: "flex",
        gap: "8px",
        marginTop: "20px",
    },
};
