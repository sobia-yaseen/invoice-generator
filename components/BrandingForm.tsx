import React from 'react';
import { type Branding, type InvoiceTemplate } from '../types';

interface BrandingFormProps {
  branding: Branding;
  setBranding: React.Dispatch<React.SetStateAction<Branding>>;
}

const InputField: React.FC<{label: string, name: keyof Branding, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder?: string}> = ({ label, name, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <input type="text" name={name} value={value} onChange={onChange} placeholder={placeholder} className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary sm:text-sm transition" />
    </div>
);

const TemplateSelector: React.FC<{
    value: InvoiceTemplate,
    onChange: (value: InvoiceTemplate) => void,
    brandColor: string
}> = ({ value, onChange, brandColor }) => {
    const options: {id: InvoiceTemplate, label: string}[] = [
        { id: 'modern', label: 'Modern' },
        { id: 'classic', label: 'Classic' },
        { id: 'minimalist', label: 'Minimalist' },
        { id: 'creative', label: 'Creative' },
    ];

    return (
        <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">Invoice Template</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {options.map(option => (
                    <label 
                        key={option.id} 
                        className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-medium transition-all ${
                            value === option.id ? 'border-2 shadow-md bg-primary-light' : 'border-slate-300 hover:border-slate-400 bg-white'
                        }`}
                        style={{ borderColor: value === option.id ? brandColor : undefined }}
                    >
                        <input
                            type="radio"
                            name="template"
                            value={option.id}
                            checked={value === option.id}
                            onChange={() => onChange(option.id)}
                            className="sr-only" // Hide the actual radio button
                        />
                        {option.label}
                    </label>
                ))}
            </div>
        </div>
    );
};


const BrandingForm: React.FC<BrandingFormProps> = ({ branding, setBranding }) => {
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBranding(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleBrandingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBranding(prev => ({ ...prev, [name]: value }));
  };
  
  const handleTemplateChange = (template: InvoiceTemplate) => {
    setBranding(prev => ({...prev, template}));
  };

  const handleRemoveLogo = () => {
    setBranding(prev => ({ ...prev, logo: null }));
    const fileInput = document.getElementById('logo-upload') as HTMLInputElement;
    if (fileInput) {
        fileInput.value = "";
    }
  };
  
  return (
    <div className="space-y-8">
      <fieldset className="space-y-6">
        <legend className="text-xl font-semibold text-slate-800">Your Company Profile</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
            <div className="sm:col-span-2">
              <InputField label="Company Name" name="companyName" value={branding.companyName} onChange={handleBrandingChange} />
            </div>
            <div className="sm:col-span-2">
              <InputField label="Company Address" name="companyAddress" value={branding.companyAddress} onChange={handleBrandingChange} />
            </div>
            <div>
              <InputField label="Email" name="companyEmail" value={branding.companyEmail} onChange={handleBrandingChange} />
            </div>
            <div>
              <InputField label="Phone" name="companyPhone" value={branding.companyPhone} onChange={handleBrandingChange} />
            </div>
        </div>
      </fieldset>
      <fieldset className="space-y-6 border-t border-slate-200 pt-8">
          <legend className="text-lg font-semibold text-slate-800">Online Presence</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
            <div className="sm:col-span-2">
              <InputField label="Website URL" name="website" value={branding.website || ''} onChange={handleBrandingChange} placeholder="https://your-website.com" />
            </div>
            <div>
              <InputField label="LinkedIn Profile" name="linkedin" value={branding.linkedin || ''} onChange={handleBrandingChange} placeholder="https://linkedin.com/in/yourprofile" />
            </div>
            <div>
              <InputField label="Twitter Profile" name="twitter" value={branding.twitter || ''} onChange={handleBrandingChange} placeholder="https://twitter.com/yourhandle" />
            </div>
          </div>
      </fieldset>
      <fieldset className="space-y-6 border-t border-slate-200 pt-8">
        <legend className="text-lg font-semibold text-slate-800">Visual Branding</legend>
        <div className="space-y-6">
          <TemplateSelector value={branding.template} onChange={handleTemplateChange} brandColor={branding.color} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6 items-start">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Company Logo</label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden shrink-0">
                  {branding.logo ? (
                    <img src={branding.logo} alt="Company Logo" className="h-full w-full object-contain" />
                  ) : (
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                  )}
                </div>
                <div className="flex flex-col items-start gap-2">
                  <input id="logo-upload" type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                  <label htmlFor="logo-upload" className="cursor-pointer bg-white py-2 px-3 border border-slate-300 rounded-lg shadow-sm text-sm leading-4 font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors">
                    {branding.logo ? 'Change' : 'Upload'}
                  </label>
                  {branding.logo && (
                    <button onClick={handleRemoveLogo} className="text-sm text-red-600 hover:text-red-800 transition-colors">
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="brand-color" className="block text-sm font-medium text-slate-600 mb-1">
                Brand Color
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="brand-color"
                  type="color"
                  name="color"
                  value={branding.color}
                  onChange={handleBrandingChange}
                  className="w-10 h-10 p-1 border-slate-300 rounded-lg cursor-pointer appearance-none bg-white"
                  style={{border: '1px solid #ccc'}} // Fallback for browsers not supporting appearance-none on color inputs
                />
                <span className="text-sm font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded-md">{branding.color.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  );
};

export default BrandingForm;