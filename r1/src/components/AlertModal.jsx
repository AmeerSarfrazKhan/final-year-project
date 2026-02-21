import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XCircleIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon 
} from '@heroicons/react/24/solid';

const AlertModal = ({ isOpen, onClose, type = 'info', title, message }) => {
  if (!isOpen) return null;

  // 1. Configure Icon and Colors based on the 'type' prop
  let Icon = InformationCircleIcon;
  let colorClass = "text-blue-500";
  let bgClass = "bg-blue-50";
  let btnClass = "bg-slate-900 hover:bg-slate-800";

  if (type === 'error') {
    Icon = XCircleIcon;
    colorClass = "text-red-500";
    bgClass = "bg-red-50";
    btnClass = "bg-red-600 hover:bg-red-700";
  } else if (type === 'success') {
    Icon = CheckCircleIcon;
    colorClass = "text-green-500";
    bgClass = "bg-green-50";
    btnClass = "bg-green-600 hover:bg-green-700";
  } else if (type === 'warning') {
    Icon = ExclamationTriangleIcon;
    colorClass = "text-amber-500";
    bgClass = "bg-amber-50";
    btnClass = "bg-amber-600 hover:bg-amber-700";
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
        
        {/* 2. Backdrop (Dark Overlay) */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* 3. Modal Card */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden"
          onClick={(e) => e.stopPropagation()} // Prevent close when clicking inside
        >
          <div className="p-8 text-center">
            {/* Icon Circle */}
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-5 ${bgClass}`}>
              <Icon className={`w-10 h-10 ${colorClass}`} />
            </div>
            
            {/* Title */}
            <h3 className="text-xl font-extrabold text-slate-800 mb-2">
              {title}
            </h3>
            
            {/* Message */}
            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              {message}
            </p>
            
            {/* OK Button */}
            <button
              onClick={onClose}
              className={`w-full py-3 px-4 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95 ${btnClass}`}
            >
              OK
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AlertModal;