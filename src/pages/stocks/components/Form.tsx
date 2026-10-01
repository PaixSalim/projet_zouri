// components/Form.tsx
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox' | 'custom';
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  fullWidth?: boolean;
  error?: string;
  render?: (props: { value: unknown; onChange: (value: unknown) => void }) => React.ReactNode;
}

interface FormProps {
  title: string;
  fields: FormField[];
  initialData: Record<string, unknown>;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
  submitText: string;
  errors?: Record<string, string>;
}

const Form: React.FC<FormProps> = ({
  title,
  fields,
  initialData,
  onSubmit,
  onCancel,
  submitText,
  errors = {},
}) => {
  const [formData, setFormData] = useState<Record<string, unknown>>(initialData);

  // Mettre à jour formData quand initialData change
  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="absolute inset-0" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-800">{title}</h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600" aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>

              {field.type === 'custom' && field.render ? (
                <div className={field.fullWidth ? 'w-full' : ''}>
                  {field.render({
                    value: formData[field.name],
                    onChange: (value) => handleChange(field.name, value),
                  })}
                </div>
              ) : field.type === 'checkbox' ? (
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300"
                  checked={Boolean(formData[field.name])}
                  onChange={(e) => handleChange(field.name, e.target.checked)}
                  required={field.required}
                  disabled={field.disabled}
                />
              ) : field.type === 'textarea' ? (
                <textarea
                  className={`input w-full ${field.error ? 'border-red-500' : ''} ${
                    field.fullWidth ? 'w-full' : ''
                  }`}
                  value={formData[field.name] as string || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                  rows={4}
                />
              ) : field.type === 'select' ? (
                <select
                  className={`input ${field.fullWidth ? 'w-full' : ''} ${
                    field.error ? 'border-red-500' : ''
                  }`}
                  value={String(formData[field.name] ?? '')}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  required={field.required}
                  disabled={field.disabled}
                >
                  <option value="">Sélectionner une option</option>
                  {(field.options ?? []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  className={`input ${field.fullWidth ? 'w-full' : ''} ${
                    field.error ? 'border-red-500' : ''
                  }`}
                  value={formData[field.name] as string || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                />
              )}

              {(field.error || errors[field.name]) && (
                <p className="text-red-500 text-xs mt-1">
                  {field.error || errors[field.name]}
                </p>
              )}
            </div>
          ))}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-theme-1 text-white font-medium shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Form;