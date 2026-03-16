import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HiHome,
  HiUserGroup,
  HiBuildingOffice2,
  HiRectangleGroup,
  HiClipboardDocumentCheck,
  HiMegaphone,
  HiSparkles,
  HiCog6Tooth,
  HiXMark,
  HiArrowRightOnRectangle,
  HiChartBar,
  HiCpuChip,
  HiShieldCheck,
} from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';

const navSections = [
  {
    header: 'MAIN',
    items: [
      { path: '/', label: 'Dashboard', icon: HiHome, end: true },
      { path: '/leads', label: 'Leads', icon: HiUserGroup },
      { path: '/customers', label: 'Customers', icon: HiBuildingOffice2 },
    ],
  },
  {
    header: 'MANAGEMENT',
    items: [
      { path: '/pipeline', label: 'Pipeline', icon: HiRectangleGroup },
      { path: '/tasks', label: 'Tasks', icon: HiClipboardDocumentCheck, badge: true },
      { path: '/campaigns', label: 'Campaigns', icon: HiMegaphone },
      { path: '/automations', label: 'Automations', icon: HiCpuChip },
    ],
  },
  {
    header: 'INTELLIGENCE',
    items: [
      { path: '/ai-insights', label: 'AI Insights', icon: HiSparkles },
      { path: '/reports', label: 'Reports', icon: HiChartBar },
      { path: '/audit-trail', label: 'Audit Trail', icon: HiShieldCheck },
      { path: '/settings', label: 'Settings', icon: HiCog6Tooth },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const getUserInitials = () => {
    if (user?.full_name) {
      const parts = user.full_name.trim().split(' ');
      if (parts.length >= 2) {
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
      }
      return parts[0].charAt(0).toUpperCase();
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  const getRoleBadge = () => {
    const role = user?.role || 'User';
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64
          bg-gradient-to-b from-slate-900 to-slate-800
          text-white flex flex-col
          transition-all duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          shadow-2xl lg:shadow-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xs shadow-lg shadow-blue-500/25">
              CRM
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight leading-tight">CRM Pro</span>
              <span className="text-[10px] font-medium text-blue-400/80 tracking-wider uppercase leading-tight">AI-Powered</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-all duration-200"
          >
            <HiXMark className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 scrollbar-thin scrollbar-thumb-slate-700">
          {navSections.map((section, sectionIdx) => (
            <div key={section.header} className={sectionIdx > 0 ? 'mt-6' : ''}>
              <h3 className="px-3 mb-2 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
                {section.header}
              </h3>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                          transition-all duration-200 ease-out
                          ${
                            isActive
                              ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/10 text-white border-l-[3px] border-blue-500 ml-0 pl-[9px]'
                              : 'text-slate-400 hover:text-white hover:bg-white/5 hover:translate-x-1 border-l-[3px] border-transparent ml-0 pl-[9px]'
                          }`
                        }
                      >
                        <Icon className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="min-w-[20px] h-5 flex items-center justify-center text-[11px] font-semibold bg-blue-500/20 text-blue-400 rounded-full px-1.5">
                            3
                          </span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User Section */}
        {user && (
          <div className="p-4 border-t border-white/10 bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-lg shadow-blue-500/20 ring-2 ring-white/10">
                {getUserInitials()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate leading-tight">
                  {user.full_name || 'User'}
                </p>
                <span className="inline-block mt-0.5 text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/20">
                  {getRoleBadge()}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                title="Logout"
              >
                <HiArrowRightOnRectangle className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
