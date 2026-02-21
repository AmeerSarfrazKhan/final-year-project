import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { UserCircleIcon, EnvelopeIcon, LockClosedIcon, BriefcaseIcon } from '@heroicons/react/24/outline';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', role: 'Candidate' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const validate = () => {
    let tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!formData.fullName.trim()) tempErrors.fullName = "Full Name is required";
    
    // MANUAL CHECK (Replaces Browser Bubble)
    if (!formData.email.trim()) {
      tempErrors.email = "Email address is required";
    } else if (!emailRegex.test(formData.email)) {
      // YOUR CUSTOM MESSAGE
      tempErrors.email = "In valid Email"; 
    }
    
    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (!passRegex.test(formData.password)) {
      tempErrors.password = "8+ chars, 1 uppercase, 1 number, 1 special char.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSignup = async (e) => {
    e.preventDefault(); 
    if (!validate()) return; 

    setIsLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/signup', formData);
      if (response.status === 201) navigate('/login');
    } catch (error) {
      const msg = error.response?.data?.message || "Registration Failed";
      if (msg.toLowerCase().includes("email") || msg.toLowerCase().includes("exists")) {
        setErrors({ email: msg });
      } else {
        setErrors({ general: msg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl border border-slate-100">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">Create Account</h2>
        
        <form onSubmit={handleSignup} noValidate autoComplete="off" className="space-y-5">
          
          <div className="relative text-left">
            <UserCircleIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.fullName ? 'text-red-500' : 'text-slate-400'}`} />
            <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} autoComplete="name"
              className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.fullName ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'}`} />
            {errors.fullName && <p className="text-red-500 text-xs mt-1 font-medium text-left">● {errors.fullName}</p>}
          </div>

          <div className="relative text-left">
            <EnvelopeIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.email ? 'text-red-500' : 'text-slate-400'}`} />
            
            {/* I CHANGED THE PLACEHOLDER. IF YOU DON'T SEE THIS TEXT IN BROWSER, THE UPDATE FAILED */}
            <input 
              type="text" 
              name="email" 
              placeholder="EMAIL (CHECK IF THIS TEXT SHOWS)" 
              value={formData.email} 
              onChange={handleChange} 
              autoComplete="email"
              className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.email ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'}`} 
            />
            
            {errors.email && <p className="text-red-500 text-xs mt-1 font-medium text-left">● {errors.email}</p>}
          </div>

          <div className="relative text-left">
            <BriefcaseIcon className="h-6 w-6 text-slate-400 absolute top-3 left-3" />
            <select name="role" value={formData.role} onChange={handleChange} autoComplete="off"
              className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
              <option value="Candidate">I am a Candidate</option>
              <option value="Employer">I am an Employer</option>
            </select>
          </div>

          <div className="relative text-left">
            <LockClosedIcon className={`h-6 w-6 absolute top-3 left-3 ${errors.password ? 'text-red-500' : 'text-slate-400'}`} />
            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} autoComplete="new-password"
              className={`w-full pl-12 pr-4 py-3 bg-slate-50 rounded-lg border outline-none transition-all ${errors.password ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'}`} />
            {errors.password && <p className="text-red-500 text-xs mt-1 font-medium text-left">● {errors.password}</p>}
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all active:scale-95 disabled:bg-slate-400">
            {isLoading ? 'Processing...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;