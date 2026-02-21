import React from 'react';

const CookiePolicy = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Cookie Policy</h1>
                <p className="text-slate-500 mb-4">Last updated: {new Date().toLocaleDateString()}</p>

                <div className="space-y-6 text-slate-700 leading-relaxed">
                    <p>
                        Resume Xtract uses cookies to improve your experience on our website. This Cookie Policy explains what cookies are,
                        how we use them, and what your rights are regarding their use.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">1. What are Cookies?</h2>
                    <p>
                        Cookies are small text files that are placed on your computer or mobile device when you visit a website.
                        They are widely used to make websites work more efficiently and to provide information to the site owners.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">2. How We Use Cookies</h2>
                    <p>
                        We use cookies to authenticate users, remember your preferences, analyzing site traffic, and optimize our services.
                        Detailed types of cookies we use include Essential, Performance, and Functional cookies.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800">3. Managing Cookies</h2>
                    <p>
                        You can control and manage cookies in various ways. Most browsers allow you to refuse or accept cookies,
                        or to delete them. Please refer to your browser's help menu for more information.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CookiePolicy;
