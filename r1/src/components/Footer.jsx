import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';
import ConfirmationModal from './ConfirmationModal';
import { logoutUser } from '../features/auth/authSlice';

const Footer = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePostJobClick = (e) => {
    e.preventDefault();
    window.scrollTo(0, 0); // Keep scroll behavior

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role?.toLowerCase() === 'candidate') {
      setIsModalOpen(true);
    } else if (user.role?.toLowerCase() === 'employer') {
      navigate('/employer/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  const handleConfirmSwitch = () => {
    dispatch(logoutUser());
    navigate('/register');
  };

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {/* --- Brand Section --- */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white tracking-tight">Resume Xtract</h2>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Automate your hiring process. Analyze skills instantly. Rank candidates smartly with our AI-powered platform.
            </p>
            {/* Social Icons */}
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 transition-colors text-white" aria-label="Facebook">
                <FaFacebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-400 transition-colors text-white" aria-label="Twitter">
                <FaTwitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-700 transition-colors text-white" aria-label="LinkedIn">
                <FaLinkedin className="w-4 h-4" />
              </a>

            </div>
          </div>

          {/* --- Quick Links --- */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Resources
            </h3>
            <ul className="space-y-2">
              <li><Link to="/" onClick={() => window.scrollTo(0, 0)} className="text-sm hover:text-white transition-colors">Find Jobs</Link></li>
              {user?.role?.toLowerCase() !== 'admin' && (
                <li>
                  <button
                    onClick={handlePostJobClick}
                    className="text-sm hover:text-white transition-colors text-left focus:outline-none"
                  >
                    Post a Job
                  </button>
                </li>
              )}
              <li><Link to="/blog" className="text-sm hover:text-white transition-colors">Blog</Link></li>
              <li><Link to="/help" className="text-sm hover:text-white transition-colors">Help Center</Link></li>
            </ul>
          </div>

          {/* --- Legal & Support --- */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Legal
            </h3>
            <ul className="space-y-2">
              <li><Link to="/privacy" className="text-sm hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-sm hover:text-white transition-colors">Terms of Service</Link></li>
              {user?.role?.toLowerCase() !== 'admin' && (
                <li><Link to="/contact" className="text-sm hover:text-white transition-colors">Contact Us</Link></li>
              )}
              <li><Link to="/cookies" className="text-sm hover:text-white transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>



        </div>

        {/* --- Bottom Bar --- */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} Resume Xtract. All rights reserved.</p>
        </div>
      </div>

      {/* Logic Modal */}
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmSwitch}
        title="Employer Account Required"
        message="To post a job, you need an employer account. Would you like to log out and create a new employer account?"
        confirmText="Create Account"
        cancelText="Cancel"
      />
    </footer>
  );
};

export default Footer;