import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { BriefcaseIcon, ClockIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const MyApplications = () => {
    const { user } = useSelector((state) => state.auth);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // 1. ADD SEARCH STATE
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchMyApps = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/candidate/applications/${user.userId}`);
                setApplications(response.data);
            } catch (error) {
                console.error("Error fetching applications:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user?.userId) fetchMyApps();
    }, [user]);

    // 2. FILTER LOGIC (Filters by Position or Company)
    const filteredApplications = applications.filter((app) => 
        app.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 mt-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                    <BriefcaseIcon className="h-7 w-7 mr-2 text-blue-600" />
                    My Application History
                </h2>

                {/* 3. SEARCH INPUT UI */}
                <div className="relative w-full md:w-72">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search jobs or companies..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all text-sm"
                    />
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse text-slate-400 text-center py-8">Loading your history...</div>
            ) : filteredApplications.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-100 text-slate-500 text-sm">
                                <th className="pb-4 font-bold">Position</th>
                                <th className="pb-4 font-bold">Company</th>
                                <th className="pb-4 font-bold">Date Applied</th>
                                <th className="pb-4 font-bold">Application Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {/* 4. MAP OVER FILTERED LIST */}
                            {filteredApplications.map((app) => (
                                <tr key={app.app_id} className="hover:bg-slate-50 transition-colors">
                                    <td className="py-4 font-bold text-slate-800">{app.job_title}</td>
                                    <td className="py-4 text-blue-600 font-bold">{app.company_name}</td>
                                    <td className="py-4 text-slate-500 flex items-center text-sm">
                                        <ClockIcon className="h-4 w-4 mr-1.5 text-slate-400" /> {app.applied_date}
                                    </td>
                                    <td className="py-4">
                                        <span className={`px-3 py-1 text-xs font-extrabold rounded-full border 
                                            ${app.status === 'Accepted' ? 'bg-green-50 text-green-700 border-green-100' : 
                                              app.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-100' : 
                                              'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                            {app.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    {/* Show different message if search found nothing vs no apps at all */}
                    <p className="text-slate-500">
                        {searchTerm ? `No jobs found matching "${searchTerm}"` : "You haven't applied for any jobs yet."}
                    </p>
                </div>
            )}
        </div>
    );
};

export default MyApplications;