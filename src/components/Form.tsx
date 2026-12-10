 import React, { useState, useEffect } from 'react';

  export interface FormField {
    name: string;
    label: string;
    type?: 'text' | 'number' | 'email' | 'password' | 'date' | 'file' | 'select' |
    'textarea' | 'checkbox' | 'custom' | 'datetime-local';
    required?: boolean;
    placeholder?: string;
    accept?: string;
    options?: { label: string; value: any }[];
    rows?: number;
    min?: number | string;
    max?: number | string;
    step?: string;
    disabled?: boolean;
    disabledHelpText?: string;
    fullWidth?: boolean;
    helper?: string;
    validate?: (value: any) => string | null;
    render?: (props: { value: any; onChange: (value: any) => void }) => React.ReactNode;
  }

  interface FormProps {
    fields: FormField[];
    initialData?: Record<string, any>;
    onSubmit: (formData: Record<string, any>) => void;
    onCancel?: () => void;
    loading?: boolean;
    submitText?: string;
    cancelText?: string;
    title?: string;
    className?: string;
  }

  const Form = ({
    fields = [],
    initialData = {},
    onSubmit,
    onCancel,
    loading = false,
    submitText = 'Enregistrer',
    cancelText = 'Annuler',
    title = '',
    className = '',
  }: FormProps) => {
    const [formData, setFormData] = useState(initialData);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // Les pages passent souvent initialData comme un objet littéral recréé à
    // chaque rendu : ne réinitialiser que si son CONTENU change, sinon la saisie
    // est effacée dès que la page se re-rend (envoi, erreur…).
    const initialKey = JSON.stringify(initialData ?? {});
    useEffect(() => {
      setFormData(initialData);
      setErrors({});
      setTouched({});
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialKey]);

    const handleChange = (name: string, value: any) => {
      setFormData(prev => ({ ...prev, [name]: value }));
      if (touched[name]) {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    };

    const handleBlur = (name: string) => {
      setTouched(prev => ({ ...prev, [name]: true }));
      const field = fields.find(f => f.name === name);
      if (field?.required && !formData[name]) {
        setErrors(prev => ({ ...prev, [name]: `${field.label} est requis` }));
      }
    };

    const validateForm = (): boolean => {
      const newErrors: Record<string, string> = {};
      const newTouched: Record<string, boolean> = {};

      fields.forEach(field => {
        newTouched[field.name] = true;
        if (field.required && !formData[field.name]) {
          newErrors[field.name] = `${field.label} est requis`;
        }
        if (field.validate && formData[field.name]) {
          const err = field.validate(formData[field.name]);
          if (err) newErrors[field.name] = err;
        }
      });

      setErrors(newErrors);
      setTouched(newTouched);
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (validateForm()) {
        onSubmit(formData);
      }
    };

    const renderField = (field: FormField) => {
      const value = formData[field.name] || '';
      const error = touched[field.name] ? errors[field.name] : '';
      const hasError = !!error;

      const baseClasses = `input w-full px-3 py-2 border rounded-lg focus:outline-none
      focus:ring-2 focus:border-theme-1 ${
        hasError ? 'border-theme-6 focus:border-theme-6' : 'border-slate-200'
      }`;

      if (field.type === 'custom' && field.render) {
        return (
          <div className="relative">
            {field.render({ value, onChange: (val) => handleChange(field.name, val) })}
            {error && <p className="mt-1 text-sm text-theme-6">{error}</p>}
          </div>
        );
      }

      switch (field.type) {
        case 'select':
          return (
            <select value={value} onChange={(e) => handleChange(field.name,
            e.target.value)} onBlur={() => handleBlur(field.name)}
            className={baseClasses} disabled={field.disabled}>
              <option value="">{field.placeholder || 'Sélectionnez...'}</option>
              {field.options?.map(opt => <option key={opt.value}
              value={opt.value}>{opt.label}</option>)}
            </select>
          );
        case 'textarea':
          return (
            <textarea value={value} onChange={(e) => handleChange(field.name,
            e.target.value)} onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder} rows={field.rows || 3}
            className={baseClasses} disabled={field.disabled} />
          );
        case 'checkbox':
          return (
            <div className="flex items-center">
              <input type="checkbox" checked={!!value} onChange={(e) =>
              handleChange(field.name, e.target.checked)} onBlur={() =>
              handleBlur(field.name)} className="w-4 h-4 text-theme-1 border-slate-300
              rounded focus:ring-theme-1" disabled={field.disabled} />
              <label className="ml-2 text-sm text-slate-600">{field.label}</label>
            </div>
          );
        default:
          return (
            <input
              type={field.type || 'text'}
              value={value}
              onChange={(e) => handleChange(field.name, e.target.value)}
              onBlur={() => handleBlur(field.name)}
              placeholder={field.placeholder}
              className={baseClasses}
              disabled={field.disabled}
              min={field.min}
              max={field.max}
              step={field.step}
            />
          );
      }
    };

    return (
      <div className={`intro-y box p-5 mt-5 ${className}`}>
        {title && <div className="flex items-center border-b border-slate-200/60 pb-5 mb-5"><h3 className="text-lg font-medium text-slate-700 mr-auto">{title}</h3></div>}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map(field => (
              <div key={field.name} className={field.fullWidth ? 'md:col-span-2' : ''}>
                {field.type !== 'checkbox' && (
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    {field.label} {field.required && <span className="text-theme-6 ml-1">*</span>}
                  </label>
                )}
                {renderField(field)}
                {field.type !== 'custom' && errors[field.name] && <p className="mt-1
                text-sm text-theme-6">{errors[field.name]}</p>}
                {field.helper && <p className="mt-1 text-sm text-slate-400">{field.helper}</p>}
                {field.disabled && field.disabledHelpText && <p className="mt-1 text-xs
                text-slate-400 italic">{field.disabledHelpText}</p>}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t
          border-slate-200/60">
            {onCancel && <button type="button" onClick={onCancel} disabled={loading}
            className="button border border-gray-300 text-gray-700 hover:bg-gray-50">{cancelText}</button>}
            <button type="submit" disabled={loading} className="button text-white bg-theme-1 shadow-md hover:bg-theme-2">
              {loading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2
              border-white mr-2"></div> : <><i data-feather="save" className="w-4 h-4 mr-2"></i>{submitText}</>}
            </button>
          </div>
        </form>
      </div>
    );
  };

  export default Form;