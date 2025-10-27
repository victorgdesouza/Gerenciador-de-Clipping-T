
import React from 'react';
import type { View } from '../types';

interface HeaderProps {
  setView: (view: View) => void;
  currentView: View;
}

const NavItem: React.FC<{
  label: string;
  viewName: View;
  currentView: View;
  setView: (view: View) => void;
  Icon: React.ElementType;
}> = ({ label, viewName, currentView, setView, Icon }) => {
  const isActive = currentView === viewName;
  return (
    <button
      onClick={() => setView(viewName)}
      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? 'bg-sky-700 text-white'
          : 'text-sky-100 hover:bg-sky-600 hover:text-white'
      }`}
    >
      <Icon className="h-5 w-5" />
      <span className="hidden md:inline">{label}</span>
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ setView, currentView }) => {
  const navItems: { label: string; viewName: View, Icon: React.ElementType }[] = [
    { label: 'Dashboard', viewName: 'dashboard', Icon: HomeIcon },
    { label: 'Clippings', viewName: 'clippings', Icon: NewspaperIcon },
    { label: 'Clientes', viewName: 'clients', Icon: UserGroupIcon },
    { label: 'Descobrir', viewName: 'discover', Icon: SparklesIcon },
    { label: 'Relatórios', viewName: 'reports', Icon: ChartBarIcon },
  ];

  return (
    <header className="bg-primary shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl md:text-2xl font-bold text-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 inline-block mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.27 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              ClipTrack
            </h1>
          </div>
          <nav className="flex space-x-2 sm:space-x-4">
            {navItems.map(item => (
              <NavItem key={item.viewName} {...item} setView={setView} currentView={currentView} />
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

// SVG Icons
const HomeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);
const NewspaperIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6M7 8h6" />
    </svg>
);
const UserGroupIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);
const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6.023 15.283A10.023 10.023 0 016 15c0-2.378.895-4.555 2.372-6.162M17.977 8.717A10.023 10.023 0 0118 9c0 2.378-.895 4.555-2.372 6.162M12 3v2m9 4h-2m-1.977 4.717A10.023 10.023 0 0112 15m0 0c-2.378 0-4.555-.895-6.162-2.372m12.324 0A10.023 10.023 0 0112 15m0 0V9m0 6v6m0-6H6m6 0h6" />
    </svg>
);
const ChartBarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

export default Header;
