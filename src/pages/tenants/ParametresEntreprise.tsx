import React, { useEffect, useState } from 'react';
import NoCasaWarning from '../../components/NoCasaWarning.tsx';
import { useCasa } from '../../contexts/CasaContext.tsx';
import { useToast } from '../../contexts/ToastContext.tsx';
import { useEntreprise } from '../../contexts/EntrepriseContext.tsx';
import { tenantService } from './services/tenantService';
import {
  Save,
  Palette,
  Globe,
  RefreshCw,
} from 'lucide-react';

interface EntrepriseConfig {
  couleurPrincipale?: string;
  couleurSecondaire?: string;
  devise?: string;
  langue?: string;
  fuseauHoraire?: string;
  formatDate?: string;
  separateurDecimal?: string;
  separateurMillier?: string;
  exerciceDebutMois?: string | number;
}

interface FormData {
  logoUrl: string;
  config: {
    couleurPrincipale: string;
    couleurSecondaire: string;
    devise: string;
    langue: string;
    fuseauHoraire: string;
    formatDate: string;
    separateurDecimal: string;
    separateurMillier: string;
    exerciceDebutMois: string | number;
  };
}

interface Casa {
  id?: string | number;
  casaId?: string | number;
  logoUrl?: string;
  intituleCasa?: string;
  config?: EntrepriseConfig;
}

interface ApiError {
  message?: string;
}

const DEFAULT_PRIMARY = '#1C3FAA';
const DEFAULT_SECONDARY = '#172E7C';

