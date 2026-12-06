"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Camera,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { compressPassportImage } from "@/lib/image-utils";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export interface QuickActionCard {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}

interface PortalShellProps {
  userName: string;
  userSubtitle: string;
  roleLabel: string;
  avatarUrl?: string | null;
  navItems: SidebarNavItem[];
  activeNav: string;
  onSelectNav: (id: string) => void;
  breadcrumb?: string[];
  quickActions?: QuickActionCard[];
  notificationCount?: number;
  onOpenNotifications?: () => void;
  overviewContent?: React.ReactNode;
  children?: React.ReactNode;
}

export default function PortalShell({
  userName,
  userSubtitle,
  roleLabel,
  avatarUrl,
  navItems,
  activeNav,
  onSelectNav,
  breadcrumb = [],
  quickActions,
  notificationCount = 0,
  onOpenNotifications,
  overviewContent,
  children,
}: PortalShellProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Avatar state
  const [currentAvatar, setCurrentAvatar] = useState<string | null | undefined>(
    avatarUrl
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Change Password Modal state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    setCurrentAvatar(avatarUrl);
  }, [avatarUrl]);

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const compressed = await compressPassportImage(file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: compressed }),
      });
      const data = await res.json();
      if (res.ok && data.avatarUrl) {
        setCurrentAvatar(data.avatarUrl);
        router.refresh();
      } else {
        alert(data.error || "Could not update passport photo.");
      }
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : "Failed to process passport photo."
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  }

  function openPasswordModal() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordSuccess("");
    setShowPasswords(false);
    setMobileMenuOpen(false);
    setPasswordModalOpen(true);
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || "Could not update password.");
      } else {
        setPasswordSuccess("Password updated! Use your new password next time you sign in.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setPasswordError("Network error while changing password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/portal";
    } catch {
      window.location.href = "/portal";
    }
  }

  const sidebarBody = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#471E1B] via-[#5C2824] to-[#3B1714] text-[#FFFDF9] select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[#F5EBD6] border-2 border-[#D99B26] flex items-center justify-center text-[#471E1B] shrink-0">
            <GraduationCap className="w-5 h-5 text-[#5C2824]" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-extrabold tracking-tight text-[#FFFDF9]">
              Eli&apos;s Glory
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#E8B143]">
              Kiddies School
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#F5EBD6] hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Profile Card with Live Passport Photo Uploader */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3.5">
          <label
            title="Click to upload or change passport photo"
            className="relative shrink-0 cursor-pointer group"
          >
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={userName}
                className="h-12 w-12 rounded-full object-cover border-2 border-[#D99B26] bg-[#F5EBD6] transition group-hover:opacity-85"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-[#F5EBD6] text-[#471E1B] font-extrabold text-sm flex items-center justify-center border-2 border-[#D99B26] transition group-hover:opacity-85">
                {initials || "EG"}
              </div>
            )}

            <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-[#D99B26] text-[#471E1B] flex items-center justify-center ring-2 ring-[#471E1B] shadow-sm">
              {uploadingAvatar ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Camera className="w-3 h-3" />
              )}
            </span>

            <input
              type="file"
              accept="image/*"
              disabled={uploadingAvatar}
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>

          <div className="min-w-0">
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#E8B143]/20 text-[#E8B143] text-[10px] font-extrabold uppercase tracking-wider mb-1">
              {roleLabel}
            </span>
            <p className="text-sm font-extrabold text-[#FFFDF9] truncate">
              {userName}
            </p>
            <p className="text-[11px] text-[#F5EBD6]/75 truncate">
              {userSubtitle}
            </p>
          </div>
        </div>
        <p className="text-[10px] text-[#E8B143]/85 mt-2.5">
          {uploadingAvatar
            ? "Saving passport photo..."
            : "Tap passport photo above to update"}
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                isActive
                  ? "bg-[#F5EBD6] text-[#471E1B] shadow-sm"
                  : "text-[#F5EBD6]/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-[#5C2824]" : "text-[#E8B143]"
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive
                      ? "bg-[#5C2824] text-[#FFFDF9]"
                      : "bg-[#E8B143]/25 text-[#E8B143]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Security & Logout Actions */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          type="button"
          onClick={openPasswordModal}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#E8B143]/15 hover:bg-[#E8B143]/25 border border-[#E8B143]/30 text-xs font-extrabold text-[#E8B143] transition"
        >
          <KeyRound className="w-4 h-4" />
          Change Password
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-extrabold text-[#F5EBD6] transition"
        >
          <LogOut className="w-4 h-4 text-[#E8B143]" />
          {loggingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF8EE] text-[#2B1412] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-[#E8D7B7]">
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarBody}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur border-b border-[#E8D7B7] px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl bg-[#F5EBD6] text-[#471E1B]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 truncate">
              <button
                type="button"
                onClick={() => onSelectNav("dashboard")}
                className="text-[#5C2824] hover:underline font-extrabold"
              >
                Dashboard
              </button>
              {breadcrumb.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="text-[#2B1412] font-extrabold truncate">
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-block text-[11px] font-bold text-[#8E413B] bg-[#F5EBD6] px-3 py-1.5 rounded-full border border-[#E8D7B7]">
              2026/2027 Session
            </span>
            {onOpenNotifications && (
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Notifications"
                className="relative p-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-[#471E1B] hover:bg-[#F5EBD6] transition"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#5C2824] text-[#FFFDF9] text-[10px] font-extrabold flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {overviewContent}

          {quickActions && quickActions.length > 0 && (
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 mb-3">
                Quick Portal Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={action.onClick}
                      className="text-left p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8D7B7] hover:border-[#D99B26] hover:shadow-md transition group"
                    >
                      <div className="h-10 w-10 rounded-xl bg-[#F5EBD6] text-[#5C2824] flex items-center justify-center mb-3 group-hover:bg-[#5C2824] group-hover:text-[#E8B143] transition">
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-extrabold text-[#2B1412]">
                        {action.label}
                      </p>
                      {action.description && (
                        <p className="text-xs text-stone-500 mt-1">
                          {action.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* CHANGE PASSWORD MODAL (AVAILABLE TO STUDENT, TEACHER & ADMIN) */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs">
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E8D7B7] rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-[#471E1B] px-6 py-4 text-[#FFFDF9] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-4 h-4 text-[#E8B143]" />
                <h3 className="text-sm font-extrabold tracking-wide">
                  Change Portal Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded-lg text-[#F5EBD6] hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                Replace your default school password (<code className="px-1.5 py-0.5 rounded bg-[#F5EBD6] text-[#471E1B] font-bold">password123</code>) with a personal password of at least 6 characters.
              </p>

              {passwordError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Current Password *
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current or default password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  New Password (min. 6 characters) *
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Confirm New Password *
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8E413B] hover:text-[#471E1B]"
                >
                  {showPasswords ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide Passwords
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Show Passwords
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#E8D7B7]">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-bold text-[#471E1B] hover:bg-[#F5EBD6] transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-5 py-2.5 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] text-xs font-extrabold transition disabled:opacity-60"
                >
                  {savingPassword ? "Updating..." : "Save New Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}