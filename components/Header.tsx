import React from 'react';
import { Page } from '../App';

interface HeaderProps {
    isLoggedIn: boolean;
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
    onLogout?: () => void;
}

const NavLink: React.FC<{
    page: Page;
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
    children: React.ReactNode;
}> = ({ page, currentPage, setCurrentPage, children }) => {
    const isActive = currentPage === page;
    return (
        <button
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                    ? 'bg-primary-light text-primary'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            }`}
        >
            {children}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ isLoggedIn, currentPage, setCurrentPage, onLogout }) => {
    return (
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo and App Name */}
                    <button 
                        onClick={() => setCurrentPage(isLoggedIn ? 'dashboard' : 'login')}
                        className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-primary/50 rounded-lg p-1 -ml-1"
                        aria-label="Homepage"
                    >
                        <div className="flex-shrink-0">
                           <div className="bg-primary-light p-2 rounded-lg">
                                 <svg className="h-6 w-6 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                     <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM8 18H16V16H8V18ZM8 14H16V12H8V14Z" />
                                 </svg>
                            </div>
                        </div>
                         <div className="text-xl font-bold text-slate-800 hidden sm:block group-hover:text-primary transition-colors">InvoiceGen</div>
                    </button>

                    {/* Navigation */}
                    <nav className="hidden md:flex md:items-center md:gap-2">
                         {isLoggedIn && (
                             <>
                                <NavLink page="dashboard" currentPage={currentPage} setCurrentPage={setCurrentPage}>Dashboard</NavLink>
                                <NavLink page="clients" currentPage={currentPage} setCurrentPage={setCurrentPage}>Clients</NavLink>
                                <NavLink page="analytics" currentPage={currentPage} setCurrentPage={setCurrentPage}>Analytics</NavLink>
                                <NavLink page="about" currentPage={currentPage} setCurrentPage={setCurrentPage}>About</NavLink>
                             </>
                         )}
                    </nav>

                    {/* User Menu / Actions */}
                    <div className="flex items-center gap-4">
                        {isLoggedIn && onLogout && (
                             <button 
                                onClick={onLogout}
                                className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
                                title="Logout"
                            >
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;