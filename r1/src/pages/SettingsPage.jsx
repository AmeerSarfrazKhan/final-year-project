import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    EnvelopeIcon,
    LockClosedIcon,
    ChevronRightIcon
} from '@heroicons/react/24/outline'; // Using outline for cleaner look

const SettingsPage = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);

    const SettingItem = ({ icon, title, description, to, onClick, isDestructive }) => {
        const Wrapper = to ? Link : 'div';

        return (
            <Wrapper
                to={to}
                onClick={onClick}
                className={`flex items-center p-5 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all cursor-pointer group
          ${isDestructive ? 'hover:border-red-200 hover:bg-red-50' : 'hover:border-blue-300'}
        `}
            >
                <div className={`p-3 rounded-full mr-4 ${isDestructive ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                    {icon}
                </div>

                <div className="grow">
                    <h3 className={`font-bold text-lg ${isDestructive ? 'text-red-700' : 'text-slate-800'}`}>{title}</h3>
                    <p className="text-sm text-slate-500">{description}</p>
                </div>

                <ChevronRightIcon className={`w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-transform group-hover:translate-x-1`} />
            </Wrapper>
        );
    };

    return (
        <div className="min-h-screen bg-slate-100 py-12 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto"
            >
                <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Account Settings</h1>
                <p className="text-slate-600 mb-8">Manage your login details and account preferences.</p>

                <div className="space-y-4">

                    {/* Card 1: Change Email */}
                    <SettingItem
                        to="/account/change-email"
                        icon={<EnvelopeIcon className="w-6 h-6" />}
                        title="Change Email"
                        description="Update the email address associated with your account."
                    />

                    {/* Card 2: Change Password */}
                    <SettingItem
                        to="/account/change-password"
                        icon={<LockClosedIcon className="w-6 h-6" />}
                        title="Change Password"
                        description="Update your password to keep your account secure."
                    />



                </div>
            </motion.div>
        </div>
    );
};

export default SettingsPage;
