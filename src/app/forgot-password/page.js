"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("✅ Email verified! Redirecting to reset password...");
        setTimeout(() => {
          // Redirect to reset-password page with email in query
          router.push(`/reset-password?email=${encodeURIComponent(email)}`);
        }, 1500);
      } else {
        setError(data.error || "Email not found");
      }
    } catch {
      setError("Something went wrong!");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-900 text-white p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 p-6 sm:p-12 rounded-3xl shadow-2xl w-full max-w-lg space-y-6"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400 text-center mb-6">
          Forgot Password
        </h1>

        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-lg"
            required
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">{success}</p>}

        <button
          type="submit"
          className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold text-lg transition"
        >
          Verify Email
        </button>
      </form>
    </div>
  );
}
