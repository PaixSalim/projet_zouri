import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '../../services/apiService';
import { getApiErrorMessage } from '../../utils/apiError';

/**
 * Page ouverte depuis l'e-mail d'activation (/auth/setup-password?token=...) :
 * le nouvel administrateur d'une entreprise choisit son mot de passe.
 */
const SetupPassword = (): React.ReactElement => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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
      await apiService.post('/users/activate', { token, password });
      setDone(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(getApiErrorMessage(err, "Le lien d'activation est invalide ou a expiré."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-theme-1 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-6">
          <img alt="Logo" className="w-8" src="/images/logo.svg" />
          <span className="text-theme-1 text-2xl ml-2 font-light">
            CASA <span className="font-bold">Admin</span>
          </span>
        </div>

        <h2 className="font-bold text-2xl text-gray-800 text-center">Activer votre compte</h2>
        <p className="mt-2 text-sm text-gray-500 text-center">
          Choisissez le mot de passe de votre compte administrateur.
        </p>

        {!token ? (
          <div className="mt-6 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            Lien incomplet : ouvrez le lien reçu par e-mail.
          </div>
        ) : done ? (
          <div className="mt-6 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
            Compte activé ! Redirection vers la connexion…
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
            )}
            <input
              type="password"
              className="input w-full border border-gray-300"
              placeholder="Nouveau mot de passe (8 caractères minimum)"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              type="password"
              className="input w-full border border-gray-300"
              placeholder="Confirmer le mot de passe"
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
            />
            <button type="submit" className="button button--lg w-full text-white bg-theme-1 shadow-md hover:opacity-90 disabled:opacity-60" disabled={loading}>
              {loading ? 'Activation…' : 'Activer mon compte'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-theme-1">Retour à la connexion</Link>
        </div>
      </div>
    </div>
  );
};

export default SetupPassword;
