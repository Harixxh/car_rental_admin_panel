import { useState, useRef, useEffect, Fragment } from 'react';
import { Menu, Bell, Search, Slash, ChevronDown, User, Settings, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

const TopNavbar = ({ onMenuClick, onToggleCollapse, isCollapsed, pageTitle, breadcrumbItems }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/auth/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Mobile menu drawer toggle button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden text-slate-600 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 flex-shrink-0"
          title="Toggle Mobile Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop collapse/expand toggle button */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex text-slate-600 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 flex-shrink-0"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>

        <div className="min-w-0 block">
          {breadcrumbItems && breadcrumbItems.length > 0 ? (
            <nav>
              <ol className="flex items-center gap-1.5 text-sm flex-wrap">
                {breadcrumbItems.map((item, index) => {
                  const isLast = index === breadcrumbItems.length - 1;
                  return (
                    <Fragment key={index}>
                      {index > 0 && <Slash className="h-4 w-4 text-slate-400 flex-shrink-0" />}
                      <li className={isLast ? 'text-slate-900 font-medium truncate' : 'text-slate-500 truncate'}>
                        {item.href ? (
                          <a href={item.href} className="hover:text-slate-900">{item.label}</a>
                        ) : (
                          item.label
                        )}
                      </li>
                    </Fragment>
                  );
                })}
              </ol>
            </nav>
          ) : pageTitle ? (
            <div>
              <h1 className="text-base font-semibold font-display text-slate-900 truncate">{pageTitle}</h1>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        <div className="hidden sm:flex relative w-56 lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-400"
          />
        </div>

        <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">
              A
            </div>
            <span className="text-sm font-medium text-slate-700 hidden md:block">Admin</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl ring-1 ring-slate-200 shadow-lg py-1 z-50">
              <div className="p-3 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">Admin User</p>
                <p className="text-xs text-slate-500">admin@carrental.com</p>
              </div>
              <div className="py-1">
                <button 
                  onClick={() => { setDropdownOpen(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4 text-slate-500" />
                  Profile
                </button>
                <button 
                  onClick={() => { setDropdownOpen(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4 text-slate-500" />
                  Settings
                </button>
              </div>
              <div className="border-t border-slate-100 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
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

export default TopNavbar;
