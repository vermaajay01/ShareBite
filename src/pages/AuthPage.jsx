
import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth, db } from '../firebase-config';
import {
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaUser,
  FaHandHoldingHeart,
  FaArrowRight,
  FaCheckCircle,
  FaBuilding,
  FaMapMarkerAlt,
  FaIdCard,
} from 'react-icons/fa';

const AuthPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState('donor');

  const [organizationName, setOrganizationName] = useState('');
  const [organizationAddress, setOrganizationAddress] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    const trimmedOrganization = organizationName.trim();
    const trimmedAddress = organizationAddress.trim();
    const trimmedRegistration = registrationNumber.trim();

    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (!isLogin && !trimmedName) {
      setError('Please enter your full name.');
      return;
    }

    if (!isLogin && password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (!isLogin && !['donor', 'ngo'].includes(selectedRole)) {
      setError('Please select a valid account type.');
      return;
    }

    if (!isLogin && selectedRole === 'ngo') {
      if (!trimmedOrganization || !trimmedAddress || !trimmedRegistration) {
        setError('Please complete all organization verification details.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );

        setSuccess('Login successful! Redirecting...');
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );

        const uid = userCredential.user.uid;
        const batch = writeBatch(db);

        const profileData = {
          email: userCredential.user.email,
          name: trimmedName,
          role: selectedRole,
          createdAt: new Date().toISOString(),
        };

        if (selectedRole === 'ngo') {
          profileData.organizationName = trimmedOrganization;
          profileData.organizationAddress = trimmedAddress;
          profileData.registrationNumber = trimmedRegistration;
          profileData.verificationStatus = 'pending';
          profileData.verificationSubmittedAt = serverTimestamp();
        }

        batch.set(doc(db, 'users', uid), profileData);

        batch.set(doc(db, 'notificationRecipients', uid), {
          uid,
          role: selectedRole,
        });

        await batch.commit();

        setSuccess(
          selectedRole === 'ngo'
            ? 'Account created! Your NGO verification is pending admin approval.'
            : 'Your ShareBite account has been created!'
        );
      }

      navigate('/', { replace: true });
    } catch (err) {
      console.error('ShareBite authentication error:', err);

      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('This email is already registered. Please log in instead.');
          break;

        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;

        case 'auth/weak-password':
          setError('Password must contain at least 6 characters.');
          break;

        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('Incorrect email or password. Please try again.');
          break;

        case 'auth/too-many-requests':
          setError('Too many attempts. Please wait and try again.');
          break;

        case 'auth/network-request-failed':
          setError('Network error. Please check your internet connection.');
          break;

        case 'permission-denied':
        case 'firestore/permission-denied':
          setError(
            'Your authentication account was created, but your ShareBite profile could not be saved. Please contact an administrator.'
          );
          break;

        default:
          setError(err.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin((previous) => !previous);
    setEmail('');
    setPassword('');
    setName('');
    setSelectedRole('donor');
    setOrganizationName('');
    setOrganizationAddress('');
    setRegistrationNumber('');
    setError('');
    setSuccess('');
    setShowPassword(false);
  };

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-[#fafcfa] py-3.5 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60';

  return (
    <div className="flex min-h-[calc(100vh-100px)] items-center justify-center bg-[#f7faf7] px-4 py-10 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl shadow-emerald-900/5 lg:grid-cols-2">

        {/* Branding panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#153d2b] p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-lime-300/10 blur-3xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/sharebite-logo.png"
                alt="ShareBite logo"
                className="h-12 w-12 rounded-xl bg-white p-1 object-contain shadow-md"
              />
              <div>
                <span className="text-2xl font-extrabold tracking-tight">
                  ShareBite
                </span>
                <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-200">
                  Share Food. Spread Hope.
                </p>
              </div>
            </Link>

            <div className="mt-24">
              <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">
                Share Food. Spread Hope.
              </p>
              <h1 className="text-5xl font-extrabold leading-tight xl:text-6xl">
                Together,
                <span className="block text-emerald-300">we can end</span>
                food waste.
              </h1>
              <p className="mt-7 max-w-md text-base leading-8 text-emerald-50/80">
                A little food shared can make a big difference. Join a
                community that believes every meal matters and everyone
                deserves access to nutritious food.
              </p>
            </div>

            <div className="mt-12 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                  <FaHandHoldingHeart />
                </div>
                <div>
                  <p className="font-semibold">Give with purpose</p>
                  <p className="text-sm text-emerald-100/60">
                    Turn surplus food into hope.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                  <FaCheckCircle />
                </div>
                <div>
                  <p className="font-semibold">Make connections</p>
                  <p className="text-sm text-emerald-100/60">
                    Bring donors and NGOs together.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-12 border-t border-white/15 pt-6">
            <p className="text-sm text-emerald-100/60">
              Supporting UN Sustainable Development Goal 2: Zero Hunger.
            </p>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16">
          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-3 lg:hidden"
            >
              <img
                src="/sharebite-logo.png"
                alt="ShareBite logo"
                className="h-11 w-11 rounded-xl bg-white p-1 object-contain shadow-sm"
              />
              <div>
                <span className="text-2xl font-extrabold text-gray-900">
                  Share<span className="text-emerald-600">Bite</span>
                </span>
                <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                  Share Food. Spread Hope.
                </p>
              </div>
            </Link>

            <div className="mb-9">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-emerald-700">
                {isLogin ? 'Welcome Back' : 'Join Our Community'}
              </p>
              <h2 className="text-4xl font-extrabold tracking-tight text-gray-900">
                {isLogin ? 'Sign in' : 'Create account'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                {isLogin
                  ? 'Welcome back! Enter your details to access your ShareBite account.'
                  : 'Create your account and start making a difference today.'}
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-700">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {!isLogin && (
                <>
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name
                    </label>
                    <div className="relative">
                      <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        disabled={isLoading}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="role" className="mb-2 block text-sm font-semibold text-gray-700">
                      I want to register as
                    </label>
                    <select
                      id="role"
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 bg-[#fafcfa] px-4 py-3.5 text-sm text-gray-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    >
                      <option value="donor">Food Donor</option>
                      <option value="ngo">NGO / Organization</option>
                    </select>
                  </div>

                  {selectedRole === 'ngo' && (
                    <div className="space-y-5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          Organization verification
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          Provide your organization's details. An administrator
                          will review your application.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="organizationName" className="mb-2 block text-sm font-semibold text-gray-700">
                          Organization Name
                        </label>
                        <div className="relative">
                          <FaBuilding className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            id="organizationName"
                            type="text"
                            value={organizationName}
                            onChange={(e) => setOrganizationName(e.target.value)}
                            placeholder="Registered organization name"
                            required
                            disabled={isLoading}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="registrationNumber" className="mb-2 block text-sm font-semibold text-gray-700">
                          Registration Number
                        </label>
                        <div className="relative">
                          <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            id="registrationNumber"
                            type="text"
                            value={registrationNumber}
                            onChange={(e) => setRegistrationNumber(e.target.value)}
                            placeholder="NGO / Trust / Society registration ID"
                            required
                            disabled={isLoading}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="organizationAddress" className="mb-2 block text-sm font-semibold text-gray-700">
                          Organization Address
                        </label>
                        <div className="relative">
                          <FaMapMarkerAlt className="absolute left-4 top-4 text-gray-400" />
                          <textarea
                            id="organizationAddress"
                            rows={3}
                            value={organizationAddress}
                            onChange={(e) => setOrganizationAddress(e.target.value)}
                            placeholder="Complete registered address"
                            required
                            disabled={isLoading}
                            className="w-full rounded-xl border border-gray-200 bg-[#fafcfa] py-3.5 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <p className="text-xs leading-5 text-emerald-800">
                        Your account will remain pending until an administrator
                        approves your organization.
                      </p>
                    </div>
                  )}
                </>
              )}

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={isLoading}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    minLength={6}
                    required
                    disabled={isLoading}
                    className="w-full rounded-xl border border-gray-200 bg-[#fafcfa] py-3.5 pl-11 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    disabled={isLoading}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-emerald-600"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {!isLogin && (
                  <p className="mt-2 text-xs text-gray-400">
                    Use at least 6 characters.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {isLogin ? 'Sign In to ShareBite' : 'Create My Account'}
                    <FaArrowRight />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-gray-100 pt-7 text-center">
              <p className="text-sm text-gray-500">
                {isLogin ? "Don't have an account?" : 'Already have an account?'}
              </p>
              <button
                type="button"
                onClick={switchMode}
                disabled={isLoading}
                className="mt-2 font-bold text-emerald-700 transition hover:text-emerald-800 hover:underline"
              >
                {isLogin ? 'Create an account' : 'Sign in instead'}
              </button>
            </div>

            <p className="mt-8 text-center text-xs leading-6 text-gray-400">
              By joining ShareBite, you become part of a community working
              towards a world with less food waste and more hope.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
