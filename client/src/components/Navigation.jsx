import React, { useContext } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { RouteIndex, RouteTaskList } from "../helper/RouteName";
import { AuthContext } from "../context/AuthContext";

const Navigation = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const showAllTasks = searchParams.get("view") === "all";
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleAllTasks = () => {
    setSearchParams({ view: "all" });
  };

  const buttonClass =
    "py-2.5 px-5 me-2 mb-2 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100";

  const activeButtonClass =
    "text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 focus:outline-none";

  return (
    <div className="pb-5 border-b flex justify-between items-center">
      <div className="flex gap-5">
        <NavLink
          to={RouteIndex}
          className={({ isActive }) =>
            isActive ? activeButtonClass : buttonClass
          }
        >
          Add Task
        </NavLink>
        <NavLink
          to={RouteTaskList}
          className={({ isActive }) =>
            isActive ? activeButtonClass : buttonClass
          }
        >
          My Task
        </NavLink>
      </div>

      <div className="flex gap-3 items-center">
        {!showAllTasks && (
          <button
            onClick={handleAllTasks}
            className="px-4 py-2 rounded-lg font-medium text-white text-sm bg-purple-600 hover:bg-purple-700"
          >
            All Tasks
          </button>
        )}
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg font-medium text-white bg-red-600 hover:bg-red-700 text-sm"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navigation;