import React from 'react';
import { motion } from 'framer-motion';
import { UserPlusIcon, DocumentArrowUpIcon, SparklesIcon } from '@heroicons/react/24/outline';

// Data for the 3 steps
const steps = [
  {
    icon: UserPlusIcon,
    title: '1. Create Profile',
    description: 'Sign up as a candidate and build your professional profile in minutes.',
  },
  {
    icon: DocumentArrowUpIcon,
    title: '2. Upload Resume',
    description: 'Our AI will automatically parse your resume, extracting your skills and experience.',
  },
  {
    icon: SparklesIcon,
    title: '3. Get Matched',
    description: 'Our system intelligently ranks and matches your profile with the perfect job opportunities.',
  },
];

// Animation for each card
const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 10 }
  }
};

const HowItWorks = () => {
  return (
    <div className="bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* --- Section Header --- */}
        <div className="text-center">
          <h2 className="text-base font-semibold text-blue-600 uppercase tracking-wide">
            How It Works
          </h2>
          <p className="mt-2 text-3xl font-extrabold text-slate-800 sm:text-4xl">
            Get Hired in 3 Easy Steps
          </p>
        </div>

        {/* --- 3-Step Grid --- */}
        <motion.div 
          initial="hidden"
          whileInView="visible" // Animates when it scrolls into view
          viewport={{ once: true, amount: 0.3 }}
          transition={{ staggerChildren: 0.2 }} // Animates children one by one
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {steps.map((step) => (
            <motion.div 
              key={step.title} 
              variants={cardVariants}
              className="text-center p-6 border border-slate-200 rounded-xl shadow-lg"
            >
              <div className="flex items-center justify-center h-16 w-16 bg-blue-100 rounded-full mx-auto">
                <step.icon className="h-8 w-8 text-blue-600" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-slate-800">{step.title}</h3>
              <p className="mt-2 text-base text-slate-600">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default HowItWorks;