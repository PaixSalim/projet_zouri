import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface LoginCredentials {
  identifiant: string;
  password: string;
}

const Login = (): React.ReactElement => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    identifiant: '',
    password: '',
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const navigate = useNavigate();

  const {
    login,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const { name, value } = e.target;

    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const result = await login(credentials);

      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message ?? 'Identifiants invalides.');
      }
    } catch (err) {
      console.error('Erreur de connexion:', err);
      setError('Une erreur est survenue lors de la connexion.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-theme-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="login min-h-screen bg-theme-1">
      <div className="container mx-auto px-4 sm:px-10">
        <div className="block xl:grid grid-cols-2 gap-4">

          {/* Panneau gauche */}
          <div className="hidden xl:flex flex-col min-h-screen">
            <Link
              to="/"
              className="-intro-x flex items-center pt-5"
            >
              <img
                alt="Logo"
                className="w-6"
                src="/images/logo.svg"
              />

              <span className="text-white text-lg ml-3 font-light">
                CASA{' '}
                <span className="font-semibold">
                  Admin
                </span>
              </span>
            </Link>

            <div className="my-auto">
              <img
                alt="Illustration"
                className="-intro-x w-1/2 -mt-16"
                src="/images/illustration.svg"
              />

              <div className="-intro-x text-white font-bold text-4xl leading-tight mt-10">
                Gérez votre entreprise
                <br />
                en toute simplicité.
              </div>

              <div className="-intro-x mt-5 text-lg text-white text-opacity-70">
                Solution complète de gestion commerciale et RH.
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <div className="h-screen xl:h-auto flex py-5 xl:py-0 my-10 xl:my-0">
            <div className="my-auto mx-auto xl:ml-20 bg-white xl:bg-transparent px-5 sm:px-8 py-8 xl:p-0 rounded-2xl shadow-xl xl:shadow-none w-full sm:w-3/4 lg:w-2/4 xl:w-auto">

              {/* Logo mobile */}
              <div className="flex items-center justify-center mb-6 xl:hidden">
                <img
                  alt="Logo"
                  className="w-8"
                  src="/images/logo.svg"
                />

                <span className="text-theme-1 text-2xl ml-2 font-light">
                  CASA{' '}
                  <span className="font-bold">
                    Admin
                  </span>
                </span>
              </div>

              <h2 className="intro-x font-bold text-2xl xl:text-3xl text-center xl:text-left text-gray-800 xl:text-white">
                Connexion
              </h2>

              <div className="intro-x mt-2 text-gray-500 xl:hidden text-center text-sm">
                Gérez votre entreprise en toute simplicité.
              </div>

              {/* Message d'erreur */}
              {error && (
                <div className="intro-x mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="intro-x mt-8 space-y-4">

                  {/* Identifiant */}
                  <input
                    type="text"
                    name="identifiant"
                    value={credentials.identifiant}
                    onChange={handleChange}
                    className="login__input input input--lg border border-gray-300 xl:border-white xl:border-opacity-30 xl:bg-white xl:bg-opacity-10 xl:text-white xl:placeholder-white xl:placeholder-opacity-50"
                    placeholder="Nom d'utilisateur"
                    required
                    autoComplete="username"
                  />

                  {/* Mot de passe */}
                  <input
                    type="password"
                    name="password"
                    value={credentials.password}
                    onChange={handleChange}
                    className="login__input input input--lg border border-gray-300 xl:border-white xl:border-opacity-30 xl:bg-white xl:bg-opacity-10 xl:text-white xl:placeholder-white xl:placeholder-opacity-50"
                    placeholder="Mot de passe"
                    required
                    autoComplete="current-password"
                  />
                </div>

                {/* Options */}
                <div className="intro-x flex text-gray-700 xl:text-white text-xs sm:text-sm mt-4">

                  <div className="flex items-center mr-auto">
                    <input
                      id="remember-me"
                      type="checkbox"
                      className="mr-2 rounded"
                    />

                    <label
                      className="cursor-pointer select-none"
                      htmlFor="remember-me"
                    >
                      Se souvenir de moi
                    </label>
                  </div>

                  <Link
                    to="/auth/reset-password"
                    className="hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>

                {/* Bouton connexion */}
                <div className="intro-x mt-5 xl:mt-8 text-center xl:text-left flex flex-col xl:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="button button--lg w-full xl:w-32 text-white bg-theme-1 xl:bg-white xl:text-theme-1 shadow-md hover:opacity-90 disabled:opacity-60"
                  >
                    {loading
                      ? 'Connexion...'
                      : 'Se connecter'}
                  </button>
                </div>
              </form>

              {/* Conditions */}
              <div className="intro-x mt-10 xl:mt-24 text-gray-500 xl:text-white xl:text-opacity-70 text-center xl:text-left text-xs">
                En vous connectant, vous acceptez nos{' '}

                <a
                  className="text-theme-1 xl:text-white hover:underline"
                  href="#"
                >
                  Conditions d'utilisation
                </a>

                {' '}&amp;{' '}

                <a
                  className="text-theme-1 xl:text-white hover:underline"
                  href="#"
                >
                  Politique de confidentialité
                </a>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;