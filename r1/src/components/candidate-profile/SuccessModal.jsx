import React from 'react';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';

const SuccessModal = ({ isOpen, onClose, message }) => {
  // If the modal is closed, do not render anything
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* 1. Backdrop (Dark transparent background) */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        
        {/* 2. Modal Box (Animated) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center border border-slate-100"
        >
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <CheckCircleIcon className="h-10 w-10 text-green-600" />
          </div>
          
          {/* Title & Message */}
          <h3 className="text-xl font-bold text-slate-800 mb-2">Success!</h3>
          <p className="text-slate-500 mb-6 text-sm">
            {message || "Action completed successfully."}
          </p>
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors duration-200 outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            OK, Great
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SuccessModal;