import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserCircleIcon, ChatBubbleLeftEllipsisIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

const ApplicantCard = ({ applicant, rank, onMessage }) => {
  const navigate = useNavigate();
  // --- CRITICAL FIX: Map Backend Names to Frontend Variables ---
  const {
    name = "Anonymous Candidate",
    email = "",
    // Backend sends 'match_score', we map it to 'score'
    match_score: score = 0,
    // Backend sends 'ai_analysis' (or 'ai_comments'), we map it to 'comments'
    ai_analysis: comments = "No AI analysis available yet.",
    // Backend sends 'skills', we map it to 'matchedSkills'
    skills: matchedSkills = []
  } = applicant || {};

  // Determine color based on score safely
  const scoreColor = score > 85 ? 'border-green-500' : score > 70 ? 'border-yellow-500' : 'border-red-500';
  const textColor = score > 85 ? 'text-green-500' : score > 70 ? 'text-yellow-500' : 'text-red-500';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`bg-white p-6 rounded-lg shadow-lg border-l-4 ${scoreColor} flex flex-col md:flex-row items-start gap-6`}
    >
      {/* --- Rank & Score --- */}
      <div className="flex flex-col items-center shrink-0">
        <span className="text-sm font-semibold text-slate-500">Rank</span>
        <span className="text-4xl font-extrabold text-blue-600">#{rank}</span>
        <span className={`mt-1 text-lg font-bold ${textColor}`}>{score}%</span>
        <span className="text-xs text-slate-400">Match</span>
      </div>

      {/* --- Candidate Info --- */}
      <div className="grow min-w-0">
        <div className="flex items-center gap-2">
          <UserCircleIcon className="w-6 h-6 text-slate-300" />
          <h3 className="text-xl font-bold text-slate-800 truncate">{name}</h3>
        </div>
        <p className="text-sm text-slate-500 mb-4 truncate">{email}</p>

        {/* AI Comments */}
        <div className="bg-slate-50 p-3 rounded-md mb-4 border border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">AI Analysis:</p>
          <p className="text-sm text-slate-600 italic">"{comments}"</p>
        </div>

        {/* Matched Skills */}
        <div className="flex flex-wrap gap-2">
          {matchedSkills?.length > 0 ? (
            matchedSkills.map((skill, index) => (
              <span key={index} className="flex items-center px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100">
                <CheckCircleIcon className="w-3.5 h-3.5 mr-1" />
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">No skills matched yet</span>
          )}
        </div>
      </div>

      {/* --- Action Buttons --- */}
      <div className="flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto shrink-0">
        <button
          onClick={() => navigate(`/employer/candidate/${applicant.userId}`)}
          className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
        >
          View Profile
        </button>

        <button
          onClick={onMessage}
          className="flex items-center justify-center px-5 py-2.5 bg-slate-100 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-200 transition-colors border border-slate-200"
        >
          <ChatBubbleLeftEllipsisIcon className="w-5 h-5 mr-2 text-slate-500" />
          Message
        </button>
      </div>
    </motion.div>
  );
};

export default ApplicantCard;