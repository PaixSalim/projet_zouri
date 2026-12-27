import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiService } from '../../services/apiService';
import { getApiErrorMessage } from '../../utils/apiError';

/**
 * Page ouverte depuis l'e-mail d'auto-inscription (/auth/confirm?token=...).
 * Un clic est demandé : les antivirus et messageries ouvrent parfois les liens tout
 * seuls, ce qui consommerait le jeton à usage unique.
 */
const ConfirmEmail = (): React.ReactElement => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleConfirm = async () => {
    setError('');
    setLoading(true);
    try {
      await apiService.post(`/users/confirm-email?token=${encodeURIComponent(token)}`, null);
      setDone(true);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Confirmation impossible pour le moment. Réessayez plus tard.'));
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

        <h2 className="font-bold text-2xl text-gray-800 text-center">Confirmer votre inscription</h2>

        {!token ? (
          <div className="mt-6 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            Lien incomplet : ouvrez le lien reçu par e-mail.
          </div>
        ) : done ? (
          <div className="mt-6 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
            Compte activé ! Vous pouvez vous connecter avec le mot de passe choisi à l’inscription.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
            )}
            <button
              type="button"
              onClick={handleConfirm}
              className="button button--lg w-full text-white bg-theme-1 shadow-md hover:opacity-90 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Confirmation…' : 'Activer mon compte'}
            </button>
          </div>
        )}

        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-theme-1">Aller à la connexion</Link>
        </div>
      </div>
    </div>
  );
};

export default ConfirmEmail;
