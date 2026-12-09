
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { DOCTOR_SUGGESTIONS } from '../utils/doctorSuggestions';

export default function AuthPage({ mode, role }) {
  const isRegister = mode === 'register';
  const loginRole = role || 'patient';

  const { user, login, register, registerDoctor } = useAuth();

  const [accountType, setAccountType] = useState('patient');

  const [doctorProfile, setDoctorProfile] = useState({
    specialization: '',
    qualifications: '',
    experience_years: '',
    clinic_name: '',
    city: '',
    bio: '',
    phone: '',
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginCompleted, setLoginCompleted] = useState(false);

  // Registration automatically signs in the newly created account.
  if (user && isRegister) {
    return (
      <Navigate
        to={
          user.role === 'admin'
            ? '/admin'
            : user.role === 'doctor'
              ? '/doctor'
              : '/'
        }
        replace
      />
    );
  }

  // Redirect only after a successful login.
  if (user && !isRegister && loginCompleted) {
    return (
      <Navigate
        to={
          user.role === 'admin'
            ? '/admin'
            : user.role === 'doctor'
              ? '/doctor'
              : '/'
        }
        replace
      />
    );
  }

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (isRegister && !form.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!form.email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!form.password) {
      setError('Please enter your password.');
      return;
    }

    if (
      isRegister &&
      accountType === 'doctor' &&
      (
        !doctorProfile.specialization.trim() ||
        !doctorProfile.qualifications.trim() ||
        !doctorProfile.city.trim() ||
        doctorProfile.experience_years === ''
      )
    ) {
      setError(
        'Please complete your specialization, qualifications, experience and city.'
      );
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        const details = {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        };

        if (accountType === 'doctor') {
          await registerDoctor({
            ...details,
            profile: {
              ...doctorProfile,
              experience_years: Number(
                doctorProfile.experience_years
              ),
            },
          });
        } else {
          await register(details);
        }
      } else {
        await login(
          {
            email: form.email.trim(),
            password: form.password,
          },
          loginRole
        );

        setLoginCompleted(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const roleLabels = {
    patient: 'Patient',
    doctor: 'Doctor',
    admin: 'Administrator',
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-brand">
          <div className="brand-icon">
            <HeartPulse size={24} />
          </div>

          <div>
            <strong>Sweety</strong>
            <span>HEALTH TRACKER</span>
          </div>
        </div>

        <div className="auth-visual-content">
          <span className="welcome-tag">
            <Activity size={14} />
            YOUR HEALTH, YOUR JOURNEY
          </span>

          <h1>
            Small steps.
            <br />
            Healthier habits.
            <br />
            <span>Better awareness.</span>
          </h1>

          <p>
            A simple place to record your glucose readings,
            understand your patterns, and stay consistent.
          </p>

          <div className="auth-feature-list">
            <div>
              <span className="feature-check">✓</span>
              Track daily glucose readings
            </div>

            <div>
              <span className="feature-check">✓</span>
              Explore your personal reports
            </div>

            <div>
              <span className="feature-check">✓</span>
              Keep your records in one place
            </div>
          </div>
        </div>

        <div className="auth-decoration">
          <div className="auth-decoration-circle circle-a" />
          <div className="auth-decoration-circle circle-b" />

          <div className="auth-decoration-card">
            <Activity size={25} />

            <div>
              <strong>Stay consistent</strong>
              <span>Your progress starts here</span>
            </div>
          </div>
        </div>

        <p className="auth-visual-footer">
          A little care, every day.
        </p>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand">
          <div className="brand-icon">
            <HeartPulse size={22} />
          </div>

          <strong>Sweety</strong>
        </div>

        <div className="auth-form-container">
          <div className="auth-form-heading">
            <span className="section-kicker">
              {isRegister
                ? 'GET STARTED'
                : `${roleLabels[loginRole] || 'User'} LOGIN`}
            </span>

            <h2>
              {isRegister
                ? 'Create your account'
                : `${roleLabels[loginRole] || 'User'} sign in`}
            </h2>

            <p>
              {isRegister
                ? 'Create an account to start tracking your readings or connect with patients as a doctor.'
                : `Sign in to your ${roleLabels[loginRole]?.toLowerCase() || 'user'} account to continue.`}
            </p>
          </div>

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {isRegister && (
              <label className="field-label">
                <span>Account type</span>

                <select
                  className="auth-select"
                  value={accountType}
                  onChange={(event) =>
                    setAccountType(event.target.value)
                  }
                >
                  <option value="patient">Patient account</option>
                  <option value="doctor">Doctor account</option>
                </select>
              </label>
            )}

            {isRegister && (
              <label className="field-label">
                <span>Full name</span>

                <div className="auth-input">
                  <UserRound size={18} />

                  <input
                    type="text"
                    placeholder="Enter your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) =>
                      update('name', event.target.value)
                    }
                  />
                </div>
              </label>
            )}

            {isRegister && accountType === 'doctor' && (
              <div className="doctor-signup-fields">
                <p className="doctor-verification-note">
                  Doctor profiles are reviewed before appearing in
                  the public directory. Your private contact details
                  are shown to connected patients only.
                </p>

                {[
                  [
                    'specialization',
                    'Specialization',
                    'e.g. Endocrinology',
                  ],
                  [
                    'qualifications',
                    'Qualifications',
                    'e.g. MBBS, MD',
                  ],
                  [
                    'experience_years',
                    'Years of experience',
                    'e.g. 8',
                  ],
                  [
                    'clinic_name',
                    'Hospital / clinic',
                    'Start typing a hospital or clinic',
                  ],
                  [
                    'city',
                    'City',
                    'Start typing your city',
                  ],
                  [
                    'phone',
                    'Contact number',
                    'Private until connected',
                  ],
                ].map(([key, label, placeholder]) => (
                  <label
                    className="field-label"
                    key={key}
                  >
                    <span>{label}</span>

                    <input
                      className="auth-plain-input"
                      type={
                        key === 'experience_years'
                          ? 'number'
                          : key === 'phone'
                            ? 'tel'
                            : 'text'
                      }
                      list={
                        DOCTOR_SUGGESTIONS[key]
                          ? `doctor-${key}-suggestions`
                          : undefined
                      }
                      autoComplete={
                        key === 'phone' ? 'tel' : 'off'
                      }
                      min={
                        key === 'experience_years'
                          ? 0
                          : undefined
                      }
                      max={
                        key === 'experience_years'
                          ? 70
                          : undefined
                      }
                      placeholder={placeholder}
                      value={doctorProfile[key]}
                      onChange={(event) =>
                        setDoctorProfile((previous) => ({
                          ...previous,
                          [key]: event.target.value,
                        }))
                      }
                    />

                    {DOCTOR_SUGGESTIONS[key] && (
                      <datalist
                        id={`doctor-${key}-suggestions`}
                      >
                        {DOCTOR_SUGGESTIONS[key].map((option) => (
                          <option
                            key={option}
                            value={option}
                          />
                        ))}
                      </datalist>
                    )}
                  </label>
                ))}

                <label className="field-label">
                  <span>Professional bio (optional)</span>

                  <textarea
                    className="auth-plain-input"
                    rows="3"
                    maxLength="1000"
                    value={doctorProfile.bio}
                    onChange={(event) =>
                      setDoctorProfile((previous) => ({
                        ...previous,
                        bio: event.target.value,
                      }))
                    }
                    placeholder="Example: I have 8 years of experience in diabetes care and preventive health."
                  />
                </label>
              </div>
            )}

            <label className="field-label">
              <span>Email address</span>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    update('email', event.target.value)
                  }
                />
              </div>
            </label>

            <label className="field-label">
              <span>Password</span>

              <div className="auth-input">
                <LockKeyhole size={18} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete={
                    isRegister
                      ? 'new-password'
                      : 'current-password'
                  }
                  value={form.password}
                  onChange={(event) =>
                    update('password', event.target.value)
                  }
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-button auth-submit"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}

              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <>
                Already have an account?
                <Link to="/patient/login"> Sign in</Link>
              </>
            ) : loginRole === 'admin' ? (
              <>
                Looking for another account?
                <Link to="/patient/login"> Patient login</Link>
                {' · '}
                <Link to="/doctor/login">Doctor login</Link>
              </>
            ) : (
              <>
                New to Sweety?
                <Link to="/register"> Create an account</Link>
              </>
            )}
          </div>

          {!isRegister && loginRole !== 'admin' && (
            <div className="auth-switch">
              {loginRole === 'patient' ? (
                <>
                  Are you a doctor?
                  <Link to="/doctor/login"> Doctor login</Link>
                </>
              ) : (
                <>
                  Are you a patient?
                  <Link to="/patient/login"> Patient login</Link>
                </>
              )}
            </div>
          )}

          <div className="auth-security-note">
            <LockKeyhole size={14} />
            Your account is protected with secure authentication.
          </div>
        </div>
      </section>
    </main>
  );
}