const ParametresEntreprise = (): React.ReactElement => {
  const { casaId, casa, setCasa } = useCasa();
  const { changerEntreprise } = useEntreprise();
  const toast = useToast();

  const [form, setForm] = useState<FormData>({
    logoUrl: '',
    config: {
      couleurPrincipale: DEFAULT_PRIMARY,
      couleurSecondaire: DEFAULT_SECONDARY,
      devise: '',
      langue: '',
      fuseauHoraire: '',
      formatDate: '',
      separateurDecimal: '',
      separateurMillier: '',
      exerciceDebutMois: '',
    },
  });

  const [saving, setSaving] = useState<boolean>(false);

  const [previewPrimary, setPreviewPrimary] =
    useState<string>(DEFAULT_PRIMARY);

  const [previewSecondary, setPreviewSecondary] =
    useState<string>(DEFAULT_SECONDARY);

  // Charger la casa courante depuis le backend (lecture via /casa/{id})
  useEffect(() => {
    if (!casaId) {
      return;
    }

    let mounted = true;

    tenantService
      .getById(casaId)
      .then((data) => {
        if (mounted) {
          setCasa(data as Casa);
        }
      })
      .catch(() => {
        toast.error('Impossible de charger les paramètres');
      });

    return () => {
      mounted = false;
    };
  }, [casaId, setCasa, toast]);

  useEffect(() => {
    if (!casa?.config) {
      return;
    }

    setForm({
      logoUrl: casa.config.logo || '',
      config: {
        couleurPrincipale:
          casa.config.couleurPrincipale || DEFAULT_PRIMARY,

        couleurSecondaire:
          casa.config.couleurSecondaire || DEFAULT_SECONDARY,

        devise: casa.config.devise || '',
        langue: casa.config.langue || '',
        fuseauHoraire: casa.config.fuseauHoraire || '',
        formatDate: casa.config.formatDate || '',
        separateurDecimal:
          casa.config.separateurDecimal || '',

        separateurMillier:
          casa.config.separateurMillier || '',

        exerciceDebutMois:
          casa.config.exerciceDebutMois || '',
      },
    });

    setPreviewPrimary(
      casa.config.couleurPrincipale || DEFAULT_PRIMARY
    );

    setPreviewSecondary(
      casa.config.couleurSecondaire || DEFAULT_SECONDARY
    );
  }, [casa]);

  const hexToRgb = (hex: string): string | null => {
    const h = (hex || '').replace('#', '');

    if (h.length < 6) {
      return null;
    }

    return `${parseInt(h.substring(0, 2), 16)}, ${parseInt(
      h.substring(2, 4),
      16
    )}, ${parseInt(h.substring(4, 6), 16)}`;
  };

  const applyPreview = (
    primary: string,
    secondary: string
  ): void => {
    setPreviewPrimary(primary);
    setPreviewSecondary(secondary);

    document.documentElement.style.setProperty(
      '--color-theme-1',
      primary || DEFAULT_PRIMARY
    );

    const rgb1 = hexToRgb(primary);

    if (rgb1) {
      document.documentElement.style.setProperty(
        '--color-theme-1-rgb',
        rgb1
      );
    }

    document.documentElement.style.setProperty(
      '--color-theme-2',
      secondary || DEFAULT_SECONDARY
    );

    const rgb2 = hexToRgb(secondary);

    if (rgb2) {
      document.documentElement.style.setProperty(
        '--color-theme-2-rgb',
        rgb2
      );
    }
  };

  const updateConfig = (
    field: keyof FormData['config'],
    value: string
  ): void => {
    setForm((previous) => ({
      ...previous,
      config: {
        ...previous.config,
        [field]: value,
      },
    }));
  };

  const handleSave = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (!casaId) {
      toast.warning('Aucune entreprise sélectionnée');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        config: {
          logo: form.logoUrl || null,
          couleurPrincipale:
            form.config.couleurPrincipale || null,

          couleurSecondaire:
            form.config.couleurSecondaire || null,

          devise: form.config.devise || null,
          langue: form.config.langue || null,
          fuseauHoraire: form.config.fuseauHoraire || null,
          formatDate: form.config.formatDate || null,

          separateurDecimal:
            form.config.separateurDecimal || null,

          separateurMillier:
            form.config.separateurMillier || null,

          exerciceDebutMois:
            form.config.exerciceDebutMois
              ? Number(form.config.exerciceDebutMois)
              : null,
        },
      };

      await tenantService.update(casaId, payload);

      const updated = await tenantService.getById(casaId) as Casa;

      changerEntreprise(updated);
      setCasa(updated);

      setForm({
        logoUrl: updated.config?.logo || '',
        config: {
          couleurPrincipale:
            updated.config?.couleurPrincipale ||
            DEFAULT_PRIMARY,

          couleurSecondaire:
            updated.config?.couleurSecondaire ||
            DEFAULT_SECONDARY,

          devise: updated.config?.devise || '',
          langue: updated.config?.langue || '',
          fuseauHoraire:
            updated.config?.fuseauHoraire || '',

          formatDate:
            updated.config?.formatDate || '',

          separateurDecimal:
            updated.config?.separateurDecimal || '',

          separateurMillier:
            updated.config?.separateurMillier || '',

          exerciceDebutMois:
            updated.config?.exerciceDebutMois || '',
        },
      });

      setPreviewPrimary(
        updated.config?.couleurPrincipale ||
          DEFAULT_PRIMARY
      );

      setPreviewSecondary(
        updated.config?.couleurSecondaire ||
          DEFAULT_SECONDARY
      );

      toast.success('Paramètres enregistrés');
    } catch (error) {
      const apiError = error as ApiError;

      toast.error(
        apiError.message ||
          'Erreur lors de la sauvegarde'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Paramètres de l'entreprise
          </h2>
        </div>
      </div>

      {!casaId && <NoCasaWarning />}

      {/* Aperçu des couleurs */}
      <div className="col-span-12 lg:col-span-4 intro-y">
        <div className="box p-5">

          <h3 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
            <Palette className="w-4 h-4 text-theme-1" />
            Aperçu
          </h3>

          <div className="space-y-4">

            <div
              className="rounded-lg p-4 text-white text-sm font-medium text-center"
              style={{
                backgroundColor: previewPrimary,
              }}
            >
              Couleur principale
            </div>

            <div
              className="rounded-lg p-4 text-white text-sm font-medium text-center"
              style={{
                backgroundColor: previewSecondary,
              }}
            >
              Couleur secondaire
            </div>

            <div className="border border-gray-200 rounded-lg p-4">

              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                Aperçu sidebar
              </p>

              <div className="rounded-lg overflow-hidden">

                <div
                  className="p-3 text-white text-xs font-medium"
                  style={{
                    backgroundColor: previewPrimary,
                  }}
                >
                  {casa?.intituleCasa || 'Mon entreprise'}
                </div>

                <div
                  className="p-2 space-y-1"
                  style={{
                    backgroundColor: previewSecondary,
                  }}
                >
                  <div className="h-2 rounded bg-white/20" />
                  <div className="h-2 rounded bg-white/10" />
                  <div className="h-2 rounded bg-white/10" />
                </div>

              </div>
            </div>

            {form.logoUrl && (
              <div className="border border-gray-200 rounded-lg p-3 text-center">

                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Logo
                </p>

                <img
                  src={form.logoUrl}
                  alt="Logo preview"
                  className="max-h-16 mx-auto object-contain"
                  onError={(
                    e: React.SyntheticEvent<HTMLImageElement>
                  ) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />

              </div>
            )}

          </div>
        </div>
      </div>

      {/* Formulaire */}
      <div className="col-span-12 lg:col-span-8 intro-y">

        <form
          onSubmit={handleSave}
          className="box p-5 space-y-5"
        >

          <h3 className="font-medium text-gray-700 flex items-center gap-2">
            <Globe className="w-4 h-4 text-theme-1" />
            Configuration
          </h3>

          {/* Logo */}
          <div>

            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              Logo (URL)
            </label>

            <div className="flex gap-2">

              <input
                className="input flex-1"
                value={form.logoUrl}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    logoUrl: e.target.value,
                  }))
                }
                placeholder="https://exemple.com/logo.png"
              />

            </div>
          </div>

          {/* Couleurs */}
          <div className="grid grid-cols-2 gap-4">

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Couleur principale
              </label>

              <div className="flex gap-2">

                <input
                  type="color"
                  className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5 flex-none"
                  value={form.config.couleurPrincipale}
                  onChange={(e) => {
                    const value = e.target.value;

                    updateConfig(
                      'couleurPrincipale',
                      value
                    );

                    applyPreview(
                      value,
                      form.config.couleurSecondaire
                    );
                  }}
                />

                <input
                  className="input flex-1 font-mono text-xs"
                  value={form.config.couleurPrincipale}
                  onChange={(e) => {
                    const value = e.target.value;

                    updateConfig(
                      'couleurPrincipale',
                      value
                    );

                    applyPreview(
                      value,
                      form.config.couleurSecondaire
                    );
                  }}
                  placeholder="#1C3FAA"
                />

              </div>
            </div>

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Couleur secondaire
              </label>

              <div className="flex gap-2">

                <input
                  type="color"
                  className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5 flex-none"
                  value={form.config.couleurSecondaire}
                  onChange={(e) => {
                    const value = e.target.value;

                    updateConfig(
                      'couleurSecondaire',
                      value
                    );

                    applyPreview(
                      form.config.couleurPrincipale,
                      value
                    );
                  }}
                />

                <input
                  className="input flex-1 font-mono text-xs"
                  value={form.config.couleurSecondaire}
                  onChange={(e) => {
                    const value = e.target.value;

                    updateConfig(
                      'couleurSecondaire',
                      value
                    );

                    applyPreview(
                      form.config.couleurPrincipale,
                      value
                    );
                  }}
                  placeholder="#172E7C"
                />

              </div>
            </div>

          </div>

          <hr className="border-gray-200" />

          <h4 className="font-medium text-gray-700 text-sm">
            Préférences régionales
          </h4>

          {/* Devise / Langue */}
          <div className="grid grid-cols-2 gap-4">

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Devise
              </label>

              <input
                className="input"
                value={form.config.devise}
                onChange={(e) =>
                  updateConfig('devise', e.target.value)
                }
                placeholder="XOF, EUR, USD"
              />

            </div>

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Langue
              </label>

              <select
                className="input"
                value={form.config.langue}
                onChange={(e) =>
                  updateConfig('langue', e.target.value)
                }
              >
                <option value="">Par défaut</option>
                <option value="fr">Français</option>
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="pt">Português</option>
              </select>

            </div>

          </div>

          {/* Fuseau / Date */}
          <div className="grid grid-cols-2 gap-4">

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Fuseau horaire
              </label>

              <select
                className="input"
                value={form.config.fuseauHoraire}
                onChange={(e) =>
                  updateConfig(
                    'fuseauHoraire',
                    e.target.value
                  )
                }
              >
                <option value="">Par défaut</option>
                <option value="Africa/Abidjan">
                  UTC+00:00 - Abidjan
                </option>
                <option value="Africa/Dakar">
                  UTC+00:00 - Dakar
                </option>
                <option value="Africa/Algiers">
                  UTC+01:00 - Alger
                </option>
                <option value="Africa/Lagos">
                  UTC+01:00 - Lagos
                </option>
                <option value="Africa/Kinshasa">
                  UTC+01:00 - Kinshasa
                </option>
                <option value="Africa/Lubumbashi">
                  UTC+02:00 - Lubumbashi
                </option>
                <option value="Africa/Maputo">
                  UTC+02:00 - Maputo
                </option>
                <option value="Africa/Nairobi">
                  UTC+03:00 - Nairobi
                </option>
                <option value="Europe/Paris">
                  UTC+01:00 - Paris
                </option>
                <option value="Europe/London">
                  UTC+00:00 - Londres
                </option>
                <option value="America/New_York">
                  UTC-05:00 - New York
                </option>
              </select>

            </div>

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Format de date
              </label>

              <select
                className="input"
                value={form.config.formatDate}
                onChange={(e) =>
                  updateConfig(
                    'formatDate',
                    e.target.value
                  )
                }
              >
                <option value="">Par défaut</option>
                <option value="dd/MM/yyyy">
                  31/12/2024
                </option>
                <option value="MM/dd/yyyy">
                  12/31/2024
                </option>
                <option value="yyyy-MM-dd">
                  2024-12-31
                </option>
                <option value="dd.MM.yyyy">
                  31.12.2024
                </option>
              </select>

            </div>

          </div>

          {/* Séparateurs */}
          <div className="grid grid-cols-2 gap-4">

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Séparateur décimal
              </label>

              <input
                className="input"
                maxLength={1}
                value={form.config.separateurDecimal}
                onChange={(e) =>
                  updateConfig(
                    'separateurDecimal',
                    e.target.value
                  )
                }
                placeholder=", (virgule)"
              />

            </div>

            <div>

              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                Séparateur milliers
              </label>

              <input
                className="input"
                maxLength={1}
                value={form.config.separateurMillier}
                onChange={(e) =>
                  updateConfig(
                    'separateurMillier',
                    e.target.value
                  )
                }
                placeholder="espace"
              />

            </div>

          </div>

          {/* Exercice fiscal */}
          <div>

            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              Début exercice fiscal
            </label>

            <select
              className="input w-full sm:w-48"
              value={form.config.exerciceDebutMois}
              onChange={(e) =>
                updateConfig(
                  'exerciceDebutMois',
                  e.target.value
                )
              }
            >
              <option value="">
                Par défaut (janvier)
              </option>

              {[
                'Janvier',
                'Février',
                'Mars',
                'Avril',
                'Mai',
                'Juin',
                'Juillet',
                'Août',
                'Septembre',
                'Octobre',
                'Novembre',
                'Décembre',
              ].map((month, index) => (
                <option
                  key={index + 1}
                  value={index + 1}
                >
                  {month}
                </option>
              ))}
            </select>

          </div>

          {/* Bouton */}
          <div className="flex justify-end gap-3 pt-2">

            <button
              type="submit"
              disabled={saving || !casaId}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60 inline-flex items-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Enregistrer
                </>
              )}
            </button>

          </div>

        </form>
      </div>

    </div>
  );
};

export default ParametresEntreprise;