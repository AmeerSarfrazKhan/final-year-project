import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, MapPinIcon, BanknotesIcon, BuildingOfficeIcon } from '@heroicons/react/24/solid';
import { useSelector } from 'react-redux';
import AlertModal from './AlertModal'; // <--- Import AlertModal

const backdrop = { visible: { opacity: 1 }, hidden: { opacity: 0 } };
const modal = {
  hidden: { y: "50px", opacity: 0, scale: 0.9 },
  visible: { y: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
  exit: { y: "50px", opacity: 0, scale: 0.9 },
};

const JobDetailsModal = ({ job, show, onClose, onApply }) => {
  const { user } = useSelector((state) => state.auth);

  // Local Alert State for validation inside the modal
  const [alertState, setAlertState] = useState({ isOpen: false, type: 'info', title: '', message: '' });

  if (!job) return null;

  const handleApplyClick = () => {
    if (!user || user.role !== 'candidate') {
      // Use AlertModal instead of alert
      setAlertState({
        isOpen: true,
        type: 'warning',
        title: 'Access Restricted',
        message: 'Please login as a Candidate to apply for jobs!'
      });
      return;
    }
    onClose();
    if (onApply) onApply();
  };

  return (
    <>
      {/* Alert Modal sits on top of everything (z-Index 999 in AlertModal definition) */}
      <AlertModal
        isOpen={alertState.isOpen}
        onClose={() => setAlertState({ ...alertState, isOpen: false })}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      <AnimatePresence>
        {show && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
          >
            <motion.div
              className="relative w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden"
              variants={modal}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-full text-slate-400 hover:bg-slate-100 outline-none transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>

              <div className="max-h-[80vh] overflow-y-auto">
                <div className="p-8">
                  {/* Header Section */}
                  <div className="flex flex-col md:flex-row justify-between md:items-start">
                    <div>
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                        {job.type}
                      </span>
                      <h1 className="text-3xl font-extrabold text-slate-800 mt-2 leading-tight">{job.title}</h1>
                      <p className="text-xl text-blue-600 font-semibold mt-1">{job.company || 'Direct Employer'}</p>
                    </div>

                    {/* Apply Button */}
                    <button
                      onClick={handleApplyClick}
                      className="shrink-0 mt-6 md:mt-0 w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-transform active:scale-95"
                    >
                      Apply Now
                    </button>
                  </div>

                  {/* Meta Data */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-slate-600 mt-6 border-t border-b border-slate-200 py-5">
                    <span className="flex items-center"><BuildingOfficeIcon className="w-5 h-5 mr-2 text-slate-400" />{job.company || 'Employer'}</span>

                    <span className="flex items-center"><MapPinIcon className="w-5 h-5 mr-2 text-slate-400" />{job.location}</span>
                    <span className="flex items-center font-medium"><BanknotesIcon className="w-5 h-5 mr-2 text-slate-400" />{job.salary}</span>
                  </div>

                  {/* Description */}
                  <div className="mt-8">
                    <h2 className="text-xl font-bold text-slate-800 mb-4 border-l-4 border-blue-600 pl-3">Job Description</h2>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-6 rounded-xl border border-slate-100">
                      {job.description}
                    </p>
                  </div>

                  {/* Skills */}
                  <div className="mt-8">
                    <h2 className="text-xl font-bold text-slate-800 mb-4 border-l-4 border-blue-600 pl-3">Required Skills</h2>
                    <div className="flex flex-wrap gap-2">
                      {(job.skills || 'Contact Employer').split(',').map(skill => (
                        <span key={skill.trim()} className="px-4 py-1.5 bg-white text-slate-700 text-sm font-semibold rounded-lg border border-slate-200 shadow-sm">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default JobDetailsModal;