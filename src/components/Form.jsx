/* import React, { useState, useEffect } from 'react';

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
}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Effet pour mettre à jour les données quand initialData change
  useEffect(() => {
    // Autoriser setState synchronisé ici : initialData provient des props et doit remplacer l'état local
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormData(initialData);
    setErrors({});
    setTouched({});
  }, [initialData]);

  // Gestion des changements de champs
  const handleChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur quand l'utilisateur modifie le champ
    if (touched[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Gestion du blur pour marquer un champ comme touché
  const handleBlur = (name) => {
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Valider le champ
    const field = fields.find(f => f.name === name);
    if (field && field.required && !formData[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: `${field.label || name} est requis`
      }));
    }
  };

  // Validation du formulaire
  const validateForm = () => {
    const newErrors = {};
    const newTouched = {};
    
    fields.forEach(field => {
      newTouched[field.name] = true;
      
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label || field.name} est requis`;
      }
      
      // Validation custom
      if (field.validate && formData[field.name]) {
        const customError = field.validate(formData[field.name]);
        if (customError) {
          newErrors[field.name] = customError;
        }
      }
      
      // Validation email
      if (field.type === 'email' && formData[field.name]) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData[field.name])) {
          newErrors[field.name] = 'Email invalide';
        }
      }
    });
    
    setErrors(newErrors);
    setTouched(newTouched);
    
    return Object.keys(newErrors).length === 0;
  };

  // Soumission du formulaire
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  // Rendu d'un champ de formulaire
  const renderField = (field) => {
    const value = formData[field.name] || '';
    const error = touched[field.name] ? errors[field.name] : '';
    const hasError = !!error;

    const baseClasses = `input w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-theme-1 ${
      hasError ? 'border-theme-6 focus:border-theme-6' : 'border-slate-200'
    }`;

    switch (field.type) {
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            className={baseClasses}
            disabled={field.disabled}
          >
            <option value="">{field.placeholder || 'Sélectionnez...'}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder}
            rows={field.rows || 3}
            className={baseClasses}
            disabled={field.disabled}
          />
        );

      case 'checkbox':
        if (field.options) {
          const selected = Array.isArray(value) ? value : [];
          return (
            <div>
              <div className="grid grid-cols-1 gap-2">
                {field.options.map(opt => (
                  <label key={opt.value} className="flex items-center p-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      value={opt.value}
                      checked={selected.includes(opt.value)}
                      onChange={(e) => {
                        const newVal = e.target.checked
                          ? [...selected, opt.value]
                          : selected.filter(v => v !== opt.value);
                        handleChange(field.name, newVal);
                      }}
                      onBlur={() => handleBlur(field.name)}
                      className="w-4 h-4 text-theme-1 border-slate-300 rounded focus:ring-theme-1"
                    />
                    <span className="ml-2 text-sm text-slate-600">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => handleChange(field.name, e.target.checked)}
              onBlur={() => handleBlur(field.name)}
              className="w-4 h-4 text-theme-1 border-slate-300 rounded focus:ring-theme-1"
              disabled={field.disabled}
            />
            <label className="ml-2 text-sm text-slate-600">{field.label}</label>
          </div>
        );

      case 'date':
        return (
          <input
            type="date"
            value={(() => { try { return value ? new Date(value).toISOString().split('T')[0] : ''; } catch { return ''; } })()}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            className={baseClasses}
            disabled={field.disabled}
          />
        );

      case 'file':
        return (
          <input
            type="file"
            accept={field.accept}
            onChange={(e) => handleChange(field.name, e.target.files[0] || null)}
            onBlur={() => handleBlur(field.name)}
            className={baseClasses}
            disabled={field.disabled}
          />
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
      {title && (
        <div className="flex items-center border-b border-slate-200/60 pb-5 mb-5">
          <h3 className="text-lg font-medium text-slate-700 mr-auto">{title}</h3>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map((field) => (
            <div
              key={field.name}
              className={`${field.fullWidth ? 'md:col-span-2' : ''}`}
            >
              {field.type !== 'checkbox' && (
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  {field.label}
                  {field.required && <span className="text-theme-6 ml-1">*</span>}
                </label>
              )}
              
              {renderField(field)}
              
              {errors[field.name] && (
                <p className="mt-1 text-sm text-theme-6">{errors[field.name]}</p>
              )}
              
              {field.helper && (
                <p className="mt-1 text-sm text-slate-400">{field.helper}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-slate-200/60">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              {cancelText}
            </button>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ...
              </>
            ) : (
              <>
                <i data-feather="save" className="w-4 h-4 mr-2"></i>
                {submitText}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Form;
 */