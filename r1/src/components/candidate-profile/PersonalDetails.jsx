import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserIcon, EnvelopeIcon, PhoneIcon, MapPinIcon,
  IdentificationIcon, UserGroupIcon, CalendarIcon,
  PencilSquareIcon, CheckIcon, ExclamationCircleIcon, ChevronUpDownIcon
} from '@heroicons/react/24/solid';
import { useDispatch, useSelector } from 'react-redux';
import { savePersonal, getProfile, reset } from '../../features/profile/profileSlice';

// --- IMPORTS ---
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { Country, City } from 'country-state-city';

// --- HELPER COMPONENTS ---

const FormInput = ({ label, name, value, onChange, icon, placeholder, type = 'text', disabled, error }) => {
  const [inputType, setInputType] = useState(type);
  const handleFocus = () => { if (type === 'date') setInputType('date'); };
  const handleBlur = () => { if (type === 'date' && !value) setInputType('text'); };

  useEffect(() => { if (type === 'date' && !value) setInputType('text'); }, [value, type]);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
          {label} <span className="text-red-500">*</span>
        </label>
      )}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className={error ? "text-red-400" : "text-slate-400"}>{icon}</span>
        </div>
        <input
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder={placeholder}
          max={type === 'date' ? new Date().toISOString().split("T")[0] : undefined}
          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border transition-all outline-none font-medium
            ${disabled
              ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
              : error
                ? 'bg-red-50 border-red-500 focus:ring-2 focus:ring-red-200'
                : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            }
          `}
        />
        {error && <p className="text-red-500 text-xs mt-1 font-medium ml-1">● {error}</p>}
      </div>
    </div>
  );
};

const FormSelect = ({ label, name, value, onChange, icon, children, disabled, error }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
        {label} <span className="text-red-500">*</span>
      </label>
    )}
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <span className={error ? "text-red-400" : "text-slate-400"}>{icon}</span>
      </div>
      <select name={name} value={value} onChange={onChange} disabled={disabled}
        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border transition-all outline-none appearance-none font-medium ${disabled ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed' : error ? 'bg-red-50 border-red-500 focus:ring-2 focus:ring-red-200' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'}`}>
        {children}
      </select>
      {error && <p className="text-red-500 text-xs mt-1 font-medium ml-1">● {error}</p>}
    </div>
  </div>
);

