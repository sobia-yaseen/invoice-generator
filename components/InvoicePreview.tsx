import React from 'react';
import { type InvoiceData, type Branding, InvoiceTemplate } from '../types';

interface InvoicePreviewProps {
  invoiceData: InvoiceData;
  branding: Branding;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoiceData, branding }) => {
  const { client, items, taxRate, invoiceNumber, issueDate, dueDate, notes, invoiceType, currency } = invoiceData;
  const { template = 'modern' } = branding;

  const subtotal = items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(amount);
  };

  const isHourly = invoiceType === 'hourly';
  const qtyHeader = isHourly ? 'Hours' : 'Qty';
  const priceHeader = isHourly ? 'Rate' : 'Unit Price';

  const getTextColorOnBg = (hexColor: string) => {
    if (!hexColor) return '#000000';
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#1f2937' : '#FFFFFF';
  };
  
  const SocialLink: React.FC<{href?: string, children: React.ReactNode, text?: string, className?: string}> = ({href, children, text, className=""}) => {
    if (!href) return null;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`group flex items-center gap-1.5 transition-colors ${className}`} style={{'--brand-color': branding.color} as React.CSSProperties}>
          {children}
          {text && <span className="group-hover:text-[var(--brand-color)] text-sm">{text}</span>}
      </a>
    )
  }
  
  // --- Reusable Components for Templates ---
  const CompanyInfo: React.FC<{ textColor?: string }> = ({ textColor = 'text-slate-500' }) => (
    <div className={`space-y-1 ${textColor}`}>
      <p className="text-sm whitespace-pre-line leading-relaxed">{branding.companyAddress}</p>
      <p className="text-sm mt-1">{branding.companyEmail}</p>
      <p className="text-sm mt-1">{branding.companyPhone}</p>
    </div>
  );

  const SocialLinksFooter: React.FC<{textColor?: string, iconColor?: string}> = ({ textColor = 'text-slate-500', iconColor = 'currentColor'}) => (
     <div className="mt-4 flex justify-center items-center gap-x-6 gap-y-2 flex-wrap">
        <SocialLink href={branding.website} text={branding.website?.replace(/^(https?:\/\/)?(www\.)?/, '')} className={textColor}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:fill-[var(--brand-color)] transition-colors" fill={iconColor} viewBox="0 0 16 16">
            <path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm7.5-6.923c-.67.204-1.335.82-1.887 1.855A7.97 7.97 0 0 0 5.145 8a7.97 7.97 0 0 0 .468 2.068c.552 1.035 1.218 1.65 1.887 1.855A7.97 7.97 0 0 0 8 14.5a7.97 7.97 0 0 0 .855-.173 7.97 7.97 0 0 0 1.887-1.855 7.97 7.97 0 0 0 .468-2.068 7.97 7.97 0 0 0-.468-2.068A7.97 7.97 0 0 0 8.855 1.25 7.97 7.97 0 0 0 8 1.077a7.97 7.97 0 0 0-.5.001zm2.04 7.461c.026.29.037.603.037.942 0 .61-.02 1.212-.06 1.785a.707.707 0 0 1-.706.685c-.653.05-1.353.05-2.01.05s-1.357 0-2.01-.05a.707.707 0 0 1-.706-.685c-.04-.573-.06-1.175-.06-1.785 0-.339.01-.652.038-.942H3.948a.707.707 0 0 1-.706-.685C3.193 7.23 3.17 6.64 3.17 6.062c0-.58.023-1.168.072-1.727a.707.707 0 0 1 .706-.685h1.572c.026-.29.037-.603.037-.942 0-.61.02-1.212.06-1.785a.707.707 0 0 1 .706-.685c.653-.05 1.353-.05 2.01-.05s1.357 0 2.01.05a.707.707 0 0 1 .706.685c.04.573.06 1.175.06 1.785 0 .339-.01.652-.038.942h1.572a.707.707 0 0 1 .706.685c.048.56.072 1.147.072 1.727 0 .578-.023 1.168-.072 1.727a.707.707 0 0 1-.706.685H9.54z"/>
            </svg>
        </SocialLink>
        <SocialLink href={branding.linkedin} className={textColor}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:fill-[var(--brand-color)] transition-colors" fill={iconColor} viewBox="0 0 16 16">
            <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/>
            </svg>
        </SocialLink>
        <SocialLink href={branding.twitter} className={textColor}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:fill-[var(--brand-color)] transition-colors" fill={iconColor} viewBox="0 0 16 16">
                <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.602.75Zm-.86 13.028h1.36L4.323 2.145H2.865l8.875 11.633Z"/>
            </svg>
        </SocialLink>
     </div>
  );

  // --- Creative Template ---
  if (template === 'creative') {
    const sidebarTextColor = getTextColorOnBg(branding.color);
    const sidebarTextColorClass = sidebarTextColor === '#FFFFFF' ? 'text-white' : 'text-gray-800';
    const sidebarMutedColorClass = sidebarTextColor === '#FFFFFF' ? 'text-white/70' : 'text-gray-600';
    
    return (
      <>
        <style>{`.pdf-render-width { width: 800px !important; }`}</style>
        <div id="invoice-preview" className="flex flex-col md:flex-row bg-white text-slate-800 font-sans">
          <aside className="w-full md:w-[280px] flex-shrink-0 p-10 flex flex-col" style={{backgroundColor: branding.color}}>
            <div className="flex-grow">
               {branding.logo ? (
                <img src={branding.logo} alt="Company Logo" className="h-12 w-auto max-w-full object-contain mb-10" style={{filter: sidebarTextColor === '#FFFFFF' ? 'brightness(0) invert(1)' : 'none'}} />
                ) : (
                <h1 className={`text-2xl font-bold mb-2 ${sidebarTextColorClass}`}>{branding.companyName || 'Your Company'}</h1>
                )}
                <div className={`mt-8 space-y-1.5 text-sm`}>
                    <CompanyInfo textColor={sidebarMutedColorClass} />
                </div>
            </div>
            <div className={`text-center mt-10 md:mt-0 ${sidebarMutedColorClass}`}>
                <p className={`font-semibold text-lg ${sidebarTextColorClass}`}>Thank you!</p>
                <SocialLinksFooter textColor={sidebarMutedColorClass} iconColor={sidebarTextColor}/>
            </div>
          </aside>
          
          <main className="flex-grow p-10 md:p-14">
            <header className="flex justify-between items-start pb-10 border-b border-slate-200">
              <div>
                <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">INVOICE</h2>
                <p className="mt-2 text-slate-500 font-semibold">Invoice #{invoiceNumber}</p>
              </div>
              <div className="text-right text-sm text-slate-600 space-y-1">
                  <p><span className="font-semibold text-slate-500">Issue Date:</span> {formatDate(issueDate)}</p>
                  <p><span className="font-semibold text-slate-500">Due Date:</span> {formatDate(dueDate)}</p>
              </div>
            </header>
            
            <section className="mt-12">
               <h3 className="font-semibold text-slate-500 uppercase text-xs tracking-wider mb-3">Bill To</h3>
                <p className="font-bold text-lg text-slate-900">{client.name}</p>
                <p className="text-slate-600 text-sm whitespace-pre-line leading-relaxed mt-1.5">{client.address}</p>
                <p className="text-slate-600 text-sm mt-1.5">{client.email}</p>
            </section>
            
            <section className="mt-12">
                <table className="min-w-full">
                    <thead>
                      <tr>
                        <th className="py-4 text-left text-sm font-semibold uppercase tracking-wider" style={{color: branding.color}}>Description</th>
                        <th className="py-4 px-4 text-right text-sm font-semibold uppercase tracking-wider" style={{color: branding.color}}>{qtyHeader}</th>
                        <th className="py-4 px-4 text-right text-sm font-semibold uppercase tracking-wider" style={{color: branding.color}}>{priceHeader}</th>
                        <th className="py-4 pl-4 text-right text-sm font-semibold uppercase tracking-wider" style={{color: branding.color}}>Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="w-full max-w-0 py-5 font-medium text-slate-800 text-sm pr-4">{item.description}</td>
                          <td className="px-4 py-5 text-right text-slate-600 text-sm">{item.quantity}</td>
                          <td className="px-4 py-5 text-right text-slate-600 text-sm">{formatCurrency(item.price, currency)}</td>
                          <td className="py-5 pl-4 text-right font-semibold text-slate-800 text-sm">{formatCurrency(item.quantity * item.price, currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                </table>
            </section>

            <section className="flex justify-end mt-10">
                <div className="w-full max-w-sm">
                    <div className="space-y-4 py-4 border-b-2 border-slate-200">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Subtotal</span>
                            <span className="font-medium text-slate-800">{formatCurrency(subtotal, currency)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Tax ({taxRate}%)</span>
                            <span className="font-medium text-slate-800">{formatCurrency(taxAmount, currency)}</span>
                        </div>
                    </div>
                    <div className="flex justify-between items-center font-bold text-xl py-4" style={{color: branding.color}}>
                        <span>Total Due</span>
                        <span>{formatCurrency(total, currency)}</span>
                    </div>
                </div>
            </section>
            
            {notes && (
                <footer className="mt-12 text-sm text-slate-500">
                    <h3 className="font-semibold text-slate-600 uppercase tracking-wider mb-2 text-xs">Notes</h3>
                    <p className="whitespace-pre-line leading-relaxed">{notes}</p>
                </footer>
            )}
          </main>
        </div>
      </>
    );
  }

  // --- Logic for Modern, Classic, Minimalist Templates ---
  let baseClasses = "bg-white text-slate-800";
  let templateClasses = '';
  let tableHeaderClasses = '';
  let totalDueClasses = 'flex justify-between items-center font-bold p-5';
  let headerTitleClasses = 'font-bold';
  let totalTextColor: string;
  let totalBgColor: string | undefined;

  switch (template) {
    case 'classic':
      baseClasses += ` p-8 sm:p-12 border-t-8 border-slate-700`;
      templateClasses = `font-serif`;
      tableHeaderClasses = 'text-left text-sm uppercase tracking-wider font-bold border-y-2 border-slate-300 py-4 text-slate-800';
      totalDueClasses += ` text-xl bg-slate-100 border-t-2 border-slate-300`;
      headerTitleClasses += ' text-4xl tracking-tight';
      totalTextColor = 'inherit';
      totalBgColor = undefined;
      break;
    case 'minimalist':
      baseClasses += ` p-8 sm:p-16`;
      templateClasses = `font-sans`;
      tableHeaderClasses = 'text-left text-xs uppercase tracking-widest font-bold border-b border-slate-300 pb-4 text-[var(--brand-color)]';
      totalDueClasses += ` text-2xl font-extrabold`;
      headerTitleClasses += ' text-5xl font-extrabold text-slate-800';
      totalTextColor = branding.color;
      totalBgColor = 'transparent';
      break;
    case 'modern':
    default:
      baseClasses += ` p-8 sm:p-12`;
      templateClasses = `font-sans`;
      tableHeaderClasses = 'text-left text-sm uppercase tracking-wider font-bold bg-slate-50 py-4 text-[var(--brand-color)]';
      totalDueClasses += ` rounded-b-lg font-extrabold text-xl`;
      headerTitleClasses += ' text-4xl tracking-tight';
      totalTextColor = getTextColorOnBg(branding.color);
      totalBgColor = branding.color;
      break;
  }
  
  const headerBorderStyle = template === 'classic' ? { borderBottom: `4px double #d1d5db` } : 
                              template === 'minimalist' ? { borderBottom: `2px solid ${branding.color}` } :
                              { borderBottom: `1px solid #e2e8f0` };

  return (
    <>
      <style>
        {`.pdf-render-width { width: 800px !important; }`}
        {template === 'classic' && `@import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap'); .font-serif { font-family: 'Merriweather', serif; }`}
      </style>
      <div id="invoice-preview" className={`${baseClasses} ${templateClasses}`} style={{'--brand-color': branding.color} as React.CSSProperties}>
        <header className="flex flex-col sm:flex-row justify-between items-start pb-8 sm:pb-10" style={template !== 'minimalist' ? headerBorderStyle : {}}>
          <div className="w-full sm:w-2/5 mb-6 sm:mb-0">
            {branding.logo ? (
              <img src={branding.logo} alt="Company Logo" className="h-14 w-auto max-w-full object-contain mb-4" />
            ) : (
              <h1 className="text-2xl font-bold mb-2" style={{color: branding.color}}>{branding.companyName || 'Your Company'}</h1>
            )}
            <CompanyInfo />
          </div>
          <div className="w-full sm:w-auto text-left sm:text-right">
            <h2 className={headerTitleClasses} style={
                template === 'minimalist' ? { ...headerBorderStyle, paddingBottom: '0.75rem', color: branding.color } : 
                template === 'modern' ? {color: branding.color} :
                {}}>INVOICE</h2>
            <div className={`mt-4 space-y-2 ${template === 'minimalist' ? 'text-base' : 'text-sm'}`}>
              <p><span className="font-semibold text-slate-500">Invoice #:</span> {invoiceNumber}</p>
              <p><span className="font-semibold text-slate-500">Issue Date:</span> {formatDate(issueDate)}</p>
              <p><span className="font-semibold text-slate-500">Due Date:</span> {formatDate(dueDate)}</p>
            </div>
          </div>
        </header>
        
        <section className={`flex flex-col sm:flex-row justify-between ${template === 'minimalist' ? 'mt-20' : 'mt-12'}`}>
          <div className="mb-8 sm:mb-0">
            <h3 className="font-semibold text-slate-500 uppercase text-xs tracking-wider mb-3">Bill To</h3>
            <p className="font-bold text-lg text-slate-900">{client.name}</p>
            <p className="text-slate-600 text-sm whitespace-pre-line leading-relaxed mt-1.5">{client.address}</p>
            <p className="text-slate-600 text-sm mt-1.5">{client.email}</p>
          </div>
        </section>

        <section className={`flow-root ${template === 'minimalist' ? 'mt-14' : 'mt-12'}`}>
          <div className="-mx-4 sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle">
              <table className="min-w-full">
                <thead className={template === 'classic' ? 'border-b-2 border-slate-300' : ''}>
                  <tr>
                    <th scope="col" className={`pl-4 sm:pl-6 lg:pl-8 pr-3 ${tableHeaderClasses}`}>Description</th>
                    <th scope="col" className={`px-3 ${tableHeaderClasses}`}>{qtyHeader}</th>
                    <th scope="col" className={`px-3 ${tableHeaderClasses}`}>{priceHeader}</th>
                    <th scope="col" className={`pl-3 pr-4 sm:pr-6 lg:pr-8 text-right ${tableHeaderClasses}`}>Amount</th>
                  </tr>
                </thead>
                <tbody className={template !== 'classic' ? `divide-y ${template === 'minimalist' ? 'divide-slate-100' : 'divide-slate-200'}` : ''}>
                  {items.map((item) => (
                    <tr key={item.id} className={template === 'classic' ? 'border-b border-slate-200' : ''}>
                      <td className={`w-full max-w-0 py-5 pr-3 text-sm font-medium text-slate-800 sm:w-auto sm:max-w-none pl-4 sm:pl-6 lg:pl-8`}>
                        {item.description}
                      </td>
                      <td className="px-3 py-5 text-right text-sm text-slate-600">{item.quantity}</td>
                      <td className="px-3 py-5 text-right text-sm text-slate-600">{formatCurrency(item.price, currency)}</td>
                      <td className="py-5 pl-3 text-right text-sm font-semibold text-slate-800 pr-4 sm:pr-6 lg:pr-8">{formatCurrency(item.quantity * item.price, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        
        <section className={`flex justify-end ${template === 'minimalist' ? 'mt-14' : 'mt-10'}`}>
          <div className="w-full max-w-md">
            <div className={`space-y-3 p-5 ${template === 'modern' ? 'bg-slate-50/70 rounded-t-lg' : ''} ${template === 'classic' ? 'bg-slate-50' : ''}`}>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-medium text-slate-800">{formatCurrency(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Tax ({taxRate}%)</span>
                    <span className="font-medium text-slate-800">{formatCurrency(taxAmount, currency)}</span>
                </div>
            </div>
            <div className={totalDueClasses} style={{ backgroundColor: totalBgColor, color: totalTextColor }}>
                <span>Total Due</span>
                <span>{formatCurrency(total, currency)}</span>
            </div>
          </div>
        </section>

        <footer className={`text-sm text-slate-500 ${template === 'minimalist' ? 'mt-24' : 'mt-16 pt-8'} ${template !== 'minimalist' ? 'border-t border-slate-200' : ''}`}>
          {notes && (
            <div className="mb-10">
                <h3 className="font-semibold text-slate-600 uppercase tracking-wider mb-2 text-xs">Notes</h3>
                <p className="whitespace-pre-line leading-relaxed">{notes}</p>
            </div>
          )}
          <div className="text-center">
            <p className="font-semibold text-lg" style={{color: branding.color}}>Thank you for your business!</p>
            <p className="mt-1">{branding.companyName}</p>
            <SocialLinksFooter />
          </div>
        </footer>
      </div>
    </>
  );
};

export default InvoicePreview;