import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BriefcaseIcon,
  BuildingOfficeIcon, // New icon for Company
  CalendarIcon,
  TrashIcon,
  PlusIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/solid';
import { useDispatch, useSelector } from 'react-redux';
import { addExperience, deleteExperience } from '../../features/profile/profileSlice';

// --- SMART INPUT COMPONENT (Matches Education.jsx) ---
const FormInput = ({ value, onChange, placeholder, type = 'text', error, icon, disabled }) => {
  const [inputType, setInputType] = useState(type);

  const handleFocus = () => {
    if (type === 'date' && !disabled) setInputType('date');
  };

  const handleBlur = () => {
    if (type === 'date' && !value && !disabled) setInputType('text');
  };

  useEffect(() => {
    if (type === 'date' && !value) setInputType('text');
  }, [value, type]);

  return (
    <div className="relative">
      {icon && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className={error ? "text-red-400" : "text-slate-400"}>{icon}</span>
        </div>
      )}
      <input
        disabled={disabled}
        type={inputType}
        value={value}
        onChange={onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 rounded-lg border transition-all outline-none
          ${disabled ? 'bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200' : ''}
          ${error
            ? 'bg-red-50 border-red-500 focus:ring-2 focus:ring-red-200'
            : !disabled && 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
          }
        `}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-red-600 text-xs mt-1 flex items-center gap-1 font-medium"
        >
          <ExclamationCircleIcon className="h-3 w-3" /> {error}
        </motion.p>
      )}
    </div>
  );
};

// --- Single Experience Item ---
const ExperienceItem = ({ item, onRemove }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-start justify-between p-4 border border-slate-200 rounded-lg bg-slate-50"
    >
      <div className="flex items-center">
        <div className="p-2 bg-blue-100 rounded-lg mr-4">
          <BriefcaseIcon className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h4 className="font-bold text-slate-800">{item.title}</h4>
          <p className="text-sm text-slate-600 font-medium">{item.company}</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <CalendarIcon className="h-3 w-3" /> {item.startDate} - {item.endDate}
          </p>
        </div>
      </div>

      <button
        onClick={onRemove}
        className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
      >
        <TrashIcon className="w-5 h-5" />
      </button>
    </motion.div>
  );
};

// --- Main Component ---
const Experience = () => {
  const dispatch = useDispatch();
  const { experience: experienceList } = useSelector((state) => state.profile);

  // Consolidated Form State
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    startDate: '',
    endDate: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e, field) => {
    setFormData({ ...formData, [field]: e.target.value });
    if (formErrors[field]) setFormErrors({ ...formErrors, [field]: '' });
  };

  const togglePresent = (e) => {
    if (e.target.checked) {
      setFormData(prev => ({ ...prev, endDate: 'Present' }));
      if (formErrors.endDate) setFormErrors(prev => ({ ...prev, endDate: '' }));
    } else {
      setFormData(prev => ({ ...prev, endDate: '' }));
    }
  };

  const validate = () => {
    let errors = {};
    if (!formData.title.trim()) errors.title = "Job title is required.";
    if (!formData.company.trim()) errors.company = "Company is required.";
    if (!formData.startDate) errors.startDate = "Start Date is required.";
    if (!formData.endDate) errors.endDate = "End Date is required.";

    // Date Logic Validation
    if (formData.startDate && formData.endDate && formData.endDate !== 'Present') {
      if (new Date(formData.endDate) < new Date(formData.startDate)) {
        errors.endDate = "End date cannot be before start date.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      try {
        await dispatch(addExperience(formData)).unwrap();
        // Clear form on success
        setFormData({ title: '', company: '', startDate: '', endDate: '' });
        setFormErrors({});
      } catch (err) {
        setFormErrors({ title: err.message || "Failed to add experience." });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }} // Staggered animation
      className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-50 rounded-lg">
          <BriefcaseIcon className="h-6 w-6 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Work Experience</h2>
      </div>

      {/* List of Added Experience */}
      <div className="space-y-4 mb-8">
        <AnimatePresence mode='popLayout'>
          {experienceList && experienceList.length > 0 ? (
            experienceList.map(item => (
              <ExperienceItem key={item.id} item={item} onRemove={() => dispatch(deleteExperience(item.id))} />
            ))
          ) : (
            <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <p className="text-slate-500 text-sm">No work experience added yet.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Add New Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Add New Experience</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            value={formData.title}
            onChange={(e) => handleChange(e, 'title')}
            placeholder="Job Title (e.g., Frontend Developer)"
            icon={<BriefcaseIcon className="h-5 w-5" />}
            error={formErrors.title}
          />

          <FormInput
            value={formData.company}
            onChange={(e) => handleChange(e, 'company')}
            placeholder="Company (e.g., Google)"
            icon={<BuildingOfficeIcon className="h-5 w-5" />}
            error={formErrors.company}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {/* SMART DATE PICKERS */}
          <FormInput
            type="date"
            value={formData.startDate}
            onChange={(e) => handleChange(e, 'startDate')}
            placeholder="Start Date"
            icon={<CalendarIcon className="h-5 w-5" />}
            error={formErrors.startDate}
          />

          <div className="flex flex-col gap-2">
            <FormInput
              disabled={formData.endDate === 'Present'}
              type={formData.endDate === 'Present' ? 'text' : 'date'}
              value={formData.endDate}
              onChange={(e) => handleChange(e, 'endDate')}
              placeholder="End Date"
              icon={<CalendarIcon className="h-5 w-5" />}
              error={formErrors.endDate}
            />
            {/* CHECKBOX for 'Present' */}
            <label className="flex items-center gap-2 cursor-pointer ml-1">
              <input
                type="checkbox"
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-slate-300"
                checked={formData.endDate === 'Present'}
                onChange={togglePresent}
              />
              <span className="text-sm text-slate-600 font-medium">I currently work here</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="flex items-center px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Experience
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
};

export default Experience;