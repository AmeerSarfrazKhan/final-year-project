import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BriefcaseIcon, TrashIcon, MapPinIcon, CalendarIcon } from '@heroicons/react/24/solid';
import ConfirmationModal from '../ConfirmationModal';

const JobList = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: '',
        cancelText: 'Cancel',
        isDanger: false,
        action: null,
        targetId: null
    });

    // --- 1. FETCH JOBS ---
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/admin/jobs');
                setJobs(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching jobs:", error);
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    // --- 2. MODAL EXECUTION LOGIC ---
    const executeAction = async () => {
        const { action, targetId } = modalConfig;
        if (!action || !targetId) return;

        try {
            if (action === 'DELETE') {
                await axios.delete(`http://localhost:5000/api/admin/job/${targetId}`);
                setJobs(jobs.filter(job => job.id !== targetId));
            }
        } catch (error) {
            console.error(`Error performing ${action}:`, error);
            alert(`Failed to delete job`);
        }
    };

    // --- 3. ACTION TRIGGERS ---
    const handleDeleteClick = (jobId) => {
        setModalConfig({
            isOpen: true,
            title: 'Delete Job Posting',
            message: 'Are you sure you want to PERMANENTLY DELETE this job? This action cannot be undone.',
            confirmText: 'Delete Job',
            isDanger: true,
            action: 'DELETE',
            targetId: jobId
        });
    };

    // --- 4. FILTER LOGIC ---
    const filteredJobs = jobs.filter(job => {
        const term = searchTerm.toLowerCase();
        return (
            job.title.toLowerCase().includes(term) ||
            job.company.toLowerCase().includes(term) ||
            (job.employer_name && job.employer_name.toLowerCase().includes(term))
        );
    });

    if (loading) return <div className="p-6 text-center">Loading jobs...</div>;

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden"
            >
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-slate-800">
                        Job Management
                    </h2>

                    {/* Name Search */}
                    <input
                        type="text"
                        placeholder="Search by title, company, or employer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm w-full sm:w-80"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Job</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                                {/* <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th> */}
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredJobs.map(job => (
                                <tr key={job.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="bg-blue-100 p-2 rounded-lg mr-3">
                                                <BriefcaseIcon className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-900">{job.title}</div>
                                                <div className="text-sm text-slate-500">
                                                    {job.company}
                                                    {job.employer_name && <span className="text-xs text-slate-400 ml-1">({job.employer_name})</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        <div className="flex items-center gap-1">
                                            <MapPinIcon className="w-4 h-4 text-slate-400" />
                                            {job.location}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-800 border border-slate-200">
                                            {job.type}
                                        </span>
                                    </td>
                                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        <div className="flex items-center gap-1">
                                            <CalendarIcon className="w-4 h-4 text-slate-400" />
                                            {job.posted_at ? new Date(job.posted_at).toLocaleDateString() : 'N/A'}
                                        </div>
                                    </td> */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => handleDeleteClick(job.id)}
                                            className="text-red-600 hover:text-red-900 flex items-center gap-1 bg-red-50 px-3 py-1 rounded-md border border-red-200 transition-colors hover:bg-red-100"
                                            title="Permanently Delete"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredJobs.length === 0 && <div className="p-6 text-center text-slate-500">No jobs found matching your search.</div>}
            </motion.div>

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={executeAction}
                title={modalConfig.title}
                message={modalConfig.message}
                confirmText={modalConfig.confirmText}
                isDanger={modalConfig.isDanger}
            />
        </>
    );
};

export default JobList;
