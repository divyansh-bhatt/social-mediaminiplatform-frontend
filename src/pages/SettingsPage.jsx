import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  RiUserLine, RiLockLine, RiDeleteBinLine, RiSaveLine,
  RiArrowLeftLine, RiAlertLine, RiEyeLine, RiEyeOffLine
} from 'react-icons/ri'

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName:      user?.fullName      || '',
    bio:           user?.bio           || '',
    profilePicUrl: user?.profilePicUrl || '',
    username:      user?.username      || '',
  })

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirm:     '',
  })
  const [showPwd, setShowPwd] = useState(false)

  // Deactivation state
  const [deactivateConfirm, setDeactivateConfirm] = useState('')
  const [showDeactivate, setShowDeactivate]       = useState(false)

  const [profileLoading,  setProfileLoading]  = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [deactivateLoading, setDeactivateLoading] = useState(false)

  // ── Update profile ────────────────────────────────────────────────────────
  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    try {
      await authAPI.updateProfile(profileForm)
      await refreshUser()
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed')
    } finally { setProfileLoading(false) }
  }

  // ── Change password ───────────────────────────────────────────────────────
  const handlePasswordSave = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters'); return
    }
    if (passwordForm.newPassword !== passwordForm.confirm) {
      toast.error('Passwords do not match'); return
    }
    setPasswordLoading(true)
    try {
      await authAPI.changePassword({ newPassword: passwordForm.newPassword })
      setPasswordForm({ newPassword: '', confirm: '' })
      toast.success('Password changed! Please log in again.')
      logout()
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Password change failed')
    } finally { setPasswordLoading(false) }
  }

  // ── Deactivate account ────────────────────────────────────────────────────
  const handleDeactivate = async () => {
    if (deactivateConfirm !== user?.username) {
      toast.error(`Type your username "${user?.username}" to confirm`); return
    }
    setDeactivateLoading(true)
    try {
      await authAPI.deactivateAccount()
      toast.success('Account deactivated. Goodbye!')
      logout()
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Deactivation failed')
    } finally { setDeactivateLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="cs-btn-ghost p-2">
          <RiArrowLeftLine className="w-4 h-4" />
        </button>
        <h1 className="font-display font-bold text-text-primary text-xl">Account Settings</h1>
      </div>

      {/* ── PROFILE SETTINGS ─────────────────────────────────────────────── */}
      <section className="cs-card p-5">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-bg-border">
          <RiUserLine className="text-brand w-4 h-4" />
          <h2 className="font-display font-semibold text-text-primary">Profile</h2>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted mb-1.5">Username</label>
              <input type="text" value={profileForm.username}
                onChange={e => setProfileForm(f => ({ ...f, username: e.target.value }))}
                className="cs-input text-sm" placeholder="unique_username" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted mb-1.5">Full Name</label>
              <input type="text" value={profileForm.fullName}
                onChange={e => setProfileForm(f => ({ ...f, fullName: e.target.value }))}
                className="cs-input text-sm" placeholder="Your Name" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-text-muted mb-1.5">Bio</label>
            <textarea value={profileForm.bio}
              onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
              className="cs-input text-sm resize-none h-20"
              placeholder="Tell people about yourself..." />
          </div>

          <div>
            <label className="block text-xs font-mono text-text-muted mb-1.5">Profile Picture URL</label>
            <input type="url" value={profileForm.profilePicUrl}
              onChange={e => setProfileForm(f => ({ ...f, profilePicUrl: e.target.value }))}
              className="cs-input text-sm" placeholder="https://..." />
            {profileForm.profilePicUrl && (
              <img src={profileForm.profilePicUrl} alt="Preview"
                className="mt-2 w-12 h-12 rounded-full object-cover border border-bg-border" />
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={profileLoading}
              className="cs-btn-primary flex items-center gap-2">
              <RiSaveLine className="w-4 h-4" />
              {profileLoading ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* ── CHANGE PASSWORD ───────────────────────────────────────────────── */}
      <section className="cs-card p-5">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-bg-border">
          <RiLockLine className="text-brand w-4 h-4" />
          <h2 className="font-display font-semibold text-text-primary">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-text-muted mb-1.5">New Password</label>
            <div className="relative">
              <input type={showPwd ? 'text' : 'password'} value={passwordForm.newPassword}
                onChange={e => setPasswordForm(f => ({ ...f, newPassword: e.target.value }))}
                className="cs-input text-sm pr-10" placeholder="8+ characters" />
              <button type="button" onClick={() => setShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary">
                {showPwd ? <RiEyeOffLine className="w-4 h-4" /> : <RiEyeLine className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono text-text-muted mb-1.5">Confirm New Password</label>
            <input type={showPwd ? 'text' : 'password'} value={passwordForm.confirm}
              onChange={e => setPasswordForm(f => ({ ...f, confirm: e.target.value }))}
              className="cs-input text-sm" placeholder="Repeat password" />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={passwordLoading || !passwordForm.newPassword}
              className="cs-btn-primary flex items-center gap-2">
              <RiLockLine className="w-4 h-4" />
              {passwordLoading ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </form>
      </section>

      {/* ── DANGER ZONE ───────────────────────────────────────────────────── */}
      <section className="cs-card p-5 border-danger/30">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-danger/20">
          <RiAlertLine className="text-danger w-4 h-4" />
          <h2 className="font-display font-semibold text-danger">Danger Zone</h2>
        </div>

        {!showDeactivate ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-display font-semibold text-text-primary">Deactivate Account</p>
              <p className="text-xs font-mono text-text-muted mt-0.5">
                Your account will be deactivated. This action cannot be undone.
              </p>
            </div>
            <button onClick={() => setShowDeactivate(true)}
              className="flex items-center gap-2 px-4 py-2 border border-danger/50 text-danger
                         rounded-cs text-xs font-mono hover:bg-danger/10 transition-colors shrink-0 ml-4">
              <RiDeleteBinLine className="w-3.5 h-3.5" /> Deactivate
            </button>
          </div>
        ) : (
          <div className="space-y-3 animate-slide-up">
            <div className="bg-danger/10 border border-danger/30 rounded-cs-lg p-3">
              <p className="text-xs font-mono text-danger">
                ⚠ This will permanently deactivate your account. All your data will be preserved
                but your account will no longer be accessible.
              </p>
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted mb-1.5">
                Type <span className="text-danger font-semibold">{user?.username}</span> to confirm
              </label>
              <input type="text" value={deactivateConfirm}
                onChange={e => setDeactivateConfirm(e.target.value)}
                className="cs-input text-sm border-danger/30 focus:border-danger"
                placeholder={user?.username} />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => { setShowDeactivate(false); setDeactivateConfirm('') }}
                className="cs-btn-ghost text-xs py-1.5">
                Cancel
              </button>
              <button onClick={handleDeactivate}
                disabled={deactivateLoading || deactivateConfirm !== user?.username}
                className="flex items-center gap-2 px-4 py-1.5 bg-danger text-white rounded-cs
                           text-xs font-mono hover:bg-danger/80 transition-colors
                           disabled:opacity-50 disabled:cursor-not-allowed">
                <RiDeleteBinLine className="w-3.5 h-3.5" />
                {deactivateLoading ? 'Deactivating...' : 'Yes, Deactivate My Account'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}