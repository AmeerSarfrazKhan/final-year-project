import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BriefcaseIcon, 
  MapPinIcon, 
  UsersIcon, 
  NoSymbolIcon, 
  TrashIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon // Ensure this is imported
} from '@heroicons/react/24/solid';
import axios from 'axios';
import { useSelector } from 'react-redux';

// --- 1. THE CUSTOM MODAL COMPONENT ---
const DeleteModal = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-100 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-6 rounded-xl shadow-2xl max-w-sm w-full mx-4"
      >
        <h3 className="text-xl font-bold text-slate-800">Confirm Delete</h3>
        <p className="text-slate-600 mt-2 text-sm leading-relaxed">
          Are you sure you want to permanently delete this job? This action will remove all applicant records and cannot be undone.
        </p>
        <div className="flex space-x-3 mt-6">
          <button 
            onClick={onCancel} 
            className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            className="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- 2. JOB ITEM COMPONENT ---
const JobItem = ({ job, onUpdate, setMessage }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Function to change status to 'Closed'
  const handleCloseJob = async () => {
    try {
      await axios.patch(`http://localhost:5000/api/job/${job.id}/status`, { status: 'Closed' });
      setMessage("Job closed successfully!");
      onUpdate(); 
    } catch (err) { console.error(err); }
  };

  // Function to change status to 'Active'
  const handleRestoreJob = async () => {
    try {
      await axios.patch(`http://localhost:5000/api/job/${job.id}/status`, { status: 'Active' });
      setMessage("Job re-activated!");
      onUpdate(); 
    } catch (err) { console.error(err); }
  };

  // Function to permanently remove from DB
  const handleConfirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/job/${job.id}`);
      setMessage("Job deleted permanently!");
      onUpdate();
      setIsModalOpen(false); // Success path
    } catch (err) { 
      console.error("Delete Error:", err);
      setIsModalOpen(false); 
      alert("Could not delete job. Ensure backend handles cascading deletes.");
    }
  };

  return (
    <>
      <motion.div layout className={`p-5 rounded-lg border shadow-sm mb-4 transition-colors ${
        job.status === 'Closed' ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-white border-slate-200 hover:border-blue-300'
      }`}>
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800">{job.title}</h3>
              <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${
                job.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {job.status}
              </span>
            </div>
            <div className="flex items-center gap-x-4 text-slate-500 mt-1 text-sm">
              <span className="flex items-center"><MapPinIcon className="w-4 h-4 mr-1" />{job.location}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 mt-2 md:mt-0">
            <Link to={`/employer/applicants/${job.id}`} className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors">
              <UsersIcon className="w-4 h-4 mr-1.5" /> View Applicants
            </Link>

            {job.status === 'Active' ? (
              <button 
                onClick={handleCloseJob} 
                className="flex-1 md:flex-none flex items-center justify-center px-3 py-2 bg-amber-100 text-amber-700 text-sm font-bold rounded-lg hover:bg-amber-200 transition-colors"
              >
                <NoSymbolIcon className="w-4 h-4 mr-1" /> Close Job
              </button>
            ) : (
              <>
                <button 
                  onClick={handleRestoreJob} 
                  className="flex-1 md:flex-none flex items-center justify-center px-3 py-2 bg-green-100 text-green-700 text-sm font-bold rounded-lg hover:bg-green-200 transition-colors"
                >
                  <CheckCircleIcon className="w-4 h-4 mr-1" /> Restore
                </button>
                <button 
                  onClick={() => setIsModalOpen(true)} 
                  className="flex-1 md:flex-none flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 text-sm font-bold rounded-lg hover:bg-red-200 transition-colors"
                >
                  <TrashIcon className="w-4 h-4 mr-1" /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      <DeleteModal 
        isOpen={isModalOpen} 
        onConfirm={handleConfirmDelete} 
        onCancel={() => setIsModalOpen(false)} 
      />
    </>
  );
};

// --- 3. MAIN LIST COMPONENT ---
const PostedJobsList = ({ refreshTrigger }) => {
  const { user } = useSelector((state) => state.auth);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");
  
  // Search State
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/employer/jobs/${user.userId}`);
      setJobs(response.data);
    } catch (error) { 
        console.error("Fetch Error:", error); 
    } finally { 
        setLoading(false); 
    }
  };

  useEffect(() => {
    if (user?.userId) fetchJobs();
  }, [user?.userId, refreshTrigger]);

  // Filter Jobs Logic
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 relative">
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-8 bg-green-600 text-white px-4 py-2 rounded-lg shadow-xl flex items-center z-110"
          >
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center self-start sm:self-center">
          <BriefcaseIcon className="h-6 w-6 mr-2 text-blue-600" />
          Your Posted Jobs
        </h2>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search by title..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
        </div>
      </div>
      
      {loading ? (
        <p className="text-slate-500 italic text-center py-10">Loading jobs...</p>
      ) : (
        <div className="space-y-4">
          {filteredJobs.length > 0 ? (
            filteredJobs.map(j => (
              <JobItem 
                key={j.id} 
                job={j} 
                onUpdate={fetchJobs} 
                setMessage={setSuccessMsg} 
              />
            ))
          ) : (
            <p className="text-slate-400 text-center py-10">
              {searchTerm ? "No jobs match your search." : "No jobs posted yet."}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PostedJobsList;