import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AcademicCapIcon, 
  PlusIcon, 
  TrashIcon, 
  ExclamationCircleIcon,
  BuildingLibraryIcon,
  CalendarIcon
} from '@heroicons/react/24/solid';
import { useDispatch, useSelector } from 'react-redux';
import { addEducation, deleteEducation } from '../../features/profile/profileSlice';

// --- SMART INPUT COMPONENT (Handles Date & Error Styles) ---
const FormInput = ({ value, onChange, placeholder, type = 'text', error, icon }) => {
  // State to toggle between 'text' and 'date' for better placeholder support
  const [inputType, setInputType] = useState(type);

  const handleFocus = () => {
    if (type === 'date') setInputType('date');
  };

  const handleBlur = () => {
    if (type === 'date' && !value) setInputType('text');
  };

  // Force type to 'text' initially if empty to show placeholder
  useEffect(() => {
    if (type === 'date' && !value) setInputType('text');
  }, [value, type]);

  return (
    <div className="relative">
      {/* Icon */}
      {icon && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className={error ? "text-red-400" : "text-slate-400"}>{icon}</span>
        </div>
      )}

      <input
        type={inputType}
        value={value}
        onChange={onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 rounded-lg border transition-all outline-none
          ${error 
              ? 'bg-red-50 border-red-500 focus:ring-2 focus:ring-red-200' // Red Border on Error
              : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
          }
        `}
      />
      {/* Red Error Text */}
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

// --- Single Education Item Display ---
const EducationItem = ({ item, onRemove }) => {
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
          <AcademicCapIcon className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h4 className="font-bold text-slate-800">{item.degree}</h4>
          <p className="text-sm text-slate-600 font-medium">{item.institution}</p>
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
const Education = () => {
  const dispatch = useDispatch();
  const { education: educationList } = useSelector((state) => state.profile);

  // Form State
  const [formData, setFormData] = useState({
    degree: '',
    institution: '',
    startDate: '',
    endDate: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e, field) => {
    setFormData({ ...formData, [field]: e.target.value });
    // Clear specific error when typing
    if (formErrors[field]) setFormErrors({ ...formErrors, [field]: '' });
  };

  const validate = () => {
    let errors = {};
    if (!formData.degree.trim()) errors.degree = "Degree is required.";
    if (!formData.institution.trim()) errors.institution = "Institution is required.";
    if (!formData.startDate) errors.startDate = "Start Date is required.";
    if (!formData.endDate) errors.endDate = "End Date is required.";
    
    // --- DATE LOGIC CHECK ---
    if (formData.startDate && formData.endDate) {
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
        await dispatch(addEducation(formData)).unwrap();
        // Clear form on success
        setFormData({ degree: '', institution: '', startDate: '', endDate: '' });
        setFormErrors({});
      } catch (err) {
        setFormErrors({ degree: err.message || "Failed to add education." });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-50 rounded-lg">
            <AcademicCapIcon className="h-6 w-6 text-blue-600"/>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Education</h2>
      </div>
      
      {/* List of Added Education */}
      <div className="space-y-4 mb-8">
        <AnimatePresence mode='popLayout'>
          {educationList && educationList.length > 0 ? (
            educationList.map(item => (
              <EducationItem key={item.id} item={item} onRemove={() => dispatch(deleteEducation(item.id))} />
            ))
          ) : (
            <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <p className="text-slate-500 text-sm">No education history added yet.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Add New Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Add New Education</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput 
            value={formData.degree} 
            onChange={(e) => handleChange(e, 'degree')} 
            placeholder="Degree (e.g., BS Computer Science)" 
            icon={<AcademicCapIcon className="h-5 w-5"/>}
            error={formErrors.degree}
          />
          
          <FormInput 
            value={formData.institution} 
            onChange={(e) => handleChange(e, 'institution')} 
            placeholder="Institution (e.g., Oxford University)" 
            icon={<BuildingLibraryIcon className="h-5 w-5"/>}
            error={formErrors.institution}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* START DATE - Smart Date Picker */}
          <FormInput 
            type="date"
            value={formData.startDate} 
            onChange={(e) => handleChange(e, 'startDate')} 
            placeholder="Start Date" 
            icon={<CalendarIcon className="h-5 w-5"/>}
            error={formErrors.startDate}
          />

          {/* END DATE - Smart Date Picker */}
          <FormInput 
            type="date"
            value={formData.endDate} 
            onChange={(e) => handleChange(e, 'endDate')} 
            placeholder="End Date" 
            icon={<CalendarIcon className="h-5 w-5"/>}
            error={formErrors.endDate}
          />
        </div>

        <div className="flex justify-end pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="flex items-center px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Education
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
};

export default Education;