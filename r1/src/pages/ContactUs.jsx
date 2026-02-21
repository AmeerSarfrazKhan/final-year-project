import React, { useState } from 'react';
import { EnvelopeIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline';
import AlertModal from '../components/AlertModal'; // Assuming generic alert modal is available

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [alert, setAlert] = useState({ isOpen: false, type: 'info', title: '', message: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');

        try {
            const response = await fetch('http://127.0.0.1:5000/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('success');
                setAlert({
                    isOpen: true,
                    type: 'success',
                    title: 'Message Sent',
                    message: data.message || 'Thank you for contacting us!'
                });
                setFormData({ name: '', email: '', message: '' }); // Reset form
            } else {
                throw new Error(data.message || 'Something went wrong');
            }
        } catch (error) {
            setStatus('error');
            setAlert({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: error.message
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-sm">
                <h1 className="text-3xl font-bold text-slate-900 mb-8 text-center">Contact Us</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold text-slate-800">Get in Touch</h2>
                        <p className="text-slate-600">
                            Have questions about Resume Xtract? We're here to help. Reach out to us via email or phone,
                            or fill out the form related to your inquiry.
                        </p>

                        <div className="flex items-center gap-3 text-slate-700">
                            <span className="font-medium">Email:</span>
                            <a href="mailto:support@resumextract.com" className="text-blue-600 hover:underline">support@resumextract.com</a>
                        </div>
                        <div className="flex items-center gap-3 text-slate-700">
                            <span className="font-medium">Phone:</span>
                            <span>+1 (555) 123-4567</span>
                        </div>
                        <div className="flex items-start gap-3 text-slate-700">
                            <span className="font-medium">Address:</span>
                            <span>123 AI Boulevard, Tech City, TC 90210</span>
                        </div>
                    </div>

                    {/* Simple Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Your Name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="your@email.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                required
                                rows="4"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="How can we help?"
                            ></textarea>
                        </div>
                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className={`w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium flex justify-center items-center ${status === 'loading' ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {status === 'loading' ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : 'Send Message'}
                        </button>
                    </form>
                </div>
            </div>

            <AlertModal
                isOpen={alert.isOpen}
                onClose={() => setAlert({ ...alert, isOpen: false })}
                type={alert.type}
                title={alert.title}
                message={alert.message}
            />
        </div>
    );
};

export default ContactUs;
