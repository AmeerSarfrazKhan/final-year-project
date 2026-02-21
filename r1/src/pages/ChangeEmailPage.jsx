import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/solid';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { updateUser } from '../features/auth/authSlice';

const FormInput = ({ label, id, type = "text", value, onChange, icon }) => (
    <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            {icon}
        </div>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={label}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
        />
    </div>
);

const ChangeEmailPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        newEmail: '',
        confirmEmail: '',
        password: '' // Required for verification
    });

    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        // Validation for Empty Fields
        if (!formData.newEmail.trim() || !formData.confirmEmail.trim() || !formData.password.trim()) {
            setMessage({ type: 'error', text: 'All fields are required.' });
            return;
        }

        // Validation for matching emails
        if (formData.newEmail !== formData.confirmEmail) {
            setMessage({ type: 'error', text: 'Email addresses do not match.' });
            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.put('http://localhost:5000/api/auth/change-email', {
                userId: user.userId,
                newEmail: formData.newEmail,
                password: formData.password
            });

            setMessage({ type: 'success', text: response.data.message });

            // Update Redux Store
            dispatch(updateUser(response.data.user));

            setIsLoading(false);

            // Redirect back to Settings
            setTimeout(() => navigate('/account/settings'), 1500);

        } catch (error) {
            console.error("Change Email Error:", error);
            const errorMsg = error.response?.data?.message || "Failed to update email";
            setMessage({ type: 'error', text: errorMsg });
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen justify-center bg-slate-100 p-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg"
            >
                {/* Back Link */}
                <button
                    onClick={() => navigate('/account/settings')}
                    className="flex items-center text-slate-500 hover:text-blue-600 mb-6 transition-colors group"
                >
                    <ArrowLeftIcon className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Settings
                </button>

                <div className="bg-white p-10 rounded-2xl shadow-xl">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Change Email</h2>
                    <p className="text-slate-500 mb-6 text-sm">Please enter your new email address and your password to confirm.</p>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <FormInput
                            label="New Email Address"
                            id="newEmail"
                            type="email"
                            value={formData.newEmail}
                            onChange={(e) => setFormData({ ...formData, newEmail: e.target.value })}
                            icon={<EnvelopeIcon className="h-5 w-5 text-slate-400" />}
                        />

                        <FormInput
                            label="Confirm New Email"
                            id="confirmEmail"
                            type="email"
                            value={formData.confirmEmail}
                            onChange={(e) => setFormData({ ...formData, confirmEmail: e.target.value })}
                            icon={<EnvelopeIcon className="h-5 w-5 text-slate-400" />}
                        />

                        <div className="pt-2 border-t border-slate-100"></div>

                        <FormInput
                            label="Current Password (for verification)"
                            id="password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            icon={<LockClosedIcon className="h-5 w-5 text-slate-400" />}
                        />

                        {/* Message Display */}
                        <AnimatePresence>
                            {message && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className={`p-3 rounded-lg text-sm text-center font-medium ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                        }`}
                                >
                                    {message.text}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="pt-2">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-500/30 transition-all disabled:opacity-70"
                            >
                                {isLoading ? 'Updating...' : 'Update Email'}
                            </motion.button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default ChangeEmailPage;
