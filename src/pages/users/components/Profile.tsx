import React, { useCallback, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Shield,
  User as UserIcon,
  Building2,
  Send,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import userService from '../services/userService';

import { getApiErrorMessage } from '../../../utils/apiError';
function PasswordField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}): React.ReactElement {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          className="input pr-10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          onClick={() => setShow((s) => !s)}
          aria-label="Afficher/masquer"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

const Profile: React.FC = () => {
  const toast = useToast();
  const { user } = useAuth();

  const [info, setInfo] = useState(() => ({
    nom: user?.nom ?? '',
    username: user?.username ?? '',
    email: user?.email ?? '',
    tel: user?.tel ?? '',
  }));
  const [savingInfo, setSavingInfo] = useState(false);

  const [codeSent, setCodeSent] = useState(false);
  const [requestingCode, setRequestingCode] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [resetting, setResetting] = useState(false);

  const handleInfoSubmit = useCallback(
    async (e: React.FormEvent): Promise<void> => {
      e.preventDefault();
      if (!user?.id) return;
      setSavingInfo(true);
      try {
        await userService.update(user.id, {
          nom: info.nom || undefined,
          username: info.username,
          email: info.email,
          telephone: info.tel || undefined,
        });
        toast.success('Profil mis à jour avec succès');
      } catch (error) {
        console.error('Erreur mise à jour profil:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de la mise à jour du profil'));
      } finally {
        setSavingInfo(false);
      }
    },
    [info.email, info.nom, info.tel, info.username, toast, user?.id]
  );

  const resetInfo = useCallback((): void => {
    setInfo({
      nom: user?.nom ?? '',
      username: user?.username ?? '',
      email: user?.email ?? '',
      tel: user?.tel ?? '',
    });
  }, [user?.email, user?.nom, user?.tel, user?.username]);

  const handleRequestCode = useCallback(async (): Promise<void> => {
    if (!user?.email) {
      toast.error('Aucun email associé au profil');
      return;
    }
    setRequestingCode(true);
    try {
      await userService.requestPasswordReset(user.email);
      setCodeSent(true);
      toast.success('Code de réinitialisation généré');
    } catch (error) {
      console.error('Erreur demande code:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la génération du code'));
    } finally {
      setRequestingCode(false);
    }
  }, [toast, user?.email]);

  const handleResetPassword = useCallback(async (): Promise<void> => {
    if (!resetToken.trim()) {
      toast.error('Saisissez le code reçu');
      return;
    }
    if (newPwd.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    setResetting(true);
    try {
      await userService.resetPassword(resetToken.trim(), newPwd);
      toast.success('Mot de passe modifié avec succès');
      setResetToken('');
      setNewPwd('');
      setConfirmPwd('');
      setCodeSent(false);
    } catch (error) {
      console.error('Erreur reset mot de passe:', error);
      toast.error(getApiErrorMessage(error, 'Code invalide ou expiré'));
    } finally {
      setResetting(false);
    }
  }, [confirmPwd, newPwd, resetToken, toast]);

  const initials = user?.nom
    ? user.nom
        .split(' ')
        .map((w) => w[0])
        .filter(Boolean)
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Mon Profil</h2>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-4 intro-y">
        <div className="box p-6 text-center">
          {user?.avatar || user?.photoUrl ? (
            <img
              src={user.avatar ?? user.photoUrl ?? ''}
              alt="Avatar"
              className="w-20 h-20 rounded-full object-cover mx-auto bg-gray-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-theme-1 flex items-center justify-center text-white text-2xl font-bold mx-auto">
              {initials}
            </div>
          )}
          <h3 className="font-semibold text-gray-800 text-lg mt-4">{user?.nom ?? user?.username}</h3>
          <p className="text-sm text-gray-500 mt-1">{user?.email}</p>

          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            {user?.roles?.map((role) => (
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
              <UserIcon className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.username}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.tel || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-4 h-4 text-gray-400 flex-none" />
              <span>{user?.permissions?.length ?? 0} permissions</span>
            </div>
            {user?.casa && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 className="w-4 h-4 text-gray-400 flex-none" />
                <span>{user.casa.intituleCasa ?? user.casa.codeCasa ?? '—'}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-8 space-y-6">
        <div className="box intro-y p-6">
          <h3 className="text-base font-medium text-gray-800 mb-5 pb-3 border-b border-gray-100">
            Informations personnelles
          </h3>
          <form onSubmit={handleInfoSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Nom complet
                </label>
                <input
                  className="input"
                  value={info.nom}
                  onChange={(e) => setInfo((p) => ({ ...p, nom: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Nom d'utilisateur
                </label>
                <input
                  className="input"
                  value={info.username}
                  onChange={(e) => setInfo((p) => ({ ...p, username: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  className="input"
                  value={info.email}
                  onChange={(e) => setInfo((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Téléphone</label>
                <input
                  className="input"
                  value={info.tel}
                  onChange={(e) => setInfo((p) => ({ ...p, tel: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={savingInfo}
                className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60 inline-flex items-center gap-2"
              >
                {savingInfo ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Enregistrement...
                  </>
                ) : (
                  'Enregistrer'
                )}
              </button>
              <button
                type="button"
                className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={resetInfo}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>

        <div className="box intro-y p-6">
          <h3 className="text-base font-medium text-gray-800 mb-5 pb-3 border-b border-gray-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-gray-400" />
            Changer le mot de passe
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Un code de réinitialisation est généré côté serveur, puis validé avec votre nouveau
            mot de passe.
          </p>
          {!codeSent ? (
            <button
              type="button"
              disabled={requestingCode}
              onClick={handleRequestCode}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60 inline-flex items-center gap-2"
            >
              {requestingCode ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Génération...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Demander un code
                </>
              )}
            </button>
          ) : (
            <div className="space-y-4">
              <PasswordField
                label="Code de réinitialisation"
                value={resetToken}
                onChange={setResetToken}
              />
              <PasswordField
                label="Nouveau mot de passe"
                value={newPwd}
                onChange={setNewPwd}
              />
              <PasswordField
                label="Confirmer le nouveau mot de passe"
                value={confirmPwd}
                onChange={setConfirmPwd}
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleResetPassword}
                  className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60 inline-flex items-center gap-2"
                >
                  {resetting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Modification...
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" /> Modifier le mot de passe
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                  onClick={() => {
                    setCodeSent(false);
                    setResetToken('');
                    setNewPwd('');
                    setConfirmPwd('');
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;