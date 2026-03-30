import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Lock, KeyRound, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import API from "../services/api";
import AuthLayout from "../components/AuthLayout";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    email: location.state?.email || "", 
    otp: "", 
    newPassword: "" 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await API.post("/auth/reset-password", formData);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your OTP and new password">
      <form onSubmit={handleReset} className="space-y-6">
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl"
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 p-3 text-sm text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl"
          >
            <CheckCircle2 size={16} />
            <span>Password reset successfully! Redirecting...</span>
          </motion.div>
        )}

        <div className="space-y-4">
          <div className="relative group">
            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
            <input
              type="text"
              placeholder="6-Digit OTP"
              required
              maxLength={6}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none font-mono text-lg tracking-widest text-center"
              onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
            <input
              type="password"
              placeholder="New Password"
              required
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
              onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || success}
          className="w-full py-4 bg-primary hover:bg-primary-dark text-white rounded-2xl font-semibold shadow-lg shadow-primary/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              Reset Password
              <CheckCircle2 className="group-hover:scale-110 transition-transform" size={18} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