// --- GLOBAL LOCATION SELECTOR (FIXED: Reverse Lookup) ---
const GlobalLocationSelector = ({ value, onChange, disabled, error }) => {
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [isCityOpen, setIsCityOpen] = useState(false);

  const countries = Country.getAllCountries();
  const cities = selectedCountryCode ? City.getCitiesOfCountry(selectedCountryCode) : [];

  // --- FIX START: Logic to Pre-fill Country & City ---
  useEffect(() => {
    if (value && value.includes(',')) {
      const parts = value.split(',');
      const cityName = parts[0].trim();
      const countryName = parts[1]?.trim(); // Get the country name part

      setCitySearch(cityName);

      // If we have a country name but no code selected, try to find the code
      if (countryName && !selectedCountryCode) {
        const foundCountry = countries.find(c => c.name.toLowerCase() === countryName.toLowerCase());
        if (foundCountry) {
          setSelectedCountryCode(foundCountry.isoCode);
        }
      }
    } else if (!value) {
      setCitySearch("");
      setSelectedCountryCode("");
    }
  }, [value]); // Dependent on 'value' from Redux
  // --- FIX END ---

  const handleCountryChange = (e) => {
    setSelectedCountryCode(e.target.value);
    setCitySearch("");
    // Clear parent state immediately so validation fails if they stop here
    onChange({ target: { name: 'location', value: "" } });
  };

  const handleCityChange = (e) => {
    setCitySearch(e.target.value);
    if (!isCityOpen) setIsCityOpen(true);
    // Clear parent state while typing (forces selection)
    onChange({ target: { name: 'location', value: "" } });
  };

  const handleCitySelect = (city) => {
    const countryName = countries.find(c => c.isoCode === selectedCountryCode)?.name;
    const fullLocation = `${city.name}, ${countryName}`;
    setCitySearch(city.name);
    setIsCityOpen(false);
    onChange({ target: { name: 'location', value: fullLocation } });
  };

  const filteredCities = cities.filter(city =>
    city.name.toLowerCase().includes(citySearch.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Country Select */}
      <div className="w-full">
        <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
          Country <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MapPinIcon className="h-5 w-5 text-slate-400" />
          </div>
          <div className="relative">
            <select
              disabled={disabled}
              value={selectedCountryCode}
              onChange={handleCountryChange}
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none appearance-none transition-all font-medium ${disabled ? 'bg-slate-100 text-slate-500' :
                  (error && !selectedCountryCode) ? 'bg-red-50 border-red-500' : 'bg-slate-50 border-slate-200 focus:border-blue-500'
                }`}
            >
              <option value="">Select Country...</option>
              {countries.map((country) => (
                <option key={country.isoCode} value={country.isoCode}>
                  {country.name}
                </option>
              ))}
            </select>
            <ChevronUpDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>
          {/* Validation: Show error if no country code is selected */}
          {error && !selectedCountryCode && <p className="text-red-500 text-xs mt-1 font-medium ml-1">● Country is required</p>}
        </div>
      </div>

      {/* City Search */}
      <div className="w-full">
        <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
          City <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MapPinIcon className="h-5 w-5 text-slate-400" />
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder={selectedCountryCode ? "Search City..." : "Select Country First"}
              value={citySearch}
              onChange={handleCityChange}
              onClick={() => selectedCountryCode && !disabled && setIsCityOpen(true)}
              disabled={disabled || !selectedCountryCode}
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all font-medium ${disabled || !selectedCountryCode
                  ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                  : (error && !value)
                    ? 'bg-red-50 border-red-500'
                    : 'bg-slate-50 border-slate-200 focus:border-blue-500'
                }`}
            />

            {isCityOpen && !disabled && selectedCountryCode && (
              <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                {filteredCities.length === 0 ? (
                  <li className="relative cursor-default select-none py-2 pl-3 pr-9 text-slate-500 italic">No cities found</li>
                ) : (
                  filteredCities.map((city, index) => (
                    <li
                      key={index}
                      className="relative cursor-pointer select-none py-2 pl-10 pr-4 text-slate-900 hover:bg-blue-50 hover:text-blue-700"
                      onClick={() => handleCitySelect(city)}
                    >
                      <span className="block truncate">{city.name}</span>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
          {/* Validation: Show error if country is selected but city is not valid/saved */}
          {error && selectedCountryCode && !value && <p className="text-red-500 text-xs mt-1 font-medium ml-1">● City is required</p>}
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---

const PersonalDetails = () => {
  const dispatch = useDispatch();
  const { personal, message } = useSelector((state) => state.profile);
  const { user } = useSelector((state) => state.auth);

  const [isEditing, setIsEditing] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', location: '',
    gender: 'Male', cnic: '', date_of_birth: ''
  });

  useEffect(() => {
    if (personal && !isEditing) {
      setFormData({
        fullName: personal.fullName || '',
        email: user?.email || '',
        phone: personal.contact || '',
        location: personal.location || '',
        gender: personal.gender || 'Male',
        cnic: personal.cnic || '',
        date_of_birth: personal.date_of_birth || ''
      });
    }
  }, [personal, user, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (statusMsg.text) setStatusMsg({ type: '', text: '' });
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const validate = () => {
    let tempErrors = {};
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;

    if (!formData.fullName.trim()) tempErrors.fullName = "Full Name is required";

    // Strict Location Validation: Must not be empty
    if (!formData.location || !formData.location.trim()) {
      tempErrors.location = "Location is required";
    }

    if (!formData.date_of_birth) {
      tempErrors.date_of_birth = "Date of Birth is required";
    } else {
      const selectedDate = new Date(formData.date_of_birth);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) tempErrors.date_of_birth = "Date cannot be in the future.";
    }

    if (!formData.cnic) tempErrors.cnic = "CNIC is required";
    else if (!cnicRegex.test(formData.cnic)) tempErrors.cnic = "Invalid Format (Use: 12345-1234567-1)";

    if (!formData.phone) {
      tempErrors.phone = "Phone number is required";
    } else if (!isValidPhoneNumber(formData.phone)) {
      tempErrors.phone = "Invalid phone number for selected country";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    if (!validate()) return;

    try {
      await dispatch(savePersonal({
        ...formData,
        userId: user.userId,
        contact: formData.phone
      })).unwrap();

      dispatch(getProfile(user.userId));
      setStatusMsg({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
      setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);

    } catch (error) {
      console.error("Save failed:", error);
      setStatusMsg({ type: 'error', text: message || "Failed to save details." });
    }
  };

  const handleEditToggle = () => {
    if (!isEditing) dispatch(reset());
    setIsEditing(!isEditing);
    setStatusMsg({ type: '', text: '' });
    setErrors({});
  };

  const handleCancel = () => {
    setIsEditing(false);
    setStatusMsg({ type: '', text: '' });
    setErrors({});
    dispatch(reset());
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Personal Details</h2>
        <button type="button" onClick={handleEditToggle} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${isEditing ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
          {isEditing ? <><CheckIcon className="h-4 w-4" /> Editing Mode</> : <><PencilSquareIcon className="h-4 w-4" /> Edit Profile</>}
        </button>
      </div>

      <AnimatePresence>
        {statusMsg.text && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={`mb-6 p-4 rounded-lg flex items-center gap-3 border ${statusMsg.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
            {statusMsg.type === 'error' ? <ExclamationCircleIcon className="h-5 w-5 shrink-0" /> : <CheckIcon className="h-5 w-5 shrink-0" />}
            <span className="font-semibold text-sm">{statusMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} disabled={!isEditing} icon={<UserIcon className="h-5 w-5" />} placeholder="Enter Full Name" error={errors.fullName} />

          {/* Email Label Manual */}
          <div className="w-full">
            <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">Email</label>
            <FormInput name="email" value={formData.email} disabled={true} icon={<EnvelopeIcon className="h-5 w-5" />} placeholder="Email" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormSelect label="Gender" name="gender" value={formData.gender} onChange={handleChange} disabled={!isEditing} icon={<UserGroupIcon className="h-5 w-5 text-slate-400" />}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </FormSelect>
          <FormInput label="CNIC" name="cnic" value={formData.cnic} onChange={handleChange} disabled={!isEditing} icon={<IdentificationIcon className="h-5 w-5" />} placeholder="12345-1234567-1" error={errors.cnic} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput label="Date of Birth" type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} disabled={!isEditing} icon={<CalendarIcon className="h-5 w-5" />} placeholder="D.O.B" error={errors.date_of_birth} />

          {/* PHONE INPUT */}
          <div className="w-full">
            <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 z-20">
                <PhoneIcon className="h-5 w-5 text-slate-400" />
              </div>
              <div className={isEditing ? "" : "pointer-events-none opacity-70"}>
                <PhoneInput
                  country={'pk'}
                  value={formData.phone}
                  onChange={phone => setFormData({ ...formData, phone: '+' + phone })}
                  containerStyle={{ width: '100%' }}
                  inputStyle={{
                    width: '100%',
                    height: '46px',
                    paddingLeft: '80px',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    borderColor: errors.phone ? '#ef4444' : '#e2e8f0',
                    backgroundColor: isEditing ? 'white' : '#f8fafc',
                    fontWeight: 500
                  }}
                  buttonStyle={{
                    position: 'absolute',
                    left: '35px',
                    top: '1px',
                    bottom: '1px',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '0',
                    borderRight: '1px solid #e2e8f0'
                  }}
                  disabled={!isEditing}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1 font-medium ml-1">● {errors.phone}</p>}
            </div>
          </div>
        </div>

        {/* GLOBAL LOCATION SELECTOR */}
        <GlobalLocationSelector
          value={formData.location}
          onChange={handleChange}
          disabled={!isEditing}
          error={errors.location}
        />

        {isEditing && (
          <div className="flex justify-end pt-4 gap-3 border-t border-slate-100 mt-4">
            <button type="button" onClick={handleCancel} className="px-6 py-3 text-slate-500 font-bold hover:text-slate-700 transition-colors">Cancel</button>
            <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-colors">Save Changes</button>
          </div>
        )}
      </form>
    </motion.div>
  );
};

export default PersonalDetails;