import React from 'react';

const ContentWrapper: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-primary/20">{title}</h2>
        <div className="prose prose-slate max-w-none">
            {children}
        </div>
    </div>
);

const TermsPage: React.FC = () => {
  return (
    <div className="max-w-screen-md mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Terms and Conditions</h1>
            <p className="mt-2 text-lg text-slate-500">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </header>
        
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-lg border border-slate-200/60">
            <ContentWrapper title="1. Acceptance of Terms">
                <p>
                    By accessing and using InvoiceGen ("the Service"), you accept and agree to be bound by the terms and provision of this agreement.
                    If you do not agree to abide by the above, please do not use this service.
                </p>
            </ContentWrapper>

            <ContentWrapper title="2. Description of Service">
                <p>
                    InvoiceGen is a web-based application designed to help freelancers and small businesses create, manage, and send invoices. The Service is provided "as is" and is subject to change or termination without notice at the sole discretion of the Service provider.
                </p>
            </ContentWrapper>
            
            <ContentWrapper title="3. User Data and Storage">
                <p>
                    All invoice and client data you enter into the Service is stored locally in your web browser's Local Storage. We do not transmit, store, or have access to your invoice data on our servers. You are solely responsible for the security and backup of your data.
                </p>
            </ContentWrapper>

            <ContentWrapper title="4. Monetization and Advertising">
                <p>
                    This Service is offered for free and is supported by advertising. By using the Service, you agree to the placement of advertisements from third-party networks. We are not responsible for the content of these advertisements or the practices of third-party advertisers.
                </p>
            </ContentWrapper>

            <ContentWrapper title="5. User Conduct">
                <p>
                    You agree to use the Service only for lawful purposes. You are prohibited from posting on or transmitting through the Service any unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, sexually explicit, profane, hateful, fraudulent, racially, ethnically, or otherwise objectionable material of any kind.
                </p>
            </ContentWrapper>

            <ContentWrapper title="6. Disclaimer of Warranties">
                <p>
                    The Service is provided on an "as is" and "as available" basis. We expressly disclaim all warranties of any kind, whether express or implied, including, but not limited to, the implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We make no warranty that the Service will meet your requirements or be uninterrupted, timely, secure, or error-free.
                </p>
            </ContentWrapper>

            <ContentWrapper title="7. Limitation of Liability">
                <p>
                    In no event shall we be liable for any direct, indirect, incidental, special, consequential, or exemplary damages, including but not limited to, damages for loss of profits, goodwill, use, data, or other intangible losses (even if we have been advised of the possibility of such damages), resulting from the use or the inability to use the Service.
                </p>
            </ContentWrapper>
            
            <ContentWrapper title="8. Changes to the Terms">
                 <p>
                    We reserve the right to modify these terms from time to time at our sole discretion. Therefore, you should review this page periodically. Your continued use of the Service after any such change constitutes your acceptance of the new Terms.
                </p>
            </ContentWrapper>
        </div>
    </div>
  );
};

export default TermsPage;
