import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 font-outfit text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        <div className="relative inline-block">
          <h1 className="text-[120px] font-black text-slate-100 leading-none select-none">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <AlertCircle size={60} className="text-primary/20" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-900">Page Not Found</h2>
          <p className="text-slate-500 max-w-sm mx-auto">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
        >
          <Home size={20} />
          Back to Safety
        </Link>
      </motion.div>
    </div>
  );
}