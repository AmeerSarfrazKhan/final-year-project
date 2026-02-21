import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { UsersIcon, BriefcaseIcon, DocumentTextIcon } from '@heroicons/react/24/solid';

const StatsCards = () => {
  const [counts, setCounts] = useState({
    candidates: 0,
    employers: 0,
    jobs: 0,
    applications: 0
  });

  // Fetch Real Stats from Backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/stats');
        setCounts(response.data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  // Dynamic Data mapping
  const stats = [
    { 
      name: 'Total Users', 
      value: (counts.candidates + counts.employers).toString(), 
      icon: UsersIcon 
    },
    { 
      name: 'Total Jobs Posted', 
      value: counts.jobs.toString(), 
      icon: BriefcaseIcon 
    },
    { 
      name: 'Total Applications', 
      value: counts.applications.toString(), 
      icon: DocumentTextIcon 
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex items-center"
        >
          <div className="shrink-0 p-4 bg-blue-100 rounded-full">
            <stat.icon className="h-8 w-8 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-slate-500">{stat.name}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsCards;