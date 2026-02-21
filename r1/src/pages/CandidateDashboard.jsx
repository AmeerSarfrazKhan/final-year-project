import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getProfile, reset } from '../features/profile/profileSlice';
import Footer from '../components/Footer';
import PersonalDetails from '../components/candidate-profile/PersonalDetails';
import MyApplications from '../components/candidate-profile/MyApplications';
import SuccessModal from '../components/candidate-profile/SuccessModal';
import {
  CloudArrowUpIcon,
  DocumentCheckIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';

const CandidateDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  // --- CHANGE 1: Get 'profile' data from Redux, not just 'isLoading' ---
  // We need the actual data to check if a resume exists
  // --- CHANGE 1: Get 'profile' data from Redux, not just 'isLoading' ---
  // We need the actual data to check if a resume exists
  const { isLoading, resume } = useSelector((state) => state.profile);

  // --- STATE ---
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // 1. Fetch Profile on Mount
  useEffect(() => {
    if (user?.userId) {
      dispatch(getProfile(user.userId));
    }
    return () => {
      dispatch(reset());
    };
  }, [dispatch, user]);

  // --- CHANGE 2: Watch for Profile Changes ---
  // When the profile loads, if it has a resume, update the UI state.
  useEffect(() => {
    if (resume) {
      // The backend sends the filename (e.g., "resume_123.pdf")
      setUploadedFileName(resume);
    }
  }, [resume]);

  // --- CORE UPLOAD LOGIC ---
  const processUpload = async (file) => {
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert("Only PDF files are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Maximum size is 5MB.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('userId', user.userId);

    try {
      await axios.post('http://localhost:5000/api/candidate/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });

      setUploadedFileName(file.name);
      setShowSuccess(true);
      dispatch(getProfile(user.userId));

    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to upload resume.");
      setUploadProgress(0);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // --- HANDLERS ---
  const handleFileSelect = (e) => processUpload(e.target.files[0]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUpload(e.dataTransfer.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <main className="grow max-w-5xl mx-auto py-12 px-4 w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800">Candidate Dashboard</h1>
          <p className="text-slate-600 mt-2">Manage your profile, resume, and job applications.</p>
        </div>

        <div className="space-y-8">
          <PersonalDetails />

          {/* --- RESUME SECTION --- */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-2 border-slate-100">Resume</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* --- OPTION A: DRAG & DROP UPLOAD --- */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all duration-200 
                ${isDragging ? 'border-blue-500 bg-blue-50 scale-[1.02]' : 'border-slate-300 bg-white'}
                ${uploading ? 'pointer-events-none opacity-90' : ''}`}
              >
                <input
                  type="file"
                  accept=".pdf"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {/* 1. UPLOADING STATE (Progress Bar) */}
                {uploading ? (
                  <div className="w-full max-w-[80%]">
                    <div className="mb-2 flex justify-between text-sm font-semibold text-blue-600">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Please wait while we parse your data.</p>
                  </div>

                ) : uploadedFileName ? (
                  // 2. UPLOADED STATE (Success)
                  <div className="flex flex-col items-center">
                    <div className="h-14 w-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                      <DocumentCheckIcon className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Resume Uploaded!</h3>
                    <p className="text-sm text-slate-500 mb-4 break-all px-4">{uploadedFileName}</p>

                    <button
                      onClick={handleButtonClick}
                      className="text-sm text-blue-600 hover:text-blue-800 font-semibold underline"
                    >
                      Upload a different file
                    </button>
                  </div>

                ) : (
                  // 3. DEFAULT STATE (Drag & Drop + Button)
                  <div className="flex flex-col items-center">
                    <div className="p-4 bg-blue-50 rounded-full mb-3">
                      <CloudArrowUpIcon className="h-12 w-12 text-blue-600" />
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-1">Upload Your CV</h3>
                    <p className="text-sm text-slate-500 mb-4">Drag & Drop your PDF here</p>

                    <div className="flex items-center w-full max-w-[200px] mb-4">
                      <div className="h-px bg-slate-200 flex-1"></div>
                      <span className="px-3 text-xs text-slate-400 font-medium uppercase">OR</span>
                      <div className="h-px bg-slate-200 flex-1"></div>
                    </div>

                    <button
                      onClick={handleButtonClick}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-2"
                    >
                      Browse Files
                    </button>
                    <p className="text-xs text-slate-400 mt-3">Supported Format: PDF (Max 5MB)</p>
                  </div>
                )}
              </div>

              {/* --- OPTION B: MANUAL BUILDER --- */}
              <div
                onClick={() => navigate('/create-resume')}
                className="border-2 border-slate-100 bg-slate-50 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="p-4 bg-white rounded-full mb-4 shadow-sm group-hover:scale-110 transition-transform">
                  <PencilSquareIcon className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Create / Edit Digital Resume</h3>
                <p className="text-sm text-slate-500 mt-2 mb-4">
                  Don't have a file? Build your profile (Education, Experience, Skills) manually.
                </p>
                <button className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition">
                  Go to Resume Builder
                </button>
              </div>

            </div>
          </div>

          <section>
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Your Activity</h2>
            <MyApplications />
          </section>
        </div>
      </main>

      <Footer />
      <SuccessModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        message="Resume uploaded and parsed successfully!"
      />
    </div>
  );
};

export default CandidateDashboard;