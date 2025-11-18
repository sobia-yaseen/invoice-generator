import React from 'react';

const AboutUsPage: React.FC = () => {
  return (
    <div className="max-w-screen-md mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">About InvoiceGen</h1>
            <p className="mt-2 text-lg text-slate-500">Empowering freelancers and small businesses with smart, simple tools.</p>
        </header>
        
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-lg border border-slate-200/60 prose prose-slate max-w-none">
            <p className="lead">
                Welcome to InvoiceGen, the product of a simple idea: invoicing should be easy, fast, and free.
                Born from the mind of a world-class AI engineer, this application was built to solve a common pain point for independent professionals everywhere—the tedious, time-consuming task of creating and managing invoices.
            </p>
            
            <h2 className="text-2xl font-bold text-slate-800 mt-8">Our Mission</h2>
            <p>
                Our mission is to democratize professional invoicing. We believe that you shouldn't have to pay for expensive software or struggle with complicated spreadsheets to get paid for your hard work. InvoiceGen is designed to be a powerful, intuitive tool that helps you look professional, save time, and focus on what you do best: your craft.
            </p>
            
            <h2 className="text-2xl font-bold text-slate-800 mt-8">How We're Different</h2>
            <ul>
                <li><strong>AI-Powered Efficiency:</strong> We leverage the cutting-edge capabilities of the Google Gemini API to bring intelligent features to your workflow. From generating line items with natural language to crafting professional email reminders, we're building an invoicing assistant, not just a generator.</li>
                <li><strong>Privacy First:</strong> We understand the sensitivity of your financial data. That's why InvoiceGen is built to be serverless. All your invoice and client information is stored directly in your own browser, giving you complete control and privacy. We never see your data.</li>
                <li><strong>Free, For Everyone:</strong> By supporting the application with unobtrusive advertising, we can offer this powerful tool completely free of charge. No subscriptions, no hidden fees, no limits.</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mt-8">The Vision</h2>
            <p>
                This is just the beginning. We are continuously exploring new ways to integrate AI to make business management even smarter and more seamless for freelancers. We envision a future where your administrative tasks are automated, allowing you to dedicate your time to growth and creativity.
            </p>
            <p>
                Thank you for being a part of our journey. We're excited to build the future of freelance tools with you.
            </p>
        </div>
    </div>
  );
};

export default AboutUsPage;
