"use client";

import React, { useState } from "react";
import { LogIn, UserPlus } from "lucide-react";

interface AuthContainerProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
  onSignup: (username: string, email: string, password: string) => Promise<boolean>;
}

export default function AuthContainer({ onLogin, onSignup }: AuthContainerProps) {
  const [currentForm, setCurrentForm] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(""); // For signup
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Login Form Submission Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!email || !password) {
      setError("Email and password cannot be empty.");
      setLoading(false);
      return;
    }

    try {
      const success = await onLogin(email, password);
      if (success) {
        setError("");
      } else {
        setError("Invalid credentials. Please try again.");
      }
    } catch (err: any) {
      setError("Login failed due to an unexpected error. Please check the console.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Signup Form Submission Handler
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!username || !email || !password) {
      setError("All signup fields are required.");
      setLoading(false);
      return;
    }

    try {
      const success = await onSignup(username, email, password);
      if (success) {
        setError("Signup successful! You can now log in.");
        setCurrentForm("login");
      } else {
        setError("Signup failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Signup failed due to an unexpected error.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Forgot Password Handler
  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!email) {
      setError("Please enter your email to reset password.");
      setLoading(false);
      return;
    }
    
    setError(`Password reset link simulated for ${email}. Please check your inbox.`);
    setLoading(false);
    setTimeout(() => {
      setError("");
      setCurrentForm("login");
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
        <h2 className="text-4xl font-extrabold text-indigo-700 mb-6 font-inter">IMS Portal</h2>
        <p className="text-gray-600 mb-8 text-lg font-inter">Please login or sign up to continue.</p>

        {currentForm === "login" && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <div>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg text-xl font-semibold hover:bg-indigo-700 transition-colors duration-300 shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-inter"
              disabled={loading}
            >
              {loading ? "Logging In..." : "Login"}
            </button>
            <button
              type="button"
              onClick={() => setCurrentForm("forgot")}
              className="mt-4 text-indigo-600 hover:underline font-medium font-inter"
              disabled={loading}
            >
              Forgot Password?
            </button>
          </form>
        )}

        {currentForm === "signup" && (
          <form onSubmit={handleSignup} className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4 pt-4 font-inter">Sign Up (Students Only)</h3>
            <div>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <div>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg text-xl font-semibold hover:bg-green-700 transition-colors duration-300 shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-inter"
              disabled={loading}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>
        )}

        {currentForm === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4 pt-4 font-inter">Forgot Password</h3>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg placeholder-gray-500 font-inter"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg text-xl font-semibold hover:bg-purple-700 transition-colors duration-300 shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-inter"
              disabled={loading}
            >
              Send Reset Link
            </button>
          </form>
        )}

        {error && <p className="mt-4 text-sm text-red-600 font-inter">{error}</p>}

        <div className="mt-6 text-gray-700 font-inter">
          {currentForm === "login" ? (
            <>
              Don&apos;t have an account yet?{" "}
              <button
                onClick={() => { setCurrentForm("signup"); setError(""); }}
                className="text-indigo-600 hover:underline font-medium"
                disabled={loading}
              >
                Sign up (Student Only)
              </button>
            </>
          ) : currentForm === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                onClick={() => { setCurrentForm("login"); setError(""); }}
                className="text-indigo-600 hover:underline font-medium"
                disabled={loading}
              >
                Login
              </button>
            </>
          ) : (
            <>
              Remember your password?{" "}
              <button
                onClick={() => { setCurrentForm("login"); setError(""); }}
                className="text-indigo-600 hover:underline font-medium"
                disabled={loading}
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}