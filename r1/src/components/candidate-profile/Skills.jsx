import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon, 
  XMarkIcon, 
  WrenchScrewdriverIcon, 
  ExclamationCircleIcon 
} from '@heroicons/react/24/solid';
import { useDispatch, useSelector } from 'react-redux';
import { addSkill, deleteSkill } from '../../features/profile/profileSlice';

// --- Form Input Error Component (For Professional Look) ---
const InputError = ({ message }) => (
  <motion.p 
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    className="text-red-600 text-xs mt-1 flex items-center gap-1"
  >
    <ExclamationCircleIcon className="h-4 w-4" /> {message}
  </motion.p>
);

// This is a single "Skill" pill
const SkillTag = ({ skill, onRemove }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="flex items-center justify-between pl-3 pr-1 py-1 bg-blue-100 text-blue-800 font-medium rounded-full"
    >
      <span className="text-sm">{skill}</span>
      <button
        onClick={onRemove}
        className="ml-2 p-0.5 rounded-full text-blue-600 hover:bg-blue-200 transition-colors"
      >
        <XMarkIcon className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

// This is the main component to add and manage skills
const Skills = () => {
  const dispatch = useDispatch();
  const { skills } = useSelector((state) => state.profile);
  const [currentSkill, setCurrentSkill] = useState('');
  
  // Error State for Professional Validation
  const [formErrors, setFormErrors] = useState({});

  const validate = () => {
    let errors = {};
    if (!currentSkill.trim()) {
      errors.skill = "Add a skill.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    
    // 1. Local Validation for empty field
    if (validate()) {
      try {
        // 2. Dispatch and unwrap to catch backend errors (like "Duplicate Check")
        await dispatch(addSkill(currentSkill.trim())).unwrap();
        
        // 3. Clear form on success
        setCurrentSkill('');
        setFormErrors({});
      } catch (err) {
        // 4. Set the error message to the one sent by your backend
        // This will show: 'Skill "PHP" is already in your profile.'
        setFormErrors({ skill: err.message || "You Have already Added this skill!" });
      }
    }
  };

  const removeSkill = (skillToRemove) => {
    dispatch(deleteSkill(skillToRemove));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200"
    >
      <div className="flex items-center mb-6">
        <WrenchScrewdriverIcon className="w-6 h-6 text-blue-600 mr-3" />
        <h2 className="text-2xl font-bold text-slate-800">Skills</h2>
      </div>

      {/* --- "Add New" Form with Professional Validation --- */}
      <form onSubmit={handleAddSkill} className="mb-6">
        <div className="flex items-start gap-4">
          <div className="grow">
            <input
              type="text"
              placeholder="Enter a skill (e.g., Python, Figma)"
              value={currentSkill}
              onChange={e => {
                setCurrentSkill(e.target.value);
                // Clear error when user starts typing
                if (formErrors.skill) setFormErrors({});
              }}
              className={`w-full p-2.5 bg-slate-50 rounded-lg border transition-all outline-none 
                ${formErrors.skill ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'}`}
            />
            {/* Displays professional red error icons */}
            {formErrors.skill && <InputError message={formErrors.skill} />}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="shrink-0 flex items-center px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-1" />
            Add
          </motion.button>
        </div>
      </form>

      {/* --- List of Added Skills --- */}
      <div className="flex flex-wrap gap-2 min-h-10">
        <AnimatePresence mode='popLayout'>
          {skills && skills.length > 0 ? (
            skills.map(skill => (
              <SkillTag key={skill} skill={skill} onRemove={() => removeSkill(skill)} />
            ))
          ) : (
            <p className="text-slate-500 text-sm italic">No skills added yet.</p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Skills;