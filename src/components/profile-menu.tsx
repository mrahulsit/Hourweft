"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, CircleUserRound, KeyRound, LogOut, MonitorCog, Moon, Sun } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar } from "@/components/avatar";
import { ProfileDialog } from "@/components/profile-dialog";
import { ChangePasswordDialog } from "@/components/change-password-dialog";
import { useTheme, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: MonitorCog },
];

export function ProfileMenu({ collapsed = false }: { collapsed?: boolean }) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSession, setProfileSession] = useState(0);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordSession, setPasswordSession] = useState(0);

  const openProfile = () => {
    setProfileSession((s) => s + 1);
    setProfileOpen(true);
  };

  const openPassword = () => {
    setPasswordSession((s) => s + 1);
    setPasswordOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            title={user?.name || user?.email}
            className={cn(
              "flex w-full items-center rounded-xl px-2 py-2 text-left outline-none transition-colors hover:bg-slate-100 focus-visible:bg-slate-100 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800",
              collapsed && "justify-center"
            )}
          >
            <Avatar src={user?.image} name={user?.name} email={user?.email} size="md" />
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 px-2">
                  <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {user?.name || user?.email}
                  </span>
                  <span className="block truncate text-xs text-slate-400 dark:text-slate-500">
                    {user?.email}
                  </span>
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-64">
          <DropdownMenuLabel className="flex items-center gap-2.5 px-2 py-2">
            <Avatar src={user?.image} name={user?.name} email={user?.email} size="sm" />
            <span className="min-w-0">
              <span className="block truncate">{user?.name || "Account"}</span>
              <span className="block truncate text-xs font-normal text-slate-400 dark:text-slate-500">
                {user?.email}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={openProfile}>
            <CircleUserRound className="h-4 w-4" />
            Profile details
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={openPassword}>
            <KeyRound className="h-4 w-4" />
            Change password
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          {THEME_OPTIONS.map((option) => (
            <DropdownMenuItem key={option.value} onSelect={() => setTheme(option.value)}>
              <option.icon className="h-4 w-4" />
              {option.label}
              {theme === option.value && (
                <Check className="ml-auto h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={logout}
            className="text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {profileSession > 0 && (
        <ProfileDialog key={profileSession} open={profileOpen} onOpenChange={setProfileOpen} />
      )}
      {passwordSession > 0 && (
        <ChangePasswordDialog
          key={passwordSession}
          open={passwordOpen}
          onOpenChange={setPasswordOpen}
        />
      )}
    </>
  );
}