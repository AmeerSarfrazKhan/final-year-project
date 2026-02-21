import React, { useState, useEffect, useRef } from 'react'; // <--- Added useRef
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  UserCircleIcon,
  ArrowRightStartOnRectangleIcon,
  ChatBubbleLeftEllipsisIcon,
  Cog6ToothIcon,  // Settings Icon
  StarIcon        // Reviews Icon
} from '@heroicons/react/24/solid';
import { logoutUser } from '../features/auth/authSlice';

// Accept socket as a prop to listen for real-time messages
const Header = ({ socket }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // State for Dropdown & Unread Badge
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  // --- 1. Fetch Initial Unread Count ---
  useEffect(() => {
    if (user?.userId) {
      const fetchUnread = async () => {
        try {
          const res = await axios.get(`http://localhost:5000/api/messages/unread/${user.userId}`);
          setUnreadCount(res.data.count);
        } catch (error) {
          console.error("Failed to fetch unread count:", error);
        }
      };
      fetchUnread();
    }
  }, [user]);

  // --- 2. Real-Time Listener (Increments Badge) ---
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (data) => {
      // If the incoming message is meant for ME, increase the count
      if (String(data.receiverId) === String(user.userId)) {
        setUnreadCount((prev) => prev + 1);
      }
    };

    socket.on('receive_message', handleNewMessage);

    return () => {
      socket.off('receive_message', handleNewMessage);
    };
  }, [socket, user]);

  // --- 3. Close Dropdown on Click Outside ---
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleProfileNavigation = () => {
    setIsDropdownOpen(false);
    if (user.role?.toLowerCase() === 'employer') {
      navigate('/employer/dashboard');
    } else {
      navigate('/candidate/dashboard');
    }
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">

          {/* --- LEFT SIDE: Logo & Home Link --- */}
          <div className="flex items-baseline">
            <Link to="/" className="shrink-0 mr-8">
              <h1 className="text-3xl font-extrabold text-blue-600 tracking-tight">Resume Xtract</h1>
            </Link>

            <div className="hidden md:block">
              <Link
                to="/"
                className="text-slate-600 font-semibold text-sm border-b-2 border-transparent hover:border-blue-600 hover:text-blue-700 pb-1 transition-all duration-200"
              >
                Home
              </Link>
            </div>
          </div>

          {/* --- RIGHT SIDE: Actions & Profile --- */}
          <div className="flex items-center space-x-6 ml-auto">
            {user ? (
              // --- Logged-In State ---
              <div className="flex items-center space-x-5">

                {/* Post Job Button (Employer Only) */}
                {user.role?.toLowerCase() === 'employer' && (
                  <Link
                    to="/employer/post-job"
                    className="hidden sm:inline-block bg-blue-600 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-blue-700 transition-shadow shadow-sm hover:shadow-md"
                  >
                    Post Job
                  </Link>
                )}

                {/* Icons Area */}
                <div className="flex items-center space-x-4 text-slate-500">

                  {/* MESSAGE ICON WITH BADGE LOGIC */}
                  <Link to="/messages" className="relative hover:text-blue-600 transition-colors">
                    <ChatBubbleLeftEllipsisIcon className="w-6 h-6" />

                    {/* Only show the Dot if unreadCount > 0 */}
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
                      </span>
                    )}
                  </Link>
                </div>

                {/* Vertical Divider */}
                <div className="h-6 w-px bg-slate-300"></div>

                {/* --- PROFILE DROPDOWN --- */}
                <div className="relative" ref={dropdownRef}>
                  {/* Trigger Icon */}
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 text-slate-600 hover:text-blue-700 transition-colors focus:outline-none"
                  >
                    <UserCircleIcon className="w-8 h-8 text-slate-400 hover:text-blue-600 transition-colors" />
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 animate-in fade-in zoom-in duration-200 origin-top-right">

                      {/* Menu Items */}
                      <div className="flex flex-col">

                        {/* Profile */}
                        <button
                          onClick={handleProfileNavigation}
                          className="px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-3 transition-colors"
                        >
                          <UserCircleIcon className="w-5 h-5 text-slate-400" />
                          Profile
                        </button>

                        {/* My Reviews - Hide for Admin */}
                        {user.role?.toLowerCase() !== 'admin' && (
                          <Link
                            to="/account/my-reviews"
                            className="px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-3 transition-colors"
                            onClick={() => setIsDropdownOpen(false)}
                          >
                            <StarIcon className="w-5 h-5 text-slate-400" />
                            My reviews
                          </Link>
                        )}

                        {/* Settings */}
                        <Link
                          to="/account/settings"
                          className="px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-3 transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          <Cog6ToothIcon className="w-5 h-5 text-slate-400" />
                          Settings
                        </Link>

                        <div className="h-px bg-slate-100 my-1 mx-4"></div>

                        {/* Sign Out */}
                        <button
                          onClick={handleLogout}
                          className="px-4 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                        >
                          <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              // --- Logged-Out State ---
              <Link
                to="/login"
                className="flex items-center text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors"
              >
                <UserCircleIcon className="w-6 h-6 mr-1" />
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;