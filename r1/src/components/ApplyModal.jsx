import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

// Backdrop animation
const backdrop = {
  visible: { opacity: 1 },
  hidden: { opacity: 0 },
};

// Modal animation
const modal = {
  hidden: { y: "-50px", opacity: 0, scale: 0.9 },
  visible: { y: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
  exit: { y: "50px", opacity: 0, scale: 0.9 },
};

const ApplyModal = ({ jobTitle, show, onClose, onConfirm }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <motion.div
            className="relative w-full max-w-lg bg-white p-8 rounded-2xl shadow-xl"
            variants={modal}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* --- Close Button --- */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:bg-slate-100"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
            
            <div className="text-center">
              <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
              
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                Confirm Your Application
              </h2>
              
              <p className="text-slate-600 mb-1">
                You are applying for the position of:
              </p>
              <p className="text-lg font-semibold text-blue-600 mb-6">
                {jobTitle}
              </p>
              
              <p className="text-sm text-slate-500 mb-8">
                Your profile, including your education, experience, and skills,
                will be submitted to the employer.
              </p>
              
              {/* --- Action Buttons --- */}
              <div className="flex justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="px-8 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onConfirm}
                  className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700"
                >
                  Confirm & Apply
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ApplyModal;