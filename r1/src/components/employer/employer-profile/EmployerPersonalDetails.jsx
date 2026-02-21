import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { Country, City } from 'country-state-city';

import {
  UserIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  MapPinIcon,
  PhoneIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  ExclamationCircleIcon,
  CheckIcon,
  ChevronUpDownIcon
} from '@heroicons/react/24/outline';

// --- Input Error Component ---
const InputError = ({ message }) => (
  <motion.p
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    className="text-red-600 text-xs mt-1 flex items-center gap-1 font-medium"
  >
    <ExclamationCircleIcon className="h-4 w-4" /> {message}
  </motion.p>
);

// --- GLOBAL LOCATION SELECTOR (Fixed Validation Logic) ---
// --- GLOBAL LOCATION SELECTOR (Fixed Validation Logic) ---
const GlobalLocationSelector = ({ value, onChange, disabled, error }) => {
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [isCityOpen, setIsCityOpen] = useState(false);

  // Memoize data to prevent lag
  const countries = React.useMemo(() => Country.getAllCountries(), []);
  const cities = React.useMemo(() => {
    return selectedCountryCode ? City.getCitiesOfCountry(selectedCountryCode) : [];
  }, [selectedCountryCode]);

  // --- SYNC STATE FROM PARENT VALUE ---
  useEffect(() => {
    if (value && value.includes(',')) {
      // Format: "City Name, Country Name"
      const parts = value.split(',');
      const countryName = parts[parts.length - 1].trim();
      const cityName = parts.slice(0, parts.length - 1).join(',').trim();

      setCitySearch(cityName);

      // Auto-set Country Code if not already set (Fixes "Edit Mode" Disabled Issue)
      if (!selectedCountryCode) {
        const foundCountry = countries.find(c => c.name === countryName);
        if (foundCountry) setSelectedCountryCode(foundCountry.isoCode);
      }
    } else if (!value) {
      // If parent value is empty, ensure visual text matches ONLY if we're not actively typing
      // (This prevents text disappearing while typing if parent clears value)
      if (!isCityOpen && citySearch !== "") {
        setCitySearch("");
      }
    }
  }, [value, countries, selectedCountryCode, isCityOpen]);

  const handleCountryChange = (e) => {
    setSelectedCountryCode(e.target.value);
    setCitySearch("");
    // CRITICAL: Clear parent value to force re-selection of city
    onChange({ target: { name: 'location', value: "" } });
  };

  const handleCityChange = (e) => {
    setCitySearch(e.target.value);
    if (!isCityOpen) setIsCityOpen(true);
    // CRITICAL: Clear parent value if user modifies text manually
    // This ensures they MUST select from dropdown for the value to be valid
    if (value) onChange({ target: { name: 'location', value: "" } });
  };

  const handleCitySelect = (city) => {
    const countryName = countries.find(c => c.isoCode === selectedCountryCode)?.name;
    const fullLocation = `${city.name}, ${countryName}`;

    setCitySearch(city.name);
    setIsCityOpen(false);
    // VALID SAVE: Send "City, Country" string to parent
    onChange({ target: { name: 'location', value: fullLocation } });
  };

  const filteredCities = cities.filter(city =>
    city.name.toLowerCase().includes(citySearch.toLowerCase())
  );

  return (
    <div className="space-y-3">
      {/* 1. Country Select */}
      <div>
        <label className="flex items-center text-sm font-semibold text-slate-700 mb-1">
          <MapPinIcon className="h-4 w-4 mr-1 text-slate-400" /> Country <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="relative">
          <select
            disabled={disabled}
            value={selectedCountryCode}
            onChange={handleCountryChange}
            className={`w-full p-2.5 rounded-lg border outline-none appearance-none transition-all ${disabled ? 'bg-slate-50 text-slate-400' :
              (error && !selectedCountryCode) ? 'border-red-500 ring-1 ring-red-500 bg-red-50' : 'bg-white border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              }`}
          >
            <option value="">Select Country...</option>
            {countries.map((country) => (
              <option key={country.isoCode} value={country.isoCode}>
                {country.flag} {country.name}
              </option>
            ))}
          </select>
          <ChevronUpDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
        </div>
        {error && !selectedCountryCode && <InputError message="Country is required." />}
      </div>

      {/* 2. City Search */}
      <div>
        <label className="flex items-center text-sm font-semibold text-slate-700 mb-1">
          City <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            placeholder={selectedCountryCode ? "Search & Select City..." : "Select a country first"}
            value={citySearch}
            onChange={handleCityChange}
            onClick={() => selectedCountryCode && !disabled && setIsCityOpen(true)}
            disabled={disabled || !selectedCountryCode}
            className={`w-full p-2.5 rounded-lg border outline-none transition-all ${disabled || !selectedCountryCode
              ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed'
              : (error && !value)
                ? 'border-red-500 ring-1 ring-red-500 bg-red-50'
                : 'bg-white border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              }`}
          />

          {isCityOpen && !disabled && selectedCountryCode && (
            <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
              {filteredCities.length === 0 ? (
                <li className="relative cursor-default select-none py-2 pl-3 pr-9 text-slate-500 italic">
                  No cities found
                </li>
              ) : (
                filteredCities.map((city, index) => (
                  <li
                    key={index}
                    className="relative cursor-pointer select-none py-2 pl-10 pr-4 text-slate-900 hover:bg-blue-50 hover:text-blue-700"
                    onClick={() => handleCitySelect(city)}
                  >
                    <span className="block truncate">{city.name}</span>
                    {city.name === citySearch && (
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-blue-600">
                        <CheckIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    )}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
        {/* Error: Country selected but City is not valid (user typed but didn't select) */}
        {error && selectedCountryCode && !value && <InputError message="Please select a valid city from the dropdown list." />}
      </div>
    </div>
  );
};

const EmployerPersonalDetails = () => {
  const { user } = useSelector((state) => state.auth);

  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    location: '',
    website: '',
    contactNumber: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/employer/profile/${user.userId}`);
        if (response.data) {
          setFormData({
            firstName: response.data.firstName || '',
            lastName: response.data.lastName || '',
            companyName: response.data.companyName || '',
            location: response.data.location || '',
            website: response.data.website || '',
            contactNumber: response.data.contactNumber || ''
          });
        }
      } catch (error) {
        console.error("Error fetching employer profile:", error);
      }
    };

    if (user?.userId) fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) {
      setFormErrors({ ...formErrors, [e.target.name]: '' });
    }
  };

  // --- VALIDATION LOGIC ---
  const validate = () => {
    let errors = {};

    if (!formData.companyName.trim()) errors.companyName = "Company/Display name is required.";
    if (!formData.firstName.trim()) errors.firstName = "First name is required.";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required.";

    // Strict Location Check
    // If this is empty, validation WILL fail
    if (!formData.location || !formData.location.trim()) {
      errors.location = "Location is required.";
    }

    if (!formData.website.trim()) {
      errors.website = "Website URL is required.";
    } else {
      const urlPattern = new RegExp('^(https?:\\/\\/)?' +
        '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' +
        '((\\d{1,3}\\.){3}\\d{1,3}))' +
        '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' +
        '(\\?[;&a-z\\d%_.~+=-]*)?' +
        '(\\#[-a-z\\d_]*)?$', 'i');
      if (!urlPattern.test(formData.website)) errors.website = "Invalid URL format.";
    }

    if (!formData.contactNumber) {
      errors.contactNumber = "Contact number is required.";
    } else if (!isValidPhoneNumber(formData.contactNumber)) {
      errors.contactNumber = "Invalid phone number for the selected country.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return; // STOPS HERE IF ERRORS EXIST

    try {
      await axios.post(`http://localhost:5000/api/employer/profile`, {
        ...formData,
        userId: user.userId
      });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
      setFormErrors({});
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile.' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 mb-8"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <BuildingOfficeIcon className="h-7 w-7 mr-2 text-blue-600" />
          Profile
        </h2>
        <button
          type="button"
          onClick={() => {
            setIsEditing(!isEditing);
            if (isEditing) setFormErrors({});
          }}
          className={`flex items-center px-4 py-2 rounded-lg font-medium transition-all ${isEditing
            ? "text-red-600 hover:bg-red-50"
            : "text-blue-600 hover:bg-blue-50 border border-blue-100"
            }`}
        >
          {isEditing ? "Cancel" : (
            <><PencilSquareIcon className="h-4 w-4 mr-2" /> Edit Profile</>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="md:col-span-2">
            <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
              <BuildingOfficeIcon className="h-4 w-4 mr-1 text-slate-400" /> Company or Display Name  <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="companyName"
              disabled={!isEditing}
              value={formData.companyName}
              onChange={handleChange}
              placeholder="e.g. Tech Solutions OR Your Name"
              className={`w-full p-3 rounded-xl border outline-none transition-all ${formErrors.companyName ? "border-red-500 ring-1 ring-red-500 bg-red-50" :
                isEditing ? "bg-white border-blue-300 focus:ring-2 focus:ring-blue-100" : "bg-slate-50 border-slate-100 font-medium text-slate-600"
                }`}
            />
            {formErrors.companyName && <InputError message={formErrors.companyName} />}
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
              <UserIcon className="h-4 w-4 mr-1 text-slate-400" /> First Name <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="firstName"
              disabled={!isEditing}
              value={formData.firstName}
              onChange={handleChange}
              className={`w-full p-2.5 rounded-lg border outline-none transition-all ${formErrors.firstName ? "border-red-500 ring-1 ring-red-500 bg-red-50" :
                isEditing ? "bg-white border-blue-300 focus:ring-2 focus:ring-blue-100" : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
            />
            {formErrors.firstName && <InputError message={formErrors.firstName} />}
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
              <UserIcon className="h-4 w-4 mr-1 text-slate-400" /> Last Name <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="lastName"
              disabled={!isEditing}
              value={formData.lastName}
              onChange={handleChange}
              className={`w-full p-2.5 rounded-lg border outline-none transition-all ${formErrors.lastName ? "border-red-500 ring-1 ring-red-500 bg-red-50" :
                isEditing ? "bg-white border-blue-300 focus:ring-2 focus:ring-blue-100" : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
            />
            {formErrors.lastName && <InputError message={formErrors.lastName} />}
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
              <GlobeAltIcon className="h-4 w-4 mr-1 text-slate-400" /> Website URL <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="website"
              disabled={!isEditing}
              value={formData.website}
              onChange={handleChange}
              placeholder="https://www.company.com"
              className={`w-full p-2.5 rounded-lg border outline-none transition-all ${formErrors.website ? "border-red-500 ring-1 ring-red-500 bg-red-50" :
                isEditing ? "bg-white border-blue-300 focus:ring-2 focus:ring-blue-100" : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
            />
            {formErrors.website && <InputError message={formErrors.website} />}
          </div>

          {/* --- GLOBAL LOCATION SELECTOR --- */}
          <GlobalLocationSelector
            value={formData.location}
            onChange={handleChange}
            disabled={!isEditing}
            error={formErrors.location}
          />

          <div className="md:col-span-2">
            <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
              <PhoneIcon className="h-4 w-4 mr-1 text-slate-400" /> Business Contact <span className="text-red-500 ml-1">*</span>
            </label>
            <div className={isEditing ? "" : "pointer-events-none opacity-70"}>
              <PhoneInput
                country={'pk'}
                value={formData.contactNumber}
                onChange={phone => setFormData({ ...formData, contactNumber: '+' + phone })}
                inputStyle={{
                  width: '100%',
                  height: '48px',
                  borderRadius: '0.75rem',
                  fontSize: '1rem',
                  borderColor: formErrors.contactNumber ? '#ef4444' : '#cbd5e1',
                  backgroundColor: isEditing ? 'white' : '#f8fafc',
                }}
                buttonStyle={{
                  borderColor: formErrors.contactNumber ? '#ef4444' : '#cbd5e1',
                  borderRadius: '0.75rem 0 0 0.75rem',
                  backgroundColor: isEditing ? 'white' : '#f8fafc',
                }}
                disabled={!isEditing}
              />
            </div>
            {formErrors.contactNumber && <InputError message={formErrors.contactNumber} />}
          </div>
        </div>

        {message && (
          <div className={`p-4 rounded-xl flex items-center ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
            {message.type === 'success' ? <CheckCircleIcon className="h-5 w-5 mr-2" /> : <ExclamationCircleIcon className="h-5 w-5 mr-2" />}
            {message.text}
          </div>
        )}

        {isEditing && (
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all active:scale-95"
            >
              Save Profile
            </button>
          </div>
        )}
      </form>
    </motion.div>
  );
};

export default EmployerPersonalDetails;