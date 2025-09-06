import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { FiEdit, FiUser, FiMail, FiPhone, FiSun, FiMoon } from 'react-icons/fi';

const Profile = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.user);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? saved === 'true' : false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
  };

  return (
    <div className="container mx-auto px-20 py-20">
      <h1 className="text-3xl font-bold mb-6">{t('profile')}</h1>

      <div className="bg-white rounded-lg shadow-md p-6 ">
        <div className="flex items-center mb-6">
          {profile?.photoURL ? (
            <img
              src={profile.photoURL}
              alt={t('profile')}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-amber-500 flex items-center justify-center">
              <FiUser size={32} className="text-white" />
            </div>
          )}
          <div className="ml-4">
            <h2 className="text-xl font-bold">
              {profile?.displayName || user?.displayName || t('user')}
            </h2>
            <button className="text-red-600 hover:underline flex items-center mt-1">
              <FiEdit size={14} className="mr-1" />
              {t('edit_profile')}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border-b pb-4">
            <h3 className="font-medium mb-2 flex items-center">
              <FiMail className="mr-2" /> {t('email')}
            </h3>
            <p className="text-gray-600 dark:text-gray-600">
              {user?.email || t('not_specified')}
            </p>
          </div>

          <div className="border-b pb-4">
            <h3 className="font-medium mb-2 flex items-center">
              <FiPhone className="mr-2" /> {t('phone')}
            </h3>
            <p className="text-gray-600 dark:text-gray-600">
              {profile?.phoneNumber || t('not_specified')}
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2">{t('account_settings')}</h3>
            <button className="text-red-600 hover:underline">
              {t('change_password')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;