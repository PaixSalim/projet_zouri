import React, { useState } from 'react';
import { Eye, EyeOff, Lock, User, Mail, Phone, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';

// ── Champ mot de passe avec toggle visibilité ─────────────────────────────
function PasswordField({ label, name, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          name={name}
          className="input pr-10"
          value={value}
          onChange={onChange}
          required
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          onClick={() => setShow(s => !s)}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

// ── Indicateur de force du mot de passe ──────────────────────────────────
function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const strength = checks.filter(Boolean).length;
  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  const labels = ['Très faible', 'Faible', 'Moyen', 'Fort'];
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? colors[strength - 1] : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className="text-xs text-gray-500">{labels[strength - 1] || 'Trop court'}</p>
    </div>
  );
}

// ── Alert ─────────────────────────────────────────────────────────────────
function Alert({ type, message }) {
  if (!message) return null;
  const styles = {
    success: 'bg-green-50 border-green-200 text-green-700',
    error: 'bg-red-50 border-red-200 text-red-600',
  };
  const Icon = type === 'success' ? CheckCircle : AlertCircle;
  return (
    <div className={`flex items-center gap-2 p-3 rounded-lg border text-sm mb-4 ${styles[type]}`}>
      <Icon className="w-4 h-4 flex-none" />
      {message}
    </div>
  );
}

export default function Profile() {
  const { user, login } = useAuth();

  // ── Formulaire infos ──────────────────────────────────────────────────
  const [info, setInfo] = useState({
    nom: user?.nom || '',
    username: user?.username || '',
    email: user?.email || '',
    tel: user?.tel || '',
  });
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoAlert, setInfoAlert] = useState(null);

  const handleInfoChange = e => setInfo(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setInfoLoading(true);
    setInfoAlert(null);
    try {
      await apiService.updateUser(user.id, {
        nom: info.nom,
        username: info.username,
        email: info.email,
        tel: info.tel,
      });
      setInfoAlert({ type: 'success', message: 'Profil mis à jour avec succès.' });
    } catch (err) {
      setInfoAlert({ type: 'error', message: err.message || 'Erreur lors de la mise à jour.' });
    } finally {
      setInfoLoading(false);
    }
  };

  // ── Formulaire mot de passe ───────────────────────────────────────────
  const [pwd, setPwd] = useState({ current: '', password: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdAlert, setPwdAlert] = useState(null);

  const handlePwdChange = e => setPwd(p => ({ ...p, [e.target.name]: e.target.value }));

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    setPwdAlert(null);
    if (pwd.password !== pwd.confirm) {
      setPwdAlert({ type: 'error', message: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    if (pwd.password.length < 8) {
      setPwdAlert({ type: 'error', message: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }
    setPwdLoading(true);
    try {
      // Le backend utilise PATCH /user/{id} pour mettre à jour le password
      await apiService.updateUser(user.id, { password: pwd.password });
      setPwdAlert({ type: 'success', message: 'Mot de passe modifié avec succès.' });
      setPwd({ current: '', password: '', confirm: '' });
    } catch (err) {
      setPwdAlert({ type: 'error', message: err.message || 'Erreur lors du changement de mot de passe.' });
    } finally {
      setPwdLoading(false);
    }
  };

  const initials = user?.nom
    ? user.nom.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Mon Profil</h2>
        </div>
      </div>

      {/* Carte identité */}
      <div className="col-span-12 lg:col-span-4 intro-y">
        <div className="box p-6 text-center">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-theme-1 flex items-center justify-center text-white text-2xl font-bold mx-auto">
            {initials}
          </div>
          <h3 className="font-semibold text-gray-800 text-lg mt-4">{user?.nom}</h3>
          <p className="text-sm text-gray-500 mt-1">{user?.email}</p>

          {/* Badge rôle */}
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            {user?.roles?.map(role => (
              <span key={role} className="badge bg-theme-36 text-theme-1 font-medium">
                {role}
              </span>
            ))}
            {user?.superAdmin && (
              <span className="badge bg-theme-14 text-theme-11 font-medium">Super Admin</span>
            )}
          </div>

          <div className="mt-5 pt-5 border-t border-gray-100 space-y-2 text-left">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.username}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.tel || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.permissions?.length || 0} permissions</span>
            </div>
            {user?.casa && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-gray-400 flex-none" />
                <span>{user.casa.intituleCasa || user.casa.nom}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Colonne droite */}
      <div className="col-span-12 lg:col-span-8 space-y-6">

        {/* Formulaire infos personnelles */}
        <div className="box intro-y p-6">
          <h3 className="text-base font-medium text-gray-800 mb-5 pb-3 border-b border-gray-100">
            Informations personnelles
          </h3>
          <Alert type={infoAlert?.type} message={infoAlert?.message} />
          <form onSubmit={handleInfoSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Nom complet <span className="text-theme-6">*</span>
                </label>
                <input name="nom" className="input" value={info.nom} onChange={handleInfoChange} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Nom d'utilisateur <span className="text-theme-6">*</span>
                </label>
                <input name="username" className="input" value={info.username} onChange={handleInfoChange} required />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Email <span className="text-theme-6">*</span>
                </label>
                <input type="email" name="email" className="input" value={info.email} onChange={handleInfoChange} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Téléphone</label>
                <input name="tel" className="input" value={info.tel} onChange={handleInfoChange} />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={infoLoading}
                className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60"
              >
                {infoLoading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                type="button"
                className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setInfo({ nom: user?.nom || '', username: user?.username || '', email: user?.email || '', tel: user?.tel || '' })}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>

        {/* Formulaire mot de passe */}
        <div className="box intro-y p-6">
          <h3 className="text-base font-medium text-gray-800 mb-5 pb-3 border-b border-gray-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-gray-400" />
            Changer le mot de passe
          </h3>
          <Alert type={pwdAlert?.type} message={pwdAlert?.message} />
          <form onSubmit={handlePwdSubmit}>
            <div className="space-y-4 mb-6">
              <PasswordField label="Mot de passe actuel" name="current" value={pwd.current} onChange={handlePwdChange} />
              <div>
                <PasswordField label="Nouveau mot de passe" name="password" value={pwd.password} onChange={handlePwdChange} />
                <PasswordStrength password={pwd.password} />
              </div>
              <PasswordField label="Confirmer le nouveau mot de passe" name="confirm" value={pwd.confirm} onChange={handlePwdChange} />
            </div>
            <button
              type="submit"
              disabled={pwdLoading}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60"
            >
              {pwdLoading ? 'Modification...' : 'Modifier le mot de passe'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
