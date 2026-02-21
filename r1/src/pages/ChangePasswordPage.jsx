import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyIcon, LockClosedIcon } from '@heroicons/react/24/solid';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

// Reusable input component
const PasswordInput = ({ label, id, value, onChange, icon }) => (
  <div className="relative">
    {icon}
    <input
      type="password"
      id={id}
      value={value}
      onChange={onChange}
      placeholder={label}
      className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
    />
  </div>
);

// This component would be shown inside your main app's "Settings" area
const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // To show success or error messages
  const [message, setMessage] = useState(null); // { type: 'success', text: '...' }
  const [isLoading, setIsLoading] = useState(false);



  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(null);
    setIsLoading(true);

    // --- Validation ---
    if (!oldPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setMessage({ type: 'error', text: 'All fields including password are required.' });
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      setIsLoading(false);
      return;
    }

    // --- Mock API Call (UC-03) ---
    // In a real app, you'd dispatch a Redux action here.
    console.log(`Changing password from ${oldPassword} to ${newPassword}`);

    setTimeout(() => {
      // Simulate success
      setMessage({ type: 'success', text: 'Password changed successfully.' });
      setIsLoading(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }, 1500);

    // To simulate an error (like wrong old password [cite: 56]):
    // setMessage({ type: 'error', text: 'Incorrect old password.' });
    // setIsLoading(false);
  };

  return (
    // This outer div simulates the page being inside your app's dashboard
    <div className="flex min-h-screen justify-center bg-slate-100 p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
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
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Change Password</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Based on UC-03: "User will enter the old password"  */}
            <PasswordInput
              label="Current Password"
              id="oldPassword"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              icon={<LockClosedIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />}
            />

            {/* Based on UC-03: "User will enter the new password and confirm password"  */}
            <PasswordInput
              label="New Password"
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<KeyIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />}
            />

            <PasswordInput
              label="Confirm New Password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<KeyIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />}
            />

            {/* --- Message Display --- */}
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`p-3 rounded-lg text-sm ${message.type === 'error'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                    }`}
                >
                  {message.text}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-500/30 transition-all disabled:bg-slate-400"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default ChangePasswordPage;