import React, { useState } from "react";
import { LogOut } from "lucide-react";
import {
  TRUSTEE_PASSWORD,
  PRO_PASSWORD,
} from "../utils/constants.js";

const AuthPage = ({ onLogin, loginError }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("trustee");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password, role);
  };

  const displayPassword = role === "trustee" ? TRUSTEE_PASSWORD : PRO_PASSWORD;
  // displayPassword ka use nahi hai, future ke liye rakh diya

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-orange-50 p-3">
      <div className="w-full max-w-xs sm:max-w-sm bg-white p-4 sm:p-5 rounded-xl shadow-2xl border-t-4 border-orange-500">
        <h1 className="text-xl sm:text-2xl font-extrabold text-orange-600 mb-4 text-center">
          App Login
        </h1>

        <div className="flex mb-4 space-x-1 p-1 bg-orange-50 rounded-lg">
          <button
            onClick={() => setRole("trustee")}
            className={`flex-1 py-1.5 rounded-lg transition-colors text-xs sm:text-sm font-medium ${
              role === "trustee"
                ? "bg-orange-500 text-white shadow-md"
                : "text-gray-600 hover:bg-orange-100"
            }`}
          >
            Trustee
          </button>
          <button
            onClick={() => setRole("pro")}
            className={`flex-1 py-1.5 rounded-lg transition-colors text-xs sm:text-sm font-medium ${
              role === "pro"
                ? "bg-orange-500 text-white shadow-md"
                : "text-gray-600 hover:bg-orange-100"
            }`}
          >
            Pro Team
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="relative">
            <label
              htmlFor="email"
              className="text-xs font-medium text-gray-700 block mb-0.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 transition duration-150 text-xs sm:text-sm"
              placeholder="Enter email"
              required
            />
          </div>

          <div className="relative">
            <label
              htmlFor="password"
              className="text-xs font-medium text-gray-700 block mb-0.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 transition duration-150 text-xs sm:text-sm"
              placeholder="Enter password"
              required
            />
          </div>

          {loginError && (
            <p className="text-red-600 text-xs p-1 bg-red-50 rounded-lg border border-red-200">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2 bg-orange-600 text-white font-semibold rounded-lg shadow-lg hover:bg-orange-700 transition duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500 focus:ring-opacity-50 mt-3 text-sm"
          >
            Login / Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;
