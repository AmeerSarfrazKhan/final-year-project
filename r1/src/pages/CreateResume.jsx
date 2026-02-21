import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';
// import Header from '../components/Header';
import Footer from '../components/Footer';
import Education from '../components/candidate-profile/Education';
import Experience from '../components/candidate-profile/Experience';
import Skills from '../components/candidate-profile/Skills';

const CreateResume = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* <Header /> */}

      <main className="grow max-w-4xl mx-auto py-12 px-4 w-full">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate('/candidate/dashboard')}
          className="flex items-center text-slate-500 hover:text-blue-600 font-medium mb-6 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>

        <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-800">
                Build Your Resume
            </h1>
            <p className="text-slate-600 mt-2">
              Add your qualifications below. This data will be used to generate your digital resume and match you with jobs.
            </p>
        </div>
        
        <div className="space-y-10">
          {/* 1. Education Section */}
          <section id="education">
            <Education />
          </section>

          {/* 2. Experience Section */}
          <section id="experience">
            <Experience />
          </section>

          {/* 3. Skills Section */}
          <section id="skills">
            <Skills />
          </section>

          {/* Save / Finish Action */}
          <div className="flex justify-end pt-6">
            <button 
              onClick={() => navigate('/candidate/dashboard')}
              className="px-8 py-3 bg-green-600 text-white text-lg font-bold rounded-xl shadow-lg hover:bg-green-700 transition-transform active:scale-95"
            >
              Finish & Save
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateResume;