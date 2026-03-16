import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiBars3,
  HiBell,
  HiMagnifyingGlass,
  HiArrowRightOnRectangle,
  HiUser,
  HiCog6Tooth,
  HiChevronRight,
  HiUserGroup,
  HiBuildingOffice2,
  HiBanknotes,
  HiClipboardDocumentCheck,
  HiXMark,
  HiCheckCircle,
} from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import { globalSearch } from '../../services/search';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from '../../services/notifications';

const routeTitles = {
  '/': 'Dashboard',
  '/leads': 'Leads',
  '/customers': 'Customers',
  '/pipeline': 'Pipeline',
  '/tasks': 'Tasks',
  '/campaigns': 'Campaigns',
  '/ai-insights': 'AI Insights',
  '/settings': 'Settings',
};

const getBreadcrumbs = (pathname) => {
  const crumbs = [{ label: 'Home', path: '/' }];

  if (pathname === '/') return crumbs;

  if (routeTitles[pathname]) {
    crumbs.push({ label: routeTitles[pathname], path: pathname });
    return crumbs;
  }

  if (pathname.startsWith('/leads/')) {
    crumbs.push({ label: 'Leads', path: '/leads' });
    crumbs.push({ label: 'Lead Details', path: pathname });
  } else if (pathname.startsWith('/customers/')) {
    crumbs.push({ label: 'Customers', path: '/customers' });
    crumbs.push({ label: 'Customer Details', path: pathname });
  } else if (pathname.startsWith('/deals/')) {
    crumbs.push({ label: 'Pipeline', path: '/pipeline' });
    crumbs.push({ label: 'Deal Details', path: pathname });
  } else {
    crumbs.push({ label: 'Page', path: pathname });
  }

  return crumbs;
};

const typeConfig = {
  leads: { icon: HiUserGroup, label: 'Leads', color: 'text-blue-600', bg: 'bg-blue-50', path: '/leads' },
  customers: { icon: HiBuildingOffice2, label: 'Customers', color: 'text-emerald-600', bg: 'bg-emerald-50', path: '/customers' },
  deals: { icon: HiBanknotes, label: 'Deals', color: 'text-amber-600', bg: 'bg-amber-50', path: '/deals' },
  tasks: { icon: HiClipboardDocumentCheck, label: 'Tasks', color: 'text-purple-600', bg: 'bg-purple-50', path: '/tasks' },
};

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
};

const TopBar = ({ onMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  const breadcrumbs = getBreadcrumbs(location.pathname);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Global search query
  const {
    data: searchResults,
    isLoading: searchLoading,
  } = useQuery({
    queryKey: ['globalSearch', debouncedQuery],
    queryFn: () => globalSearch(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30000,
  });

  // Unread notification count
  const { data: unreadData } = useQuery({
    queryKey: ['notificationCount'],
    queryFn: getUnreadCount,
    refetchInterval: 30000,
  });

  // Notifications list
  const {
    data: notificationsData,
    isLoading: notificationsLoading,
  } = useQuery({
    queryKey: ['notifications', { limit: 10 }],
    queryFn: () => getNotifications({ limit: 10 }),
    enabled: notificationsOpen,
  });

  // Mark as read mutation
  const markReadMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationCount'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read mutation
  const markAllReadMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationCount'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const unreadCount = unreadData?.count || 0;
  const notifications = notificationsData?.data || notificationsData || [];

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

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close search on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchChange = useCallback((e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setSearchOpen(val.length >= 2);
  }, []);

  const handleResultClick = (type, item) => {
    const config = typeConfig[type];
    if (config) {
      navigate(`${config.path}/${item.id}`);
    }
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleNotificationClick = (notification) => {
    if (!notification.is_read) {
      markReadMutation.mutate(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
    setNotificationsOpen(false);
  };

  // Group search results by type
  const groupedResults = searchResults
    ? Object.entries(searchResults).filter(
        ([key, value]) => Array.isArray(value) && value.length > 0 && typeConfig[key]
      )
    : [];

  const hasResults = groupedResults.length > 0;

  const getSubtitle = (type, item) => {
    switch (type) {
      case 'leads':
        return item.email || item.company || '';
      case 'customers':
        return item.email || item.industry || '';
      case 'deals':
        return item.value ? `$${Number(item.value).toLocaleString()}` : item.stage || '';
      case 'tasks':
        return item.due_date || item.status || '';
      default:
        return '';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200/80 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      {/* Left: Hamburger + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
        >
          <HiBars3 className="w-5 h-5" />
        </button>

        <nav className="hidden sm:flex items-center gap-1 text-sm min-w-0">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.path}>
              {index > 0 && (
                <HiChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              )}
              {index === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-gray-900 truncate">
                  {crumb.label}
                </span>
              ) : (
                <button
                  onClick={() => navigate(crumb.path)}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-150 truncate"
                >
                  {crumb.label}
                </button>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Mobile: just show page title */}
        <h1 className="sm:hidden text-lg font-semibold text-gray-900 truncate">
          {breadcrumbs[breadcrumbs.length - 1]?.label}
        </h1>
      </div>

      {/* Center: Search */}
      <div className="hidden md:flex flex-1 justify-center max-w-md mx-4" ref={searchRef}>
        <div className="relative w-full">
          <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search anything..."
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => {
              if (searchQuery.length >= 2) setSearchOpen(true);
            }}
            className={`
              w-full pl-10 pr-10 py-2 rounded-full text-sm
              bg-gray-100 border border-transparent
              text-gray-700 placeholder-gray-400
              outline-none transition-all duration-300
              ${searchOpen
                ? 'bg-white border-gray-300 shadow-lg shadow-gray-200/50 ring-2 ring-blue-500/20'
                : 'hover:bg-gray-200/70'
              }
            `}
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <HiXMark className="w-4 h-4" />
            </button>
          )}

          {/* Search Results Dropdown */}
          {searchOpen && debouncedQuery.length >= 2 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-gray-200/60 border border-gray-200/80 overflow-hidden z-50 max-h-[420px] overflow-y-auto">
              {searchLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="ml-3 text-sm text-gray-500">Searching...</span>
                </div>
              ) : hasResults ? (
                <div className="py-2">
                  {groupedResults.map(([type, items]) => {
                    const config = typeConfig[type];
                    const Icon = config.icon;
                    return (
                      <div key={type}>
                        <div className="px-4 py-2 flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${config.color}`} />
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            {config.label}
                          </span>
                          <span className="text-xs text-gray-400">({items.length})</span>
                        </div>
                        {items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => handleResultClick(type, item)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors duration-150"
                          >
                            <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                              <Icon className={`w-4 h-4 ${config.color}`} />
                            </div>
                            <div className="flex flex-col items-start min-w-0">
                              <span className="text-sm font-medium text-gray-900 truncate w-full text-left">
                                {item.name || item.title || item.company_name || `${item.first_name || ''} ${item.last_name || ''}`.trim()}
                              </span>
                              {getSubtitle(type, item) && (
                                <span className="text-xs text-gray-500 truncate w-full text-left">
                                  {getSubtitle(type, item)}
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10">
                  <HiMagnifyingGlass className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-sm text-gray-500">No results found</p>
                  <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-2">
        {/* Notification Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2.5 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
          >
            <HiBell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-gray-200/60 border border-gray-200/80 overflow-hidden z-50">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllReadMutation.mutate()}
                    disabled={markAllReadMutation.isPending}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50"
                  >
                    <span className="flex items-center gap-1">
                      <HiCheckCircle className="w-3.5 h-3.5" />
                      Mark all as read
                    </span>
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="max-h-[360px] overflow-y-auto">
                {notificationsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-2 text-sm text-gray-500">Loading...</span>
                  </div>
                ) : notifications.length > 0 ? (
                  <div className="py-1">
                    {notifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors duration-150 text-left ${
                          !notification.is_read ? 'bg-blue-50/30' : ''
                        }`}
                      >
                        {/* Unread indicator */}
                        <div className="flex-shrink-0 mt-1.5">
                          {!notification.is_read ? (
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-transparent"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm truncate ${!notification.is_read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                            {notification.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-1">
                            {formatTimeAgo(notification.created_at)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10">
                    <HiBell className="w-8 h-8 text-gray-300 mb-2" />
                    <p className="text-sm text-gray-500">No notifications</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50/50">
                <button
                  onClick={() => {
                    setNotificationsOpen(false);
                    navigate('/notifications');
                  }}
                  className="w-full text-center text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  View All
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-8 bg-gray-200 mx-1"></div>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`
              flex items-center gap-2.5 p-1.5 rounded-xl transition-all duration-200
              ${dropdownOpen ? 'bg-gray-100' : 'hover:bg-gray-100'}
            `}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
              {getUserInitials()}
            </div>
            <div className="hidden sm:flex flex-col items-start">
              <span className="text-sm font-medium text-gray-700 leading-tight">
                {user?.full_name || 'User'}
              </span>
              <span className="text-[11px] text-gray-400 leading-tight">
                {user?.role || 'Member'}
              </span>
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-200/80 py-1 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {/* User Info Header */}
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <p className="text-sm font-semibold text-gray-900">
                  {user?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
              </div>

              {/* Menu Items */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                >
                  <HiUser className="w-4 h-4 text-gray-400" />
                  Profile
                </button>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                >
                  <HiCog6Tooth className="w-4 h-4 text-gray-400" />
                  Settings
                </button>
              </div>

              {/* Logout */}
              <div className="border-t border-gray-100 py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
                >
                  <HiArrowRightOnRectangle className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
