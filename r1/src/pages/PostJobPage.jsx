import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion'; // <--- Import AnimatePresence
// import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  ArrowLeftIcon,
  BriefcaseIcon,
  MapPinIcon,
  BanknotesIcon,
  WrenchScrewdriverIcon,
  ExclamationCircleIcon,
  ChevronUpDownIcon,
  CheckIcon,
  PencilIcon,
  CheckCircleIcon // <--- Import CheckCircleIcon for the success modal
} from '@heroicons/react/24/solid';

// --- 1. CITIES LIST (Kept Same) ---
const pakistanCities = [
  "Abbottabad", "Abdul Hakim", "Ahmedpur East", "Aliabad", "Alipur", "Arifwala", "Attock",
  "Badin", "Bagh", "Bahawalnagar", "Bahawalpur", "Bannu", "Barkhan", "Batkhela", "Battagram",
  "Bhakkar", "Bhalwal", "Bhimber", "Burewala",
  "Chakwal", "Chaman", "Charsadda", "Chichawatni", "Chiniot", "Chishtian", "Chitral", "Chunian",
  "Dadu", "Dadyal", "Daharki", "Dasu", "Daska", "Dera Allah Yar", "Dera Bugti", "Dera Ghazi Khan", "Dera Ismail Khan", "Dina",
  "Faisalabad", "Fateh Jang",
  "Ghotki", "Gilgit", "Gojra", "Gujar Khan", "Gujranwala", "Gujrat", "Gwadar",
  "Hafizabad", "Hangu", "Haripur", "Haroonabad", "Hasan Abdal", "Hasilpur", "Haveli", "Havelian", "Hub", "Hyderabad",
  "Islamabad",
  "Jacobabad", "Jalalpur Jattan", "Jampur", "Jaranwala", "Jauharabad", "Jhang", "Jhelum",
  "Kabirwala", "Kahror Pakka", "Kamalia", "Kamoke", "Kandhkot", "Karachi", "Karak", "Kasur", "Khairpur", "Khanewal", "Khanpur", "Kharian", "Khushab", "Khuzdar", "Kohat", "Kot Addu", "Kotli",
  "Lahore", "Lalamusa", "Larkana", "Layyah", "Lodhran", "Loralai",
  "Mailsi", "Mandi Bahauddin", "Mansehra", "Mardan", "Mastung", "Mian Channu", "Mianwali", "Mingora", "Mirpur", "Mirpur Khas", "Mirpur Mathelo", "Multan", "Muridke", "Murree", "Muzaffarabad", "Muzaffargarh",
  "Nankana Sahib", "Narowal", "Naudero", "Nawabshah", "Neelum", "Nowshera",
  "Okara",
  "Pakpattan", "Panjgur", "Pattoki", "Peshawar", "Pishin",
  "Qila Abdullah", "Qila Saifullah", "Quetta",
  "Rahim Yar Khan", "Rajanpur", "Rawalakot", "Rawalpindi", "Renala Khurd",
  "Sadiqabad", "Sahiwal", "Samundri", "Sanghar", "Sargodha", "Sehwan", "Shabqadar", "Shahdadkot", "Shahdadpur", "Shahkot", "Shakargarh", "Sheikhupura", "Shikarpur", "Shorkot", "Sialkot", "Sibi", "Skardu", "Sohawa", "Soianwala", "Sukkur", "Swabi", "Swat",
  "Talagang", "Tando Adam", "Tando Allahyar", "Tando Muhammad Khan", "Tank", "Taxila", "Thatta", "Toba Tek Singh", "Turbat",
  "Umerkot",
  "Vehari",
  "Wah Cantonment", "Wazirabad",
  "Zhob", "Ziarat"
];

// --- 2. COMPONENTS (InputError, JobCitySelect, FormInput) Kept Same ---
const InputError = ({ message }) => (
  <motion.p
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    className="text-red-600 text-xs mt-1 flex items-center gap-1 font-medium"
  >
    <ExclamationCircleIcon className="h-4 w-4" /> {message}
  </motion.p>
);

