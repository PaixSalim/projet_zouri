import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '../../services/apiService';
import { getApiErrorMessage } from '../../utils/apiError';

/**
 * Mot de passe oublié (/auth/reset-password).
 *  1. L'utilisateur saisit son e-mail : le backend envoie un code à 6 chiffres
 *     (valable 15 minutes) et un lien vers cette page.
 *  2. Il saisit le code et son nouveau mot de passe.
 * Le lien de l'e-mail pré-remplit e-mail et code (?email=...&code=...).
 *
 * Les paramètres partent dans un corps x-www-form-urlencoded (lu par les
 * @RequestParam Spring) : le mot de passe n'apparaît jamais dans une URL.
 */
const formBody = (values: Record<string, string>) => ({
  body: new URLSearchParams(values).toString(),
  config: { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
});

const ResetPassword = (): React.ReactElement => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(params.get('email') ?? '');
  const [code, setCode] = useState(params.get('code') ?? '');
  const [step, setStep] = useState<'email' | 'code' | 'done'>(
    params.get('code') ? 'code' : 'email'
  );
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const demanderCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { body, config } = formBody({ email: email.trim() });
      await apiService.post('/users/pwd-forget', body, config);
      // Réponse identique que le compte existe ou non (pas d'énumération).
      setInfo(
        "Si un compte existe pour cette adresse, un code à 6 chiffres vient d'être envoyé. Il est valable 15 minutes."
      );
      setStep('code');
    } catch (err) {
      setError(getApiErrorMessage(err, "Impossible d'envoyer le code pour le moment."));
    } finally {
      setLoading(false);
    }
  };

  const reinitialiser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Le code reçu par e-mail contient 6 chiffres.');
      return;
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const { body, config } = formBody({
        email: email.trim(),
        resetCode: code.trim(),
        nouveauPassword: password,
      });
      await apiService.post('/users/reset-pwd', body, config);
      setStep('done');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Code invalide ou expiré.'));
    } finally {
      setLoading(false);
    }
  };

  const input = 'input w-full border border-gray-300';

  return (
    <div className="min-h-screen bg-theme-1 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-6">
          <img alt="Logo" className="w-8" src="/images/logo.svg" />
          <span className="text-theme-1 text-2xl ml-2 font-light">
            CASA <span className="font-bold">Admin</span>
          </span>
        </div>

        <h2 className="font-bold text-2xl text-gray-800 text-center">Mot de passe oublié</h2>

        {error && (
          <div role="alert" className="mt-6 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={demanderCode} className="mt-6 space-y-4">
            <p className="text-sm text-gray-500">
              Saisissez l'adresse e-mail de votre compte : nous vous enverrons un code de
              réinitialisation.
            </p>
            <input
              type="email"
              className={input}
              placeholder="Adresse e-mail"
              aria-label="Adresse e-mail"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button
              type="submit"
              className="button button--lg w-full text-white bg-theme-1 shadow-md hover:opacity-90 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Envoi…' : 'Recevoir un code'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={reinitialiser} className="mt-6 space-y-4">
            {info && <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-sm">{info}</div>}
            <input
              type="email"
              className={input}
              placeholder="Adresse e-mail"
              aria-label="Adresse e-mail"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={`${input} tracking-widest text-center`}
              placeholder="Code à 6 chiffres"
              aria-label="Code à 6 chiffres"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              required
            />
            <input
              type="password"
              className={input}
              placeholder="Nouveau mot de passe (8 caractères minimum)"
              aria-label="Nouveau mot de passe"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              type="password"
              className={input}
              placeholder="Confirmer le mot de passe"
              aria-label="Confirmer le mot de passe"
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
            />
            <button
              type="submit"
              className="button button--lg w-full text-white bg-theme-1 shadow-md hover:opacity-90 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Enregistrement…' : 'Changer mon mot de passe'}
            </button>
            <button
              type="button"
              className="w-full text-sm text-theme-1 hover:underline"
              onClick={() => {
                setStep('email');
                setInfo('');
                setError('');
              }}
            >
              Je n'ai pas reçu de code
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="mt-6 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
            Mot de passe modifié ! Redirection vers la connexion…
          </div>
        )}

        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-theme-1">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
