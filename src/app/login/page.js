"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // ✅ import useRouter

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter(); // ✅ initialize router

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }
    if (!form.password) {
    setError("Please enter your password");
    return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("✅ Login successful!");
        localStorage.setItem("token", data.token || "dummy-token");
        setForm({ email: "", password: "" });

        // ✅ Redirect to dashboard after 1 second
        setTimeout(() => {
          router.push("/");
        }, 1000);
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Something went wrong!");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-900 text-white p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 p-12 rounded-3xl shadow-2xl w-full max-w-lg space-y-6"
      >
        <h1 className="text-3xl font-bold text-cyan-400 text-center mb-6">
          Login
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-lg"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-lg"
          required
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">{success}</p>}

        <button
          type="submit"
          className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold text-lg transition"
        >
          Login
        </button>

        <div className="flex justify-between mt-4 text-sm text-gray-400">
          <Link href="/register" className="text-cyan-400 hover:underline">
            Register here
          </Link>
          <Link href="/forgot-password" className="text-cyan-400 hover:underline">
            Forgot Password?
          </Link>
        </div>
      </form>
    </div>
  );
}
