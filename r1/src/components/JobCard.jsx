import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPinIcon, BuildingOfficeIcon, BanknotesIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import ApplyModal from './ApplyModal';
import JobDetailsModal from './JobDetailsModal';
import AlertModal from './AlertModal';
import axios from 'axios';
import { useSelector } from 'react-redux';

const JobCard = ({ job, onEmployerApply }) => {
  const { id, title, company, location, type, description, salary, hasApplied } = job;
  const { user } = useSelector((state) => state.auth);
  
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // --- Alert State ---
  const [alertState, setAlertState] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: ''
  });

  const handleAlertClose = () => {
    setAlertState({ ...alertState, isOpen: false });
    if (alertState.type === 'success') {
      window.location.reload();
    }
  };

  const handleApplyClick = () => {
    if (!user || user.role !== 'candidate') {
      // If user is employer, trigger the parent handler (for Home Page warning)
      if (onEmployerApply) {
        onEmployerApply();
      } else {
        // Fallback warning if no parent handler
        setAlertState({
          isOpen: true,
          type: 'warning',
          title: 'Access Restricted',
          message: 'Please login as a Candidate to apply for jobs!'
        });
      }
      return;
    }
    
    if (hasApplied) return;
    setShowApplyModal(true);
  };

  const handleConfirmApply = async () => {
    try {
      await axios.post('http://localhost:5000/api/apply', {
        jobId: id,
        userId: user.userId
      });

      // --- FIX: Removed Match Score from the success message ---
      setAlertState({
        isOpen: true,
        type: 'success',
        title: 'Application Sent!',
        message: 'Your application has been submitted successfully.' 
      });
      
      setShowApplyModal(false);
      
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Internal Server Error";
      setAlertState({
        isOpen: true,
        type: 'error',
        title: 'Application Failed',
        message: errorMsg
      });
      setShowApplyModal(false);
    }
  };

  return (
    <>
      <AlertModal 
        isOpen={alertState.isOpen}
        onClose={handleAlertClose}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      <ApplyModal 
        jobTitle={title}
        show={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        onConfirm={handleConfirmApply}
      />

      <JobDetailsModal 
        job={job}
        show={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onApply={() => {
            if (!hasApplied) {
                setShowApplyModal(true);
            }
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-lg shadow-lg border border-slate-200 mb-4 hover:shadow-xl transition-shadow duration-300"
      >
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-slate-800">{title}</h3>
            <p className="text-blue-600 font-semibold">{company || 'Direct Employer'}</p>
          </div>
          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{type}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-500 mt-3 text-sm">
          <span className="flex items-center"><BuildingOfficeIcon className="h-4 w-4 mr-1.5" />{company || 'Employer'}</span>
          <span className="flex items-center"><MapPinIcon className="h-4 w-4 mr-1.5" />{location}</span>
          <span className="flex items-center font-medium"><BanknotesIcon className="h-4 w-4 mr-1.5" />{salary}</span>
        </div>

        <p className="text-slate-600 mt-4 text-sm truncate">{description}</p>

        <div className="flex justify-end mt-6 items-center">
          <button onClick={() => setShowDetailsModal(true)} className="text-sm font-semibold text-blue-600 hover:underline mr-4 outline-none">
            View Details
          </button>

          {hasApplied ? (
            <button 
              disabled 
              className="flex items-center px-5 py-2 bg-emerald-100 text-emerald-700 text-sm font-bold rounded-lg cursor-not-allowed border border-emerald-200"
            >
              <CheckCircleIcon className="w-4 h-4 mr-1.5" />
              Applied
            </button>
          ) : (
            <button 
              onClick={handleApplyClick} 
              className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors"
            >
              Apply Now
            </button>
          )}
        </div>
      </motion.div>
    </>
  );
};

export default JobCard;