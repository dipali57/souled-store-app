import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tags,
  Star,
  LogOut,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../auth/AuthContext';
import ConfirmDialog from './ConfirmDialog';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/categories', icon: Tags, label: 'Categories' },
    { path: '/admin/reviews', icon: Star, label: 'Reviews' },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed, please try again');
    } finally {
      setIsLoggingOut(false);
      setIsLogoutOpen(false);
      navigate('/login');
    }
  };

  return (
    <aside
      className={`bg-gray-900 text-white transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="p-4">
        <h1 className={`text-xl font-bold ${!isOpen && 'hidden'}`}>
          Admin Panel
        </h1>
      </div>
      <nav className="mt-8">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors ${
                isActive ? 'bg-gray-800 text-white' : ''
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className={`ml-3 ${!isOpen && 'hidden'}`}>{item.label}</span>
          </NavLink>
        ))}
        <button
          onClick={() => setIsLogoutOpen(true)}
          className="flex items-center w-full px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors mt-auto"
        >
          <LogOut className="w-5 h-5" />
          <span className={`ml-3 ${!isOpen && 'hidden'}`}>Logout</span>
        </button>
      </nav>
      <ConfirmDialog
        isOpen={isLogoutOpen}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmLabel="Yes, logout"
        cancelLabel="No"
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setIsLogoutOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;