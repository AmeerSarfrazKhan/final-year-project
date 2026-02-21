import React, { useState, useEffect } from 'react';

import JobCard from '../components/JobCard';
import Footer from '../components/Footer';
import HowItWorks from '../components/HowItWorks';

import { MagnifyingGlassIcon, MapPinIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { useSelector } from 'react-redux';

const HomePage = () => {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);

  // Get the logged-in user from Redux
  const { user } = useSelector((state) => state.auth);

  // Fetch Jobs from Backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);

        // --- UPDATED LOGIC TO FIX 404 ERROR ---
        // We now use the dedicated homepage route that doesn't conflict with user IDs
        const response = await axios.get(`http://localhost:5000/api/jobs/homepage`);

        setJobs(response.data);
        setAllJobs(response.data);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [user]); // Re-fetch when user state changes

  const handleSearch = (e) => {
    e.preventDefault();
    const filtered = allJobs.filter(job =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      job.location.toLowerCase().includes(location.toLowerCase())
    );
    setJobs(filtered);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      <div className="grow">
        <div className="bg-white shadow-sm">
          <div className="max-w-5xl mx-auto py-16 px-4">
            <h2 className="text-3xl font-extrabold text-slate-800 text-center mb-8">
              Find Your Next Opportunity
            </h2>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg shadow-xl border border-slate-200">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute top-3.5 left-4" />
                <input
                  type="text"
                  placeholder="Job title or keyword"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="relative flex-1">
                <MapPinIcon className="w-5 h-5 text-slate-400 absolute top-3.5 left-4" />
                <input
                  type="text"
                  placeholder="City or location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>


              <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* <HowItWorks /> */}


        <main className="max-w-4xl mx-auto py-12 px-4">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Recent Jobs</h2>
          <div className="space-y-6">
            {loading ? (
              <p className="text-center text-slate-500 py-10">Loading active jobs...</p>
            ) : jobs.length > 0 ? (
              jobs.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <p className="text-slate-500 text-center py-10">No jobs found.</p>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default HomePage;