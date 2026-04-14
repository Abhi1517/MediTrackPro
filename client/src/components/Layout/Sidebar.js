/**
 * Professional Sidebar Navigation Component
 * Role-based menu items with icons and animations
 */
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from './Logo';
import {
  FiHome,
  FiUsers,
  FiUserCheck,
  FiCalendar,
  FiBed,
  FiFileText,
  FiBeaker,
  FiSettings,
  FiChevronDown,
  FiMenu,
  FiX,
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const [expandedMenu, setExpandedMenu] = useState(null);

  // Role-based menu items
  const getMenuItems = () => {
    const baseItems = [
      { name: 'Dashboard', path: '/', icon: FiHome, roles: ['patient', 'doctor', 'admin', 'receptionist'] },
    ];

    const roleMenus = {
      patient: [
        { name: 'Appointments', path: '/appointments', icon: FiCalendar },
        { name: 'Medical Records', path: '/records', icon: FiFileText },
        { name: 'Lab Tests', path: '/labtests', icon: FiBeaker },
        { name: 'Invoices', path: '/invoices', icon: FiFileText },
        { name: 'Health Card', path: '/health-card', icon: FiUserCheck },
      ],
      doctor: [
        { name: 'Appointments', path: '/appointments', icon: FiCalendar },
        { name: 'Patients', path: '/patients', icon: FiUsers },
        { name: 'Medical Records', path: '/records', icon: FiFileText },
        { name: 'Lab Tests', path: '/labtests', icon: FiBeaker },
      ],
      receptionist: [
        { name: 'Appointments', path: '/appointments', icon: FiCalendar },
        { name: 'Patients', path: '/patients', icon: FiUsers },
        { name: 'Invoices', path: '/invoices', icon: FiFileText },
        { name: 'Beds', path: '/beds', icon: FiBed },
      ],
      admin: [
        { name: 'Patients', path: '/patients', icon: FiUsers },
        { name: 'Doctors', path: '/doctors', icon: FiUserCheck },
        { name: 'Appointments', path: '/appointments', icon: FiCalendar },
        { name: 'Beds Management', path: '/beds', icon: FiBed },
        { name: 'Invoices', path: '/invoices', icon: FiFileText },
        { name: 'Lab Tests', path: '/labtests', icon: FiBeaker },
        { name: 'Settings', path: '/settings', icon: FiSettings },
      ],
    };

    return [...baseItems, ...(roleMenus[user?.role] || [])];
  };

  const menuItems = getMenuItems();

  const SidebarContent =  () => (
    <div className="flex flex-col h-full bg-white">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <Logo size="md" variant="full" />
      </div>

      {/* User Info */}
      {user && (
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-100">
          <p className="text-xs text-gray-600 uppercase tracking-wide">Welcome</p>
          <p className="font-semibold text-gray-800 text-sm truncate">{user.name}</p>
          <span className="inline-block mt-2 px-2 py-1 text-xs font-medium text-white bg-blue-600 rounded-full capitalize">
            {user.role}
          </span>
        </div>
      )}

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => toggleSidebar(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-500">
          Meditrack v1.0 | Hospital Management
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black phone:block hidden bg-opacity-50 z-30"
          onClick={() => toggleSidebar(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 z-40 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } phone:absolute phone:w-full phone:max-w-64 md:relative md:translate-x-0`}
      >
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
