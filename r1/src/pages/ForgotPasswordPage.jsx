import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios'; // <--- 1. Import Axios
import { EnvelopeIcon, KeyIcon, ArrowLeftIcon, CheckCircleIcon, LockClosedIcon, EyeIcon, EyeSlashIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';

const stepVariants = {
  hidden: { opacity: 0, x: '50%' },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring', stiffness: 260, damping: 20 }
  },
  exit: {
    opacity: 0,
    x: '-50%',
    transition: { duration: 0.2 }
  },
};

const ForgotPasswordPage = () => {
  const [step, setStep] = useState('email'); // 'email', 'token', 'success'
  const [loading, setLoading] = useState(false); // <--- 2. Loading State

  // Form States
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');           // For the token
  const [newPassword, setNewPassword] = useState(''); // For the new password

  // Validation State
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // UI State
  const [showPassword, setShowPassword] = useState(false);

  // --- Step 1: Request Token ---
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailError('');

    // Custom Validation
    if (!email) {
      setEmailError('Please fill in this field.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      // Connect to your Backend
      await axios.post('http://localhost:5000/api/auth/forgot-password', { email });

      // If successful:
      setStep('token');
      // No alert needed, the next step UI explains it.
    } catch (error) {
      console.error(error);
      setEmailError(error.response?.data?.message || "Failed to find email.");
    } finally {
      setLoading(false);
    }
  };

  // --- Step 2: Reset Password ---
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setOtpError('');
    setPasswordError('');

    let isValid = true;

    if (!otp) {
      setOtpError('Please fill in this field.');
      isValid = false;
    }

    if (!newPassword) {
      setPasswordError('Please fill in this field.');
      isValid = false;
    } else if (newPassword.length < 8) {
      setPasswordError(`Please lengthen this text to 8 characters or more (you are currently using ${newPassword.length} character${newPassword.length === 1 ? '' : 's'}).`);
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);

    try {
      // Connect to your Backend
      await axios.post('http://localhost:5000/api/auth/reset-password-confirm', {
        email,
        otp,        // The token entered by user
        newPassword
      });

      // If successful:
      setStep('success');
    } catch (error) {
      console.error(error);
      // Determine if it's a password issue or token issue based on message, or just default to OTP error
      setOtpError(error.response?.data?.message || "Invalid token or password error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
        <AnimatePresence mode="wait">

          {/* --- STEP 1: Email Form --- */}
          {step === 'email' && (
            <motion.div
              key="email"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-10"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Forgot Password?</h2>
              <p className="text-slate-500 mb-6">
                No problem. Enter your email and we'll send you a reset token.
              </p>
              <form onSubmit={handleEmailSubmit} className="space-y-5" noValidate>
                <div className="relative">
                  <EnvelopeIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />
                  <input
                    type="email"
                    placeholder="Your Email Address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border focus:ring-2 transition-all outline-none ${emailError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-blue-500 focus:ring-blue-200'
                      }`}
                  />
                  {/* Validation Message */}
                  <AnimatePresence>
                    {emailError && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="text-red-500 text-sm mt-1 flex items-center font-medium"
                      >
                        <span className="mr-1">•</span> {emailError}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading} // Disable while loading
                  className={`w-full font-bold py-3 rounded-lg shadow-lg transition-all ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30"
                    }`}
                >
                  {loading ? "Sending..." : "Send Token"}
                </motion.button>
              </form>

              <div className="mt-6 text-center">
                <Link to="/login" className="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center justify-center">
                  <ArrowLeftIcon className="h-4 w-4 mr-1" />
                  Back to Login
                </Link>
              </div>
            </motion.div>
          )}

          {/* --- STEP 2: Token & New Password Form --- */}
          {step === 'token' && (
            <motion.div
              key="token"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-10"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Reset Password</h2>
              <p className="text-slate-500 mb-6">
                Enter the code sent to <span className="font-medium text-slate-900">{email}</span>.
              </p>
              <form onSubmit={handleResetSubmit} className="space-y-5" noValidate>
                {/* OTP Input */}
                <div className="relative mb-8">
                  <KeyIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />
                  <input
                    type="text"
                    placeholder="Enter Token (OTP)"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      if (otpError) setOtpError('');
                    }}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border focus:ring-2 transition-all outline-none ${otpError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-blue-500 focus:ring-blue-200'
                      }`}
                  />
                  {/* Validation Message */}
                  <AnimatePresence>
                    {otpError && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="text-red-500 text-sm mt-1 flex items-center font-medium"
                      >
                        <span className="mr-1">•</span> {otpError}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* New Password Input */}
                <div className="relative mb-6">
                  <LockClosedIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter New Password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    className={`w-full pl-12 pr-12 py-3 bg-slate-50 rounded-lg border focus:ring-2 transition-all outline-none ${passwordError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-blue-500 focus:ring-blue-200'
                      }`}
                  />
                  {/* Eye Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-6 w-6" />
                    ) : (
                      <EyeIcon className="h-6 w-6" />
                    )}
                  </button>

                  {/* Validation Message */}
                  <AnimatePresence>
                    {passwordError && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="text-red-500 text-sm mt-1 flex items-center font-medium"
                      >
                        <span className="mr-1">•</span> {passwordError}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className={`w-full font-bold py-3 rounded-lg shadow-lg transition-all ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30"
                    }`}
                >
                  {loading ? "Updating..." : "Set New Password"}
                </motion.button>
              </form>
            </motion.div>
          )}

          {/* --- STEP 3: Success Message --- */}
          {step === 'success' && (
            <motion.div
              key="success"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-10 text-center"
            >
              <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Password Reset!</h2>
              <p className="text-slate-500 mb-6">
                Your password has been successfully changed.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center text-blue-600 font-semibold hover:underline"
              >
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Back to Login
              </Link>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;