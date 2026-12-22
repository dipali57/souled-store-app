import React, { useEffect, useRef, useState } from 'react';
import { Menu, Bell, User as UserIcon, Mail, Phone, Shield, Calendar } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { useGetCurrentUserQuery } from '../../pages/user/redux/user.api';
import { formatDate } from '../utils/format';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const { user: authUser } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  // Full profile (mobile, joined date…) is only fetched once the panel is opened.
  const { data: profile, isFetching } = useGetCurrentUserQuery(undefined, {
    skip: !isProfileOpen,
  });

  useEffect(() => {
    if (!isProfileOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsProfileOpen(false);
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isProfileOpen]);

  const user = profile ?? authUser;
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Admin';

  return (
    <header className="bg-white shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <button
          onClick={toggleSidebar}
          className="text-gray-500 hover:text-gray-700 focus:outline-none"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-4">
          <button className="text-gray-500 hover:text-gray-700">
            <Bell className="w-5 h-5" />
          </button>
          <div className="relative" ref={panelRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((open) => !open)}
              className="flex items-center space-x-2 rounded-full pr-2 hover:bg-gray-100"
              aria-haspopup="true"
              aria-expanded={isProfileOpen}
            >
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">{fullName}</span>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border z-40">
                <div className="px-4 py-4 border-b flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-gray-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{fullName}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 capitalize">
                      {user?.role ?? 'admin'}
                    </span>
                  </div>
                </div>
                <dl className="px-4 py-3 space-y-3 text-sm">
                  <ProfileRow icon={Mail} label="Email" value={user?.email} />
                  <ProfileRow
                    icon={Phone}
                    label="Mobile"
                    value={isFetching ? 'Loading...' : profile?.mobile}
                  />
                  <ProfileRow icon={Shield} label="User ID" value={user?.id?.toString()} />
                  <ProfileRow
                    icon={Calendar}
                    label="Joined"
                    value={isFetching ? 'Loading...' : formatDate(profile?.createdAt)}
                  />
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const ProfileRow: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string | null;
}> = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <Icon className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" />
    <div className="min-w-0">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-gray-800 break-all">{value || 'N/A'}</dd>
    </div>
  </div>
);

export default Header;
