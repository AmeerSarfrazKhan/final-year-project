import React from 'react';
import { useNavigate } from 'react-router-dom';
// import Header from '../components/Header';
import Footer from '../components/Footer';
import EmployerPersonalDetails from '../components/employer/employer-profile/EmployerPersonalDetails';
import PostedJobsList from '../components/employer/job-form/PostedJobsList';

const EmployerDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* <Header /> */}

      <main className="grow max-w-5xl mx-auto py-12 px-4 w-full">

        {/* Header Section (Button Removed) */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Employer Dashboard
          </h1>
        </div>

        <div className="space-y-8">
          {/* 1. Company Profile Management */}
          <EmployerPersonalDetails />

          {/* 2. Call to Action (This serves as the button option inside the dashboard) */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800"> Post a Job?</h2>
              <p className="text-slate-500 mt-1">Hire the best talent for your business.</p>
            </div>
            <button
              onClick={() => navigate('/employer/post-job')}
              className="px-6 py-2.5 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-700 transition whitespace-nowrap"
            >
              Post Job
            </button>
          </div>

          {/* 3. Table showing jobs posted by THIS employer */}
          <PostedJobsList />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EmployerDashboard;