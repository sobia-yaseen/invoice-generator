import React from 'react';

const ContentWrapper: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-primary/20">{title}</h2>
        <div className="prose prose-slate max-w-none">
            {children}
        </div>
    </div>
);

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-screen-md mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Privacy Policy</h1>
            <p className="mt-2 text-lg text-slate-500">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </header>

        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-lg border border-slate-200/60">
            <ContentWrapper title="Introduction">
                <p>
                    Welcome to InvoiceGen. We are committed to protecting your privacy. This Privacy Policy explains how we handle your information when you use our web application ("the Service"). Please read this policy carefully.
                </p>
            </ContentWrapper>

            <ContentWrapper title="Information We Collect">
                <p>
                    We have designed our Service with your privacy as a priority. We do not collect or store any personally identifiable information on our servers.
                </p>
                <ul>
                    <li><strong>Invoice and Client Data:</strong> All data you enter, including client information, invoice details, and branding settings, is stored exclusively in your browser's Local Storage. This data never leaves your computer and is not accessible by us or any third party.</li>
                    <li><strong>Usage Data:</strong> We do not use any analytics or tracking software to monitor your behavior within the application.</li>
                </ul>
            </ContentWrapper>
            
            <ContentWrapper title="How We Use Your Information">
                <p>
                    Since all data is stored locally on your device, we do not use your information for any purpose. The application simply reads from and writes to your browser's Local Storage to function. You are in complete control of your data.
                </p>
            </ContentWrapper>
            
            <ContentWrapper title="Third-Party Services">
                 <p>
                    To provide certain features and to support our Service, we utilize third-party services:
                </p>
                 <ul>
                    <li><strong>Google Gemini API:</strong> For features like AI-powered line item generation and email template creation, we send prompts you provide to the Google Gemini API. We do not include any of your saved invoice or client data in these prompts unless you explicitly type it into the AI prompt field. Please refer to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's Privacy Policy</a> for more information on their data handling practices.</li>
                    <li><strong>Third-Party Advertising:</strong> To keep the Service free, we display advertisements from third-party networks. These advertisers may use cookies and other tracking technologies to collect information about your browsing activities to provide you with targeted advertising. We do not share your invoice data with these advertisers.</li>
                </ul>
            </ContentWrapper>

            <ContentWrapper title="Data Security and Retention">
                <p>
                    Your data's security is in your hands. Since it is stored in your browser's Local Storage, it is as secure as your computer. Clearing your browser's cache or storage will permanently delete all your invoice and client data from the application. We have no way to recover this data.
                </p>
            </ContentWrapper>
            
            <ContentWrapper title="Your Rights">
                <p>
                    You have full rights to your data. You can add, edit, and delete your data at any time directly within the application.
                </p>
            </ContentWrapper>

            <ContentWrapper title="Changes to This Privacy Policy">
                <p>
                    We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically for any changes.
                </p>
            </ContentWrapper>
        </div>
    </div>
  );
};

export default PrivacyPolicyPage;
