import React from 'react';
import { Page } from '../App';

interface FooterProps {
    setCurrentPage: (page: Page) => void;
}

const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
    return (
        <footer className="bg-white border-t border-slate-200 mt-auto">
            <div className="max-w-screen-xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center text-sm text-slate-500">
                    <p>&copy; {new Date().getFullYear()} InvoiceGen. All Rights Reserved.</p>
                    <div className="flex items-center gap-6">
                        <button onClick={() => setCurrentPage('about')} className="hover:text-slate-800 transition-colors">About Us</button>
                        <button onClick={() => setCurrentPage('terms')} className="hover:text-slate-800 transition-colors">Terms of Service</button>
                        <button onClick={() => setCurrentPage('privacy')} className="hover:text-slate-800 transition-colors">Privacy Policy</button>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
