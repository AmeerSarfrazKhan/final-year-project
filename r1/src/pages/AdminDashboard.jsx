import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import Footer from '../components/Footer';
import StatsCards from '../components/admin/StatsCards';
import UserList from '../components/admin/UserList';
import JobList from '../components/admin/JobList';
import ReviewsList from '../components/admin/ReviewsList';
import ContactMessagesList from '../components/admin/ContactMessagesList';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">

      {/* --- Main Content --- */}
      <main className="grow max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Admin Dashboard
          </h1>
        </div>

        <div className="space-y-8">
          {/* --- Section 1: Stats --- */}
          <StatsCards />

          {/* --- Section 2: User List --- */}
          <UserList />

          {/* --- Section 3: Job List --- */}
          <JobList />

          {/* --- Section 4: Reviews & Feedback --- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ReviewsList />
            <ContactMessagesList />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboard;