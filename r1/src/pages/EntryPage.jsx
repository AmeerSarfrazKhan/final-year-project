import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// 1. IMPORT THE ICONS
import { UserCircleIcon, LockClosedIcon, EnvelopeIcon, BriefcaseIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, reset } from '../features/auth/authSlice';
import { useNavigate, Link } from 'react-router-dom'; // <--- ADDED Link IMPORT HERE

const EntryPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  
  // 2. ADD STATE FOR SHOWING PASSWORD
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'candidate',
  });

  const [errors, setErrors] = useState({});

  const { fullName, email, password, role } = formData;

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  useEffect(() => {
    if (isError) {
      if (message.toLowerCase().includes("email") || message.toLowerCase().includes("user")) {
        setErrors({ email: message });
      } else if (message.toLowerCase().includes("password")) {
        setErrors({ password: message });
      } else {
        setErrors({ general: message });
      }
      dispatch(reset());
    }

    if (isSuccess || user) {
      navigate('/dashboard');
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Manual check replaces the browser bubble
    if (!email) {
       newErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Invalid email.";
    }
    
    if (!password) {
      newErrors.password = "Password is required.";
    }

    if (!isLogin) {
      if (fullName.trim().length < 3) {
        newErrors.fullName = "Name must be at least 3 characters.";
      }
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(password)) {
        newErrors.password = "8+ chars, 1 uppercase, 1 number, 1 special char.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };







  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isLogin) {
      dispatch(loginUser({ email, password }));
    } else {
      dispatch(registerUser({ fullName, email, password, role }));
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-blue-600 to-teal-500 justify-center items-center p-12">
        <div className="text-center text-white">
          <h1 className="text-7xl font-extrabold">RX</h1>
          <p className="mt-4 text-2xl font-light">Resume Xtract</p>
        </div>
      </div>




      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={isLogin ? 'login' : 'signup'}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl border border-slate-100"
          >
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold text-slate-800">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
            </div>




{/* signup */}

            <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-5">
              {!isLogin && (
                <div className="relative">
                  <UserCircleIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.fullName ? 'text-red-400' : 'text-slate-400'}`} />
                  <input 
                    type="text" placeholder="Full Name" name="fullName" value={fullName} onChange={onChange} 
                    autoComplete="name"
                    className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.fullName ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`} 
                  />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1 font-medium">● {errors.fullName}</p>}
                </div>
              )}

              <div className="relative">
                <EnvelopeIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.email ? 'text-red-400' : 'text-slate-400'}`} />
                <input 
                  type="text" 
                  placeholder="Email Address" 
                  name="email" 
                  value={email} 
                  onChange={onChange} 
                  autoComplete="email"
                  className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.email ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`} 
                />
                {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">● {errors.email}</p>}
              </div>

              {!isLogin && (
                <div className="relative">
                  <BriefcaseIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />
                  <select name="role" value={role} onChange={onChange} className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-500 outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="candidate">I am a Candidate</option>
                    <option value="employer">I am an Employer</option>
                  </select>
                </div>
              )}

              {/* 3. PASSWORD FIELD WITH EYE BUTTON */}
              <div className="relative">
                <LockClosedIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.password ? 'text-red-400' : 'text-slate-400'}`} />
                <input 
                  // CHANGE TYPE DYNAMICALLY
                  type={showPassword ? "text" : "password"} 
                  placeholder="Password" 
                  name="password" 
                  value={password} 
                  onChange={onChange} 
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  // ADDED pr-12 TO MAKE ROOM FOR THE EYE ICON
                  className={`w-full pl-12 pr-12 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.password ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`} 
                />
                
                {/* THE EYE BUTTON LOGIC */}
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

                {errors.password && <p className="text-red-500 text-xs mt-1 font-medium">● {errors.password}</p>}
              </div>

              {/* --- NEW FORGOT PASSWORD LINK --- */}
              {isLogin && (
                <div className="flex justify-end">
                  <Link 
                    to="/forgot-password"
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>
              )}
              {/* ------------------------------- */}

              {errors.general && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center font-bold">
                  {errors.general}
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-500/30 transition-all disabled:bg-slate-400"
              >
                {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
              </motion.button>
            </form>

            <div className="mt-8 text-center text-slate-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => {
                    setIsLogin(!isLogin);
                    setErrors({});
                }}
                className="text-blue-600 font-bold hover:underline focus:outline-none"
              >
                {isLogin ? 'Sign up ' : 'Sign in here'}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EntryPage;