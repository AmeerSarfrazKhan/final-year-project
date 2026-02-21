import React from 'react';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Privacy Policy</h1>
                <p className="text-slate-500 mb-4">Last updated: {new Date().toLocaleDateString()}</p>

                <div className="space-y-6 text-slate-700 leading-relaxed">
                    <p>
                        At Resume Xtract, we assess your privacy and are committed to protecting your personal data.
                        This Privacy Policy explains how we collect, use, and safeguard your information when you use our website and services.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">1. Information We Collect</h2>
                    <p>
                        We may collect personal information such as your name, email address, and resume details when you register,
                        apply for jobs, or contact us. We also collect usage data automatically when you visit our site.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">2. How We Use Your Information</h2>
                    <p>
                        We use your information to provide and improve our services, process job applications,
                        communicate with you, and ensure the security of our platform.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">3. Data Security</h2>
                    <p>
                        We implement appropriate technical and organizational measures to protect your personal data
                        against unauthorized access, alteration, disclosure, or destruction.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
