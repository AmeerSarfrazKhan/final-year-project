import React from 'react';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Terms of Service</h1>
                <p className="text-slate-500 mb-4">Last updated: {new Date().toLocaleDateString()}</p>

                <div className="space-y-6 text-slate-700 leading-relaxed">
                    <p>
                        Welcome to Resume Xtract. By accessing or using our website, you agree to be bound by these Terms of Service
                        and our Privacy Policy. If you do not agree to these terms, please do not use our services.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">1. Use of Services</h2>
                    <p>
                        You agree to use our platform only for lawful purposes and in accordance with these Terms.
                        You must not misuse our services or interfere with their proper working.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">2. Account Registration</h2>
                    <p>
                        To access certain features, you may need to register for an account. You are responsible for maintaining
                        the confidentiality of your account credentials and for all activities that occur under your account.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">3. Termination</h2>
                    <p>
                        We reserve the right to suspend or terminate your access to our services at our sole discretion,
                        without prior notice, for conduct that we believe violates these Terms or is harmful to other users.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