const JobCitySelect = ({ value, onChange, error }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => { setSearchTerm(value); }, [value]);

  const filteredCities = pakistanCities.filter(city =>
    city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (city) => {
    onChange({ target: { name: 'location', value: city } });
    setSearchTerm(city);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <MapPinIcon className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="e.g., 'Islamabad'"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
            onChange({ target: { name: 'location', value: e.target.value } });
          }}
          onClick={() => setIsOpen(true)}
          autoComplete="off"
          className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 rounded-lg border transition-all outline-none 
            ${error ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'}
          `}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <ChevronUpDownIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
        </div>
      </div>

      {error && <InputError message={error} />}

      {isOpen && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
          {filteredCities.length === 0 ? (
            <li className="relative cursor-default select-none py-2 pl-3 pr-9 text-slate-500 italic">
              No cities found
            </li>
          ) : (
            filteredCities.map((city, index) => (
              <li
                key={index}
                className="relative cursor-pointer select-none py-2 pl-10 pr-4 text-slate-900 hover:bg-blue-50 hover:text-blue-700"
                onClick={() => handleSelect(city)}
              >
                {city === value && (
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-blue-600">
                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                <span className={`block truncate ${city === value ? 'font-semibold' : 'font-normal'}`}>
                  {city}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

const FormInput = ({ label, name, value, onChange, icon, placeholder, error }) => (
  <div className="relative">
    <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">
      {label}
    </label>
    <div className="pointer-events-none absolute inset-y-0 left-0 top-7 flex items-center pl-3">
      {icon}
    </div>
    <input
      type="text"
      name={name}
      id={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-lg border transition-all outline-none 
        ${error ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'}`}
    />
    {error && <InputError message={error} />}
  </div>
);

// --- 5. MAIN PAGE COMPONENT ---
const PostJobPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    type: '',
    salary: '',
    skills: '',
    description: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); // <--- NEW STATE FOR MODAL

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) {
      setFormErrors({ ...formErrors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    let errors = {};
    if (!formData.title.trim()) errors.title = "Add a job title.";
    if (!formData.location.trim()) errors.location = "Add a job location.";
    if (!formData.salary.trim()) errors.salary = "Add a salary range.";
    if (!formData.description.trim()) errors.description = "Add a job description.";
    if (!formData.skills.trim()) errors.skills = "Add required skills.";
    if (!formData.type) errors.type = "Select a job type.";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/jobs', {
        ...formData,
        userId: user.userId
      });

      // Instead of alert(), we show the modal
      setShowSuccessModal(true);

    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    navigate('/employer/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative">
      {/* <Header /> */}

      {/* --- PROFESSIONAL SUCCESS MODAL --- */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={handleSuccessClose}
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center border border-slate-100"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-6">
                <CheckCircleIcon className="h-10 w-10 text-green-600" />
              </div>

              <h3 className="text-xl font-bold text-slate-800 mb-2">
                Job Posted Successfully!
              </h3>

              <p className="text-slate-500 text-sm mb-6">
                Your job listing is now live.
              </p>

              <button
                onClick={handleSuccessClose}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-slate-900/20"
              >
                Continue to Dashboard
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="grow max-w-4xl mx-auto w-full py-12 px-4">
        <button
          onClick={() => navigate('/employer/dashboard')}
          className="flex items-center text-slate-500 hover:text-blue-600 font-medium mb-6 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-blue-600 p-6 text-white flex items-center">
            <BriefcaseIcon className="h-8 w-8 mr-3" />
            <div>
              <h1 className="text-2xl font-bold">Post a New Job</h1>
              <p className="text-blue-100 text-sm">Find the perfect candidate for your company.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="Job Title"
                name="title"
                placeholder="e.g. Senior React Developer"
                value={formData.title}
                onChange={handleChange}
                error={formErrors.title}
                icon={<BriefcaseIcon className="h-5 w-5 text-slate-400" />}
              />

              <JobCitySelect
                value={formData.location}
                onChange={handleChange}
                error={formErrors.location}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Type</label>
                <div className="relative">
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className={`w-full p-2.5 bg-slate-50 rounded-lg border outline-none transition-all appearance-none ${formErrors.type ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                      }`}
                  >
                    <option value="">Select Type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <ChevronUpDownIcon className="h-5 w-5" />
                  </div>
                </div>
                {formErrors.type && <InputError message={formErrors.type} />}
              </div>

              <FormInput
                label="Salary Range"
                name="salary"
                placeholder="e.g. $80k - $120k"
                value={formData.salary}
                onChange={handleChange}
                error={formErrors.salary}
                icon={<BanknotesIcon className="h-5 w-5 text-slate-400" />}
              />
            </div>

            <div>
              <FormInput
                label="Required Skills (Comma separated)"
                name="skills"
                placeholder="React, Node.js, SQL..."
                value={formData.skills}
                onChange={handleChange}
                error={formErrors.skills}
                icon={<WrenchScrewdriverIcon className="h-5 w-5 text-slate-400" />}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Job Description</label>
              <textarea
                name="description"
                rows="6"
                placeholder="Describe the role, responsibilities, and requirements..."
                value={formData.description}
                onChange={handleChange}
                className={`w-full p-3 bg-slate-50 rounded-lg border outline-none transition-all 
                  ${formErrors.description ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'}`}
              ></textarea>
              {formErrors.description && <InputError message={formErrors.description} />}
            </div>

            <div className="flex justify-end pt-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading}
                className="flex items-center px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                <PencilIcon className="w-5 h-5 mr-2" />
                {loading ? 'Posting...' : 'Publish Job'}
              </motion.button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PostJobPage;