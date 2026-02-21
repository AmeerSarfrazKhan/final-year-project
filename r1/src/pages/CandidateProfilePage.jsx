import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { ArrowLeftIcon, ArrowDownTrayIcon, UserCircleIcon, AcademicCapIcon, BriefcaseIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

const CandidateProfilePage = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchProfile = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/candidate/profile/${userId}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch profile');
                }
                const data = await response.json();
                setProfile(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (userId) {
            fetchProfile();
        }
    }, [userId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
                <p className="text-red-500 font-medium mb-4">{error || 'Profile not found'}</p>
                <button
                    onClick={() => navigate(-1)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const { personal, resume, skills, education, experience } = profile;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">

            <main className="grow max-w-5xl mx-auto py-12 px-4 w-full">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-sm text-slate-500 hover:text-blue-600 font-medium mb-6 transition-colors"
                >
                    <ArrowLeftIcon className="w-4 h-4 mr-1.5" />
                    Back to Applicants
                </button>

                {/* Profile Header Card */}
                <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 border border-slate-100">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-center gap-6">
                            <div className="bg-blue-50 p-4 rounded-full">
                                <UserCircleIcon className="w-16 h-16 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">{personal.fullName}</h1>
                                <div className="text-slate-500 mt-2 space-y-1">
                                    <p>{personal.location}</p>
                                    <p className="font-mono text-sm">{personal.contact}</p>
                                    <p>{personal.gender} • {personal.date_of_birth} • {personal.cnic}</p>
                                </div>
                            </div>
                        </div>

                        {resume && (
                            <a
                                href={`http://localhost:5000/uploads/${resume}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 transition-all"
                            >
                                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                                Download Resume
                            </a>
                        )}
                    </div>
                </div>

                {/* Conditional Display: If resume exists, HIDE details. If NO resume, SHOW details. */}
                {!resume && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column: Skills */}
                        <div className="md:col-span-1 space-y-8">
                            <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100">
                                <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                                    <CheckCircleIcon className="w-5 h-5 mr-2 text-green-500" />
                                    Skills
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {skills.length > 0 ? (
                                        skills.map((skill, index) => (
                                            <span key={index} className="px-3 py-1 bg-slate-100 text-slate-700 text-sm font-medium rounded-full">
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="text-slate-400 italic text-sm">No skills listed.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Experience & Education */}
                        <div className="md:col-span-2 space-y-8">
                            {/* Experience */}
                            <div className="bg-white rounded-2xl shadow-sm p-8 border border-slate-100">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                                    <BriefcaseIcon className="w-5 h-5 mr-2 text-blue-500" />
                                    Work Experience
                                </h2>
                                <div className="space-y-6">
                                    {experience.length > 0 ? (
                                        experience.map((exp, index) => (
                                            <div key={index} className="border-l-2 border-slate-200 pl-4 relative">
                                                <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-300"></div>
                                                <h3 className="text-lg font-semibold text-slate-800">{exp.title}</h3>
                                                <p className="text-blue-600 font-medium">{exp.company}</p>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    {exp.startDate} - {exp.endDate}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-slate-400 italic">No experience listed.</p>
                                    )}
                                </div>
                            </div>

                            {/* Education */}
                            <div className="bg-white rounded-2xl shadow-sm p-8 border border-slate-100">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                                    <AcademicCapIcon className="w-5 h-5 mr-2 text-purple-500" />
                                    Education
                                </h2>
                                <div className="space-y-6">
                                    {education.length > 0 ? (
                                        education.map((edu, index) => (
                                            <div key={index} className="border-l-2 border-slate-200 pl-4 relative">
                                                <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-300"></div>
                                                <h3 className="text-lg font-semibold text-slate-800">{edu.degree}</h3>
                                                <p className="text-purple-600 font-medium">{edu.institution}</p>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    {edu.startDate} - {edu.endDate}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-slate-400 italic">No education listed.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </main>
            <Footer />
        </div>
    );
};

export default CandidateProfilePage;
