import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RefreshCcw, Home, CloudOff } from "lucide-react";

export default function ServerError() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 font-outfit text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner">
          <CloudOff size={48} />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">System Hiccup</h1>
          <p className="text-slate-500 max-w-md mx-auto text-lg">
            Our servers are having a momentarily struggle. Don't worry, your data is safe!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCcw size={20} />
            Try Refreshing
          </button>
          <Link 
            to="/" 
            className="w-full sm:w-auto px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
          >
            <Home size={20} />
            Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}