import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
// import Header from '../components/Header'; 
import Footer from '../components/Footer';
import ApplicantCard from '../components/applicants/ApplicantCard';
import SuccessModal from '../components/candidate-profile/SuccessModal';
import { ArrowLeftIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

const ApplicantRankingPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRanking, setIsRanking] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  // --- 1. Fetch Applicants Function ---
  const fetchRankedApplicants = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/job/${jobId}/applicants`);
      setApplicants(response.data);
    } catch (error) {
      console.error("Error fetching rankings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) {
      fetchRankedApplicants();
    }
  }, [jobId]);

  // --- 2. Handle AI Ranking (UPDATED) ---
  const handleAiRank = async () => {
    try {
      setIsRanking(true);

      // Run AI Ranking with extended timeout
      // Python backend now waits 10s between candidates, so we allow 2 mins (120000ms) here
      await axios.post(`http://localhost:5000/api/job/${jobId}/rank`, {}, {
        timeout: 300000
      });

      // Wait 1 second to ensure DB commit is visible
      await new Promise(resolve => setTimeout(resolve, 1000));

      await fetchRankedApplicants();

      setModalMessage("Candidate list refreshed and ranked by AI!");
      setShowModal(true);

    } catch (error) {
      console.error("Ranking failed:", error);

      // Smart Error Handling for Timeouts
      if (error.code === 'ECONNABORTED') {
        setModalMessage("The AI is taking a while due to high volume. Please wait 1 minute and refresh the page manually.");
        setShowModal(true);
      } else {
        alert("Failed to refresh candidates. Check console for details.");
      }
    } finally {
      setIsRanking(false);
    }
  };

  // --- 3. Handle Message Redirection ---
  const handleMessageCandidate = (applicant) => {
    navigate('/messages', {
      state: {
        initialContact: {
          id: applicant.userId,
          name: applicant.name,
          lastMessage: ""
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* <Header /> */}

      <main className="grow max-w-5xl mx-auto py-12 px-4 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link
              to="/employer/dashboard"
              className="flex items-center text-sm text-blue-600 font-semibold hover:underline"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-1.5" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-extrabold text-slate-800 mt-2">
              Applicant Rankings
            </h1>
            <p className="text-slate-600 mt-1">
              {loading ? "Analyzing candidates..." : `Showing ${applicants.length} candidates.`}
            </p>
          </div>

          {/* AI Ranking Button */}
          {applicants.length > 0 && (
            <button
              onClick={handleAiRank}
              disabled={isRanking}
              className={`flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all ${isRanking ? "opacity-75 cursor-not-allowed" : "hover:shadow-xl hover:scale-105 active:scale-95"
                }`}
            >
              {isRanking && (
                <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
              )}
              {isRanking ? "Refreshing..." : "Refresh Rankings"}
            </button>
          )}
        </div>

        <div className="space-y-6">
          {loading && !isRanking ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
                <div className="h-4 w-48 bg-slate-200 rounded"></div>
              </div>
              <p className="text-slate-500 mt-4">Fetching current applications...</p>
            </div>
          ) : applicants.length > 0 ? (
            applicants.map((applicant, index) => (
              <ApplicantCard
                key={applicant.application_id || index}
                applicant={applicant}
                rank={index + 1}
                onMessage={() => handleMessageCandidate(applicant)}
              />
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-200">
              <p className="text-slate-500 font-medium">No applicants have applied for this job yet.</p>
              <p className="text-slate-400 text-sm mt-1">Check back later or promote your job posting.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <SuccessModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        message={modalMessage}
      />

    </div>
  );
};

export default ApplicantRankingPage;