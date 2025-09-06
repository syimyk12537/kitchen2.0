import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { auth } from '../../firebase/config';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { useTranslation } from 'react-i18next';

const PhoneAuth = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationId, setVerificationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  // ✅ Создаём Recaptcha
  const setupRecaptcha = () => {
    if (typeof window === 'undefined') return null; // SSR защита
    if (!auth) {
      console.error('Firebase auth is not initialized');
      return null;
    }
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        auth, // ⚡ ОБЯЗАТЕЛЬНО первым идёт auth
        'recaptcha-container',
        {
          size: 'invisible',
          callback: (response) => {
            console.log('reCAPTCHA solved', response);
          },
        }
      );
    }
    return window.recaptchaVerifier;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!mounted) return;
    setLoading(true);
    setError('');

    try {
      if (!phoneNumber.startsWith('+')) {
        throw new Error('Введите номер в формате +996..., +7..., +1...');
      }

      const appVerifier = setupRecaptcha();
      if (!appVerifier) throw new Error('Не удалось инициализировать reCAPTCHA');

      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setVerificationId(confirmation.verificationId);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!verificationId) throw new Error('Сначала получите код');
      if (!otp) throw new Error('Введите код из SMS');

      const credential = PhoneAuthProvider.credential(verificationId, otp);
      await signInWithCredential(auth, credential);

      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-center bg-cover py-8 px-4"
      style={{
        backgroundImage:
          "url('https://krots.top/uploads/posts/2024-01/1705942253_krots-top-p-fon-kukhni-dlya-fotoshopa-instagram-foni-12.jpg')",
      }}
    >
      <div
        className={`flex flex-col md:flex-row bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-lg overflow-hidden w-full max-w-4xl backdrop-blur-sm transform transition-all duration-500 ${
          mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        
        <div className="md:w-2/5 relative h-48 md:h-auto">
          <img
            src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=774&q=80"
            alt="Delicious food"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center p-4 md:p-6">
            <h2 className="text-xl md:text-2xl font-bold text-white text-center animate-fade-in">
              {t('Быстрый вход') || 'Быстрый вход'}
            </h2>
          </div>
        </div>

        <div className="md:w-3/5 p-6 md:p-8 animate-slide-up">
          <div className="text-center mb-6 md:mb-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white transform transition-transform hover:scale-105">
              {verificationId ? t('enter_sms_code') : t('login_with_phone')}
            </h2>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md dark:bg-red-900 dark:text-red-100 animate-shake">
              {error}
            </div>
          )}

          <form
            className="space-y-4 md:space-y-6"
            onSubmit={verificationId ? verifyOtp : handleSendOtp}
          >
            {!verificationId ? (
              <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  {t('phone_number')}
                </label>
                <PhoneInput
                  international
                  defaultCountry="RU"
                  value={phoneNumber}
                  onChange={setPhoneNumber}
                  className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md p-2 w-full transition-all focus-within:ring-2 focus-within:ring-red-500 focus-within:border-transparent"
                />
              </div>
            ) : (
              <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <label
                  htmlFor="otp"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  {t('sms_code')}
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="appearance-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  placeholder={t('enter_6_digit_code')}
                />
              </div>
            )}

            <div id="recaptcha-container"></div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all transform hover:-translate-y-0.5 focus:-translate-y-0.5 ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              } animate-fade-in-up`}
              style={{ animationDelay: '0.2s' }}
            >
              {loading
                ? t('loading')
                : verificationId
                ? t('verify')
                : t('get_code')}
            </button>
          </form>

          <div className="mt-6 text-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link
              to="/login"
              className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-all flex items-center justify-center"
            >
              {t('login_with_email')}
            </Link>
          </div>

          <div
            className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400 animate-fade-in-up"
            style={{ animationDelay: '0.4s' }}
          >
            <span>{t('no_account')} </span>
            <Link
              to="/signup"
              className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-all"
            >
              {t('signup')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneAuth;
