"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // ✅ import router

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const validateForm = () => {
    const newErrors = {};
    
    // Name validation
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    // Phone validation
    const phoneRegex = /^\d{10}$/;
    if (!form.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(form.phone)) {
      newErrors.phone = "Phone number must be exactly 10 digits";
    }
    
    // Password validation
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, and number";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("✅ Registration successful!");

        setForm({ name: "", email: "", phone: "", password: "" });

        // ✅ Redirect to login after 1 second
        setTimeout(() => {
          router.push("/login");
        }, 1000);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Something went wrong!");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white/80 backdrop-blur-lg p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-sm sm:max-w-md border border-fuchsia-100 space-y-5 sm:space-y-6 mt-20"
      >
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-pink-600 text-center mb-6">
          Create Account
        </h1>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              setErrors({ ...errors, name: "" });
            }}
            className={`w-full px-4 py-2.5 sm:py-3 rounded-lg bg-gray-50 border-2 ${
              errors.name ? "border-red-500" : "border-gray-200"
            } focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent text-sm sm:text-base transition`}
            required
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setErrors({ ...errors, email: "" });
            }}
            className={`w-full px-4 py-2.5 sm:py-3 rounded-lg bg-gray-50 border-2 ${
              errors.email ? "border-red-500" : "border-gray-200"
            } focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent text-sm sm:text-base transition`}
            required
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Phone (10 digits)</label>
          <input
            type="text"
            placeholder="10-digit phone number"
            value={form.phone}
            onChange={(e) => {
              setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) });
              setErrors({ ...errors, phone: "" });
            }}
            className={`w-full px-4 py-2.5 sm:py-3 rounded-lg bg-gray-50 border-2 ${
              errors.phone ? "border-red-500" : "border-gray-200"
            } focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent text-sm sm:text-base transition`}
            required
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Password (6+ characters)</label>
          <input
            type="password"
            placeholder="Enter a strong password"
            value={form.password}
            onChange={(e) => {
              setForm({ ...form, password: e.target.value });
              setErrors({ ...errors, password: "" });
            }}
            className={`w-full px-4 py-2.5 sm:py-3 rounded-lg bg-gray-50 border-2 ${
              errors.password ? "border-red-500" : "border-gray-200"
            } focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent text-sm sm:text-base transition`}
            required
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>

        {error && <p className="text-red-500 text-xs sm:text-sm font-semibold bg-red-50 p-3 rounded-lg">{error}</p>}
        {success && <p className="text-green-600 text-xs sm:text-sm font-semibold bg-green-50 p-3 rounded-lg">{success}</p>}

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold text-sm sm:text-base rounded-lg transition-all duration-200 transform hover:scale-105"
        >
          Register
        </button>

        <p className="text-center text-xs sm:text-sm text-gray-600 pt-2">
          Already have an account?{" "}
          <Link href="/login" className="text-fuchsia-600 font-semibold hover:text-pink-600 transition">
            Login now
          </Link>
        </p>
      </form>
    </div>
  );
}
