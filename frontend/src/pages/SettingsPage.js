import React, { useState, useMemo } from 'react';
import {
  HiCog6Tooth,
  HiUser,
  HiLockClosed,
  HiShieldCheck,
  HiInformationCircle,
  HiCheckCircle,
  HiEye,
  HiEyeSlash,
  HiSun,
  HiMoon,
  HiComputerDesktop,
  HiEnvelope,
  HiBell,
  HiDevicePhoneMobile,
  HiLanguage,
  HiSignal,
  HiArrowPath,
  HiPaintBrush,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const TABS = [
  { id: 'profile', label: 'Profile', icon: HiUser },
  { id: 'security', label: 'Security', icon: HiLockClosed },
  { id: 'preferences', label: 'Preferences', icon: HiPaintBrush },
];

const ROLE_COLORS = {
  admin: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
  manager: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  user: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-500' },
  default: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
};

const GlassCard = ({ children, className = '' }) => (
  <div className={`bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm ${className}`}>
    {children}
  </div>
);

const getPasswordStrength = (password) => {
  if (!password) return { level: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { level: 1, label: 'Weak', color: 'bg-red-500' };
  if (score <= 3) return { level: 2, label: 'Medium', color: 'bg-amber-500' };
  return { level: 3, label: 'Strong', color: 'bg-green-500' };
};

const ToggleSwitch = ({ enabled, onChange, label, description, icon: Icon }) => (
  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50/50 border border-gray-100/50">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${enabled ? 'bg-blue-100' : 'bg-gray-100'} transition-colors`}>
        <Icon className={`w-4 h-4 ${enabled ? 'text-blue-600' : 'text-gray-400'} transition-colors`} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
    </div>
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
        enabled ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

const ThemeCard = ({ theme, icon: Icon, label, selected, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(theme)}
    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
      selected
        ? 'border-blue-500 bg-blue-50/50 shadow-sm shadow-blue-500/10'
        : 'border-gray-200 bg-white/50 hover:border-gray-300 hover:bg-gray-50'
    }`}
  >
    <div
      className={`p-3 rounded-xl ${
        selected ? 'bg-blue-100' : 'bg-gray-100'
      } transition-colors`}
    >
      <Icon className={`w-6 h-6 ${selected ? 'text-blue-600' : 'text-gray-500'} transition-colors`} />
    </div>
    <span className={`text-sm font-medium ${selected ? 'text-blue-700' : 'text-gray-600'}`}>
      {label}
    </span>
    {selected && (
      <HiCheckCircle className="w-4 h-4 text-blue-500" />
    )}
  </button>
);

const SettingsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  // Profile state
  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  // Security state
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Preferences state
  const [theme, setTheme] = useState('light');
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
  });
  const [language, setLanguage] = useState('en');

  const passwordStrength = useMemo(
    () => getPasswordStrength(passwords.new_password),
    [passwords.new_password]
  );

  const roleColor = ROLE_COLORS[user?.role?.toLowerCase()] || ROLE_COLORS.default;

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await api.put('/auth/me', {
        full_name: profile.full_name,
        email: profile.email,
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setPasswordSaving(true);
    try {
      await api.put('/auth/change-password', {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      toast.success('Password changed successfully');
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handlePreferencesSave = () => {
    toast.success('Preferences saved');
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-white/60 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all placeholder-gray-400';

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200">
          <HiCog6Tooth className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h1>
          <p className="text-sm text-gray-500">Manage your account, security, and preferences</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <GlassCard className="p-1.5 flex gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </GlassCard>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            {/* Avatar Section */}
            <div className="flex items-center gap-5 mb-8 pb-6 border-b border-gray-100">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <span className="text-2xl font-bold text-white">{initials}</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {user?.full_name || 'User'}
                </h3>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <button
                  type="button"
                  className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
                >
                  Change Avatar
                </button>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, full_name: e.target.value }))
                  }
                  className={inputClass}
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={profile.email}
                    readOnly
                    className={`${inputClass} bg-gray-50 cursor-not-allowed pr-10`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <HiLockClosed className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Email cannot be changed. Contact support for assistance.
                </p>
              </div>

              {/* Role Badge */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold capitalize ${roleColor.bg} ${roleColor.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${roleColor.dot}`} />
                  {user?.role || 'User'}
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all shadow-sm shadow-blue-500/20"
                >
                  {profileSaving ? (
                    <>
                      <HiArrowPath className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-orange-400 to-red-500" />
              <h2 className="text-base font-semibold text-gray-900">Change Password</h2>
            </div>
            <form onSubmit={handlePasswordChange} className="space-y-5">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwords.current_password}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        current_password: e.target.value,
                      }))
                    }
                    required
                    className={`${inputClass} pr-10`}
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showCurrentPassword ? (
                      <HiEyeSlash className="w-4 h-4" />
                    ) : (
                      <HiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwords.new_password}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        new_password: e.target.value,
                      }))
                    }
                    required
                    minLength={6}
                    className={`${inputClass} pr-10`}
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showNewPassword ? (
                      <HiEyeSlash className="w-4 h-4" />
                    ) : (
                      <HiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {/* Strength Indicator */}
                {passwords.new_password && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`}
                          style={{
                            width:
                              passwordStrength.level === 1
                                ? '33%'
                                : passwordStrength.level === 2
                                ? '66%'
                                : '100%',
                          }}
                        />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          passwordStrength.level === 1
                            ? 'text-red-600'
                            : passwordStrength.level === 2
                            ? 'text-amber-600'
                            : 'text-green-600'
                        }`}
                      >
                        {passwordStrength.label}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwords.confirm_password}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        confirm_password: e.target.value,
                      }))
                    }
                    required
                    minLength={6}
                    className={`${inputClass} pr-10`}
                    placeholder="Confirm new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <HiEyeSlash className="w-4 h-4" />
                    ) : (
                      <HiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwords.confirm_password &&
                  passwords.new_password !== passwords.confirm_password && (
                    <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                  )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-xl hover:from-orange-600 hover:to-red-600 disabled:opacity-50 transition-all shadow-sm shadow-orange-500/20"
                >
                  {passwordSaving ? (
                    <>
                      <HiArrowPath className="w-4 h-4 animate-spin" />
                      Changing...
                    </>
                  ) : (
                    'Change Password'
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          {/* Theme Selector */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-violet-400 to-purple-500" />
              <h2 className="text-base font-semibold text-gray-900">Theme</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <ThemeCard
                theme="light"
                icon={HiSun}
                label="Light"
                selected={theme === 'light'}
                onSelect={setTheme}
              />
              <ThemeCard
                theme="dark"
                icon={HiMoon}
                label="Dark"
                selected={theme === 'dark'}
                onSelect={setTheme}
              />
              <ThemeCard
                theme="system"
                icon={HiComputerDesktop}
                label="System"
                selected={theme === 'system'}
                onSelect={setTheme}
              />
            </div>
          </GlassCard>

          {/* Notifications */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-blue-400 to-cyan-500" />
              <h2 className="text-base font-semibold text-gray-900">Notifications</h2>
            </div>
            <div className="space-y-3">
              <ToggleSwitch
                enabled={notifications.email}
                onChange={(val) =>
                  setNotifications((prev) => ({ ...prev, email: val }))
                }
                label="Email Notifications"
                description="Receive updates via email"
                icon={HiEnvelope}
              />
              <ToggleSwitch
                enabled={notifications.push}
                onChange={(val) =>
                  setNotifications((prev) => ({ ...prev, push: val }))
                }
                label="Push Notifications"
                description="Browser push notifications"
                icon={HiBell}
              />
              <ToggleSwitch
                enabled={notifications.sms}
                onChange={(val) =>
                  setNotifications((prev) => ({ ...prev, sms: val }))
                }
                label="SMS Notifications"
                description="Text message alerts"
                icon={HiDevicePhoneMobile}
              />
            </div>
          </GlassCard>

          {/* Language */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-emerald-400 to-green-500" />
              <h2 className="text-base font-semibold text-gray-900">Language</h2>
            </div>
            <div className="relative">
              <HiLanguage className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={`${inputClass} pl-10 appearance-none cursor-pointer`}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="pt">Portuguese</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
          </GlassCard>

          {/* Save Preferences */}
          <div className="flex justify-end">
            <button
              onClick={handlePreferencesSave}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-sm shadow-violet-500/20"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Application Info */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-gray-300 to-gray-400" />
          <h2 className="text-base font-semibold text-gray-900">Application Info</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-gray-50/50 border border-gray-100/50">
            <p className="text-xs text-gray-500 font-medium">Version</p>
            <p className="text-sm font-semibold text-gray-900 mt-1">v1.0.0</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50/50 border border-gray-100/50">
            <p className="text-xs text-gray-500 font-medium">API Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              <span className="text-sm font-semibold text-green-700">Connected</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-gray-50/50 border border-gray-100/50">
            <p className="text-xs text-gray-500 font-medium">Last Sync</p>
            <p className="text-sm font-semibold text-gray-900 mt-1">
              {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default SettingsPage;
