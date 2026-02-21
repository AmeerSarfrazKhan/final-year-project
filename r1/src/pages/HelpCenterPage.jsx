import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'; // Ensure you have heroicons installed

const HelpCenterPage = () => {
    // FAQ Data
    const faqs = [
        {
            question: "How do I create a resume?",
            answer: "To create a resume, log in to your candidate account, navigate to the dashboard, and click on 'Create Resume'.There  you can create your resume in step by step process."
        },
        {
            question: "Is Resume Xtract free to use?",
            answer: "Yes, creating a profile and applying for jobs is completely free for candidates and it is also free for employers for posting jobs. "
        },
        {
            question: "How does the AI ranking work?",
            answer: "Our AI analyzes the skills and experience listed in your resume and compares them against the job description requirements. It assigns a score to help employers find the best match quickly."
        },

        {
            question: "I forgot my password, what should I do?",
            answer: "Click on the 'Forgot Password' link on the login page. Enter your email address, and we will send you a link to reset your password."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">How can we help?</h1>
                    <div className="max-w-xl mx-auto relative">
                        <input
                            type="text"
                            placeholder="Search for answers..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-400 absolute left-4 top-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-8">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Frequently Asked Questions</h2>
                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <FAQItem key={index} faq={faq} />
                        ))}
                    </div>
                </div>

                <div className="text-center mt-12">
                    <p className="text-slate-600 mb-4">Still have questions?</p>
                    <a href="/contact" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                        Contact Support
                    </a>
                </div>
            </div>
        </div>
    );
};

const FAQItem = ({ faq }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left py-2 focus:outline-none group"
            >
                <span className={`font-medium text-lg ${isOpen ? 'text-blue-600' : 'text-slate-800 group-hover:text-blue-600 text-lg transition-colors'}`}>
                    {faq.question}
                </span>
                {isOpen ? (
                    <ChevronUpIcon className="w-5 h-5 text-blue-600" />
                ) : (
                    <ChevronDownIcon className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                )}
            </button>
            {isOpen && (
                <div className="mt-2 text-slate-600 leading-relaxed pr-8 animate-fadeIn">
                    {faq.answer}
                </div>
            )}
        </div>
    );
};

export default HelpCenterPage;
