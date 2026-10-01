/* import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Building,
  Users,
  Home,
  Globe,
  Mail,
  Phone,
  Lock,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext.tsx';
import { useEntreprise } from '../../contexts/EntrepriseContext.tsx';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import type { Casa, CasaConfig } from './types/casa';
import { tenantService } from './services/tenantService';

interface CasaForm {
  codeCasa: string;
  intituleCasa: string;
  telCasa: string;
  adresseCasa: string;
  mailCasa: string;
  steWeb: string;
  description: string;
  nif: string;
  rccm: string;
  idNat: string;
  logoUrl: string;
  plan: string;
  config: CasaFormConfig;
}

interface CasaFormConfig {
  fuseauHoraire: string;
  devise: string;
  langue: string;
  couleurPrincipale: string;
  couleurSecondaire: string;
  formatDate: string;
  separateurDecimal: string;
  separateurMillier: string;
  exerciceDebutMois: string;
  utilisateursMax: string;
  stockageMaxOctets: string;
}

interface ConfirmState {
  open: boolean;
  item: Casa | null;
}

interface StatItem {
  icon: React.ElementType;
  color: string;
  label: string;
  value: number;
}

interface ApiError {
  message?: string;
}

const EMPTY_FORM: CasaForm = {
  codeCasa: '',
  intituleCasa: '',
  telCasa: '',
  adresseCasa: '',
  mailCasa: '',
  steWeb: '',
  description: '',
  nif: '',
  rccm: '',
  idNat: '',
  logoUrl: '',
  plan: '',
  config: {
    fuseauHoraire: '',
    devise: '',
    langue: '',
    couleurPrincipale: '',
    couleurSecondaire: '',
    formatDate: '',
    separateurDecimal: '',
    separateurMillier: '',
    exerciceDebutMois: '',
    utilisateursMax: '',
    stockageMaxOctets: '',
  },
};

const Entreprises: React.FC = () => {
  const { isSuperAdmin, hasPermission } = useAuth();
  const { changerEntreprise } = useEntreprise();
  const navigate = useNavigate();

  const [casas, setCasas] = useState<Casa[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editing, setEditing] = useState<Casa | null>(null);
  const [form, setForm] = useState<CasaForm>(EMPTY_FORM);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const [confirm, setConfirm] = useState<ConfirmState>({
    open: false,
    item: null,
  });

  /**
   * Charger les Casas
   
  const loadCasas = async (): Promise<void> => {
    setLoading(true);

    try {
      const data = await tenantService.getAll();

      if (Array.isArray(data)) {
        setCasas(data as Casa[]);
      } else {
        const content = (data as { content?: Casa[] })?.content || [];
        setCasas(content);
      }
    } catch (e) {
      console.error(e);
      setCasas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCasas();
  }, []);

  /**
   * Filtrage
   
  const filtered = casas.filter((casa: Casa) => {
    if (!search) {
      return true;
    }

    const searchValue = search.toLowerCase();

    return (
      casa.intituleCasa
        ?.toLowerCase()
        .includes(searchValue) ||
      casa.codeCasa
        ?.toLowerCase()
        .includes(searchValue) ||
      casa.mailCasa
        ?.toLowerCase()
        .includes(searchValue)
    );
  });

  /**
   * Ouvrir le formulaire de création
  
  const openCreate = (): void => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowForm(true);
  };

  /**
   * Ouvrir le formulaire de modification
   
  const openEdit = (casa: Casa): void => {
    setEditing(casa);

    setForm({
      codeCasa: casa.codeCasa || '',
      intituleCasa: casa.intituleCasa || '',
      telCasa: casa.telCasa || '',
      adresseCasa: casa.adresseCasa || '',
      mailCasa: casa.mailCasa || '',
      steWeb: casa.steWeb || '',
      description: casa.description || '',
      nif: casa.nif || '',
      rccm: casa.rccm || '',
      idNat: casa.idNat || '',
      logoUrl: casa.config?.logo || '',
      plan: casa.plan || '',
      config: {
        fuseauHoraire:
          casa.config?.fuseauHoraire || '',
        devise:
          casa.config?.devise || '',
        langue:
          casa.config?.langue || '',
        couleurPrincipale:
          casa.config?.couleurPrincipale || '',
        couleurSecondaire:
          casa.config?.couleurSecondaire || '',
        formatDate:
          casa.config?.formatDate || '',
        separateurDecimal:
          casa.config?.separateurDecimal || '',
        separateurMillier:
          casa.config?.separateurMillier || '',
        exerciceDebutMois:
          casa.config?.exerciceDebutMois?.toString() || '',
        utilisateursMax:
          casa.config?.utilisateursMax?.toString() || '',
        stockageMaxOctets:
          casa.config?.stockageMaxOctets?.toString() || '',
      },
    });

    setError('');
    setShowForm(true);
  };

  /**
   * Soumission du formulaire
   
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    setSaving(true);
    setError('');

    const payload: Record<string, unknown> = {
      ...form,
      config: {
        ...form.config,
      },
      logoUrl: form.logoUrl || null,
    };

    const config =
      payload.config as Record<string, unknown>;

    if (!payload.plan) {
      delete payload.plan;
    }

    const optionalStringFields = [
      'devise',
      'langue',
      'fuseauHoraire',
      'couleurPrincipale',
      'couleurSecondaire',
      'formatDate',
      'separateurDecimal',
      'separateurMillier',
    ];

    optionalStringFields.forEach((key: string) => {
      if (!config[key]) {
        delete config[key];
      }
    });

    if (!config.exerciceDebutMois) {
      delete config.exerciceDebutMois;
    } else {
      config.exerciceDebutMois = Number(
        config.exerciceDebutMois
      );
    }

    if (!config.utilisateursMax) {
      delete config.utilisateursMax;
    } else {
      config.utilisateursMax = Number(
        config.utilisateursMax
      );
    }

    if (!config.stockageMaxOctets) {
      delete config.stockageMaxOctets;
    } else {
      config.stockageMaxOctets = Number(
        config.stockageMaxOctets
      );
    }

    try {
      if (editing) {
        await tenantService.update(
          editing?.id,
          payload
        );
      } else {
        await tenantService.createCasa(payload);
      }

      setShowForm(false);
      setEditing(null);

      await loadCasas();
    } catch (e) {
      const apiError = e as ApiError;

      setError(
        apiError.message ||
          'Erreur lors de la sauvegarde'
      );
    } finally {
      setSaving(false);
    }
  };

  /**
   * Demande de suppression
   
  const handleDelete = (casa: Casa): void => {
    setConfirm({
      open: true,
      item: casa,
    });
  };

  /**
   * Confirmation de suppression
   
  const handleConfirmDelete = async (): Promise<void> => {
    if (!confirm.item) {
      return;
    }

    try {
      await apiService.deleteCasa(confirm.item.id);
      await loadCasas();
    } catch (e) {
      const apiError = e as ApiError;

      alert(
        apiError.message || 'Erreur suppression'
      );
    } finally {
      setConfirm({
        open: false,
        item: null,
      });
    }
  };

  /**
   * Gérer les utilisateurs d'une entreprise
   
  const handleGererUsers = (casa: Casa): void => {
    changerEntreprise(casa);
    navigate('/utilisateurs');
  };

  /**
   * Mise à jour d'un champ simple
   
  const updateField = (
    field: keyof Omit<CasaForm, 'config'>,
    value: string
  ): void => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /**
   * Mise à jour de la configuration
   
  const updateConfig = (
    field: keyof CasaConfig,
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

  /**
   * Accès réservé au Super Admin
   
  if (!isSuperAdmin()) {
    return (
      <div className="col-span-12 flex items-center justify-center h-64">
        <div className="text-center">
          <Lock className="w-12 h-12 mx-auto text-gray-300 mb-3" />

          <p className="text-gray-500">
            Cette page est réservée au Super Admin.
          </p>
        </div>
      </div>
    );
  }

  const stats: StatItem[] = [
    {
      icon: Home,
      color: 'text-theme-1 bg-theme-36',
      label: 'Total',
      value: casas.length,
    },
    {
      icon: Globe,
      color: 'text-theme-9 bg-theme-18',
      label: 'Avec site web',
      value: casas.filter((casa) => Boolean(casa.steWeb)).length,
    },
    {
      icon: Mail,
      color: 'text-theme-11 bg-theme-14',
      label: 'Avec email',
      value: casas.filter((casa) => Boolean(casa.mailCasa)).length,
    },
    {
      icon: Phone,
      color: 'text-purple-600 bg-purple-100',
      label: 'Avec téléphone',
      value: casas.filter((casa) => Boolean(casa.telCasa)).length,
    },
  ];

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Confirmation suppression }
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'entreprise"
        message={`Êtes-vous sûr de vouloir supprimer l'entreprise "${confirm.item?.intituleCasa}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() =>
          setConfirm({
            open: false,
            item: null,
          })
        }
      />

      {/* Header }
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">

          <h2 className="text-lg font-medium truncate mr-5">
            Gestion des Entreprises
          </h2>

          <button
            onClick={openCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle entreprise
          </button>

        </div>
      </div>

      {/* Statistiques 
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <div
            key={index}
            className="col-span-12 sm:col-span-6 xl:col-span-3 intro-y"
          >
            <div className="report-box zoom-in">
              <div className="box p-5">

                <div className="flex">
                  <Icon
                    className={`report-box__icon ${stat.color}`}
                  />
                </div>

                <div className="text-3xl font-bold leading-8 mt-6">
                  {stat.value}
                </div>

                <div className="text-base text-gray-500 mt-1">
                  {stat.label}
                </div>

              </div>
            </div>
          </div>
        );
      })}

      {/* Tableau }
      <div className="col-span-12 intro-y">
        <div className="box overflow-hidden">

          <div className="flex items-center gap-3 p-5 border-b border-gray-100">

            <h3 className="font-medium text-gray-700 mr-auto">
              Liste des entreprises
            </h3>

            <input
              type="text"
              className="input w-52"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          <div className="overflow-x-auto">

            <table className="table table-report w-full">

              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Code</th>
                  <th>NIF</th>
                  <th>Plan</th>
                  <th>Statut</th>
                  <th>Email</th>
                  <th className="text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-10"
                    >
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1 mx-auto"></div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-10 text-gray-400"
                    >
                      Aucune entreprise trouvée
                    </td>
                  </tr>
                ) : (
                  filtered.map((casa) => (
                    <tr
                      key={casa.id}
                      className="intro-x"
                    >

                      {/* Entreprise }
                      <td>
                        <div className="flex items-center">

                          <div className="w-9 h-9 rounded-full bg-theme-1 flex items-center justify-center text-white font-bold mr-3 flex-none">
                            {(casa.intituleCasa || '?')
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <span className="font-medium text-gray-800">
                            {casa.intituleCasa || '—'}
                          </span>

                        </div>
                      </td>

                      {/* Code }
                      <td className="text-gray-600">
                        {casa.codeCasa || '—'}
                      </td>

                      {/* NIF }
                      <td className="text-gray-600">
                        {casa.nif || '—'}
                      </td>

                      {/* Plan }
                      <td className="text-gray-600">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-theme-1 bg-opacity-10 text-theme-1">
                          {casa.plan || 'Essai'}
                        </span>
                      </td>

                      {/* Statut }
                      <td className="text-gray-600">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            casa.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-700'
                              : casa.status === 'ESSAI'
                              ? 'bg-blue-100 text-blue-700'
                              : casa.status === 'SUSPENDU'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {casa.status || '—'}
                        </span>
                      </td>

                      {/* Email }
                      <td className="text-gray-600">
                        {casa.mailCasa || '—'}
                      </td>

                      {/* Actions }
                      <td>
                        <div className="flex items-center justify-center gap-2">

                          {(hasPermission('USER_READ') ||
                            isSuperAdmin()) && (
                            <button
                              onClick={() =>
                                handleGererUsers(casa)
                              }
                              title="Gérer les utilisateurs"
                              className="button button--sm text-purple-600 border border-purple-400 hover:bg-purple-500 hover:text-white"
                            >
                              <Users className="w-3.5 h-3.5 mr-1" />
                              Users
                            </button>
                          )}

                          {(hasPermission('CASA_UPDATE') ||
                            isSuperAdmin()) && (
                            <button
                              onClick={() =>
                                openEdit(casa)
                              }
                              className="button button--sm text-theme-1 border border-theme-1 hover:bg-theme-1 hover:text-white"
                            >
                              <Edit2 className="w-3.5 h-3.5 mr-1" />
                              Modifier
                            </button>
                          )}

                          {(hasPermission('CASA_DELETE') ||
                            isSuperAdmin()) && (
                            <button
                              onClick={() =>
                                handleDelete(casa)
                              }
                              className="button button--sm text-red-500 border border-red-400 hover:bg-red-500 hover:text-white"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Supprimer
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        </div>
      </div>

      {/* Modal }
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">

          <div
            className="absolute inset-0 bg-black bg-opacity-40"
            onClick={() => setShowForm(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto intro-y">

            {/* Modal header }
            <div className="flex items-center justify-between p-6 border-b border-gray-100">

              <h3 className="text-lg font-medium text-gray-800 flex items-center gap-2">
                <Building className="w-5 h-5 text-theme-1" />

                {editing
                  ? "Modifier l'entreprise"
                  : 'Nouvelle entreprise'}
              </h3>

              <button
                onClick={() =>
                  setShowForm(false)
                }
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

            </div>

            {/* Formulaire }
            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
            >

              {/* Erreur }
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Informations générales }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Intitulé{' '}
                    <span className="text-theme-6">
                      *
                    </span>
                  </label>

                  <input
                    className="input"
                    value={form.intituleCasa}
                    onChange={(e) =>
                      updateField(
                        'intituleCasa',
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Code
                  </label>

                  <input
                    className="input"
                    value={form.codeCasa}
                    onChange={(e) =>
                      updateField(
                        'codeCasa',
                        e.target.value
                      )
                    }
                    placeholder="ex: ENT001"
                  />
                </div>

              </div>

              {/* Téléphone / Email }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Téléphone
                  </label>

                  <input
                    className="input"
                    value={form.telCasa}
                    onChange={(e) =>
                      updateField(
                        'telCasa',
                        e.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Email
                  </label>

                  <input
                    type="email"
                    className="input"
                    value={form.mailCasa}
                    onChange={(e) =>
                      updateField(
                        'mailCasa',
                        e.target.value
                      )
                    }
                  />
                </div>

              </div>

              {/* Adresse }
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Adresse
                </label>

                <input
                  className="input"
                  value={form.adresseCasa}
                  onChange={(e) =>
                    updateField(
                      'adresseCasa',
                      e.target.value
                    )
                  }
                />
              </div>

              {/* Site web }
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Site web
                </label>

                <input
                  type="url"
                  className="input"
                  value={form.steWeb}
                  onChange={(e) =>
                    updateField(
                      'steWeb',
                      e.target.value
                    )
                  }
                  placeholder="https://..."
                />
              </div>

              {/* Description }
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Description
                </label>

                <textarea
                  className="input"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    updateField(
                      'description',
                      e.target.value
                    )
                  }
                />
              </div>

              <hr className="border-gray-200" />

              <h4 className="font-medium text-gray-700 text-sm">
                Informations légales
              </h4>

              {/* Informations légales }
              <div className="grid grid-cols-3 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    NIF
                  </label>

                  <input
                    className="input"
                    value={form.nif}
                    onChange={(e) =>
                      updateField(
                        'nif',
                        e.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    RCCM
                  </label>

                  <input
                    className="input"
                    value={form.rccm}
                    onChange={(e) =>
                      updateField(
                        'rccm',
                        e.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    ID National
                  </label>

                  <input
                    className="input"
                    value={form.idNat}
                    onChange={(e) =>
                      updateField(
                        'idNat',
                        e.target.value
                      )
                    }
                  />
                </div>

              </div>

              <hr className="border-gray-200" />

              <h4 className="font-medium text-gray-700 text-sm">
                Configuration
              </h4>

              {/* Plan / Devise }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Plan
                  </label>

                  <select
                    className="input"
                    value={form.plan}
                    onChange={(e) =>
                      updateField(
                        'plan',
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Essai (14 jours)
                    </option>
                    <option value="FREE">
                      Gratuit
                    </option>
                    <option value="STARTER">
                      Starter
                    </option>
                    <option value="PRO">
                      Professionnel
                    </option>
                    <option value="ENTERPRISE">
                      Entreprise
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Devise
                  </label>

                  <input
                    className="input"
                    value={form.config.devise}
                    onChange={(e) =>
                      updateConfig(
                        'devise',
                        e.target.value
                      )
                    }
                    placeholder="ex: XOF, EUR, USD"
                  />
                </div>

              </div>

              {/* Langue / Fuseau }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Langue
                  </label>

                  <select
                    className="input"
                    value={form.config.langue}
                    onChange={(e) =>
                      updateConfig(
                        'langue',
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Sélectionner
                    </option>
                    <option value="fr">
                      Français
                    </option>
                    <option value="en">
                      English
                    </option>
                    <option value="es">
                      Español
                    </option>
                    <option value="pt">
                      Português
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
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
                    <option value="">
                      Sélectionner
                    </option>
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

              </div>

              <hr className="border-gray-200" />

              <h4 className="font-medium text-gray-700 text-sm">
                Personnalisation
              </h4>

              {/* Logo }
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Logo (URL)
                </label>

                <input
                  className="input"
                  value={form.logoUrl}
                  onChange={(e) =>
                    updateField(
                      'logoUrl',
                      e.target.value
                    )
                  }
                  placeholder="https://exemple.com/logo.png"
                />
              </div>

              {/* Couleurs }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Couleur principale
                  </label>

                  <div className="flex gap-2">

                    <input
                      type="color"
                      className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                      value={
                        form.config.couleurPrincipale ||
                        '#1C3FAA'
                      }
                      onChange={(e) =>
                        updateConfig(
                          'couleurPrincipale',
                          e.target.value
                        )
                      }
                    />

                    <input
                      className="input flex-1"
                      value={
                        form.config.couleurPrincipale
                      }
                      onChange={(e) =>
                        updateConfig(
                          'couleurPrincipale',
                          e.target.value
                        )
                      }
                      placeholder="#1C3FAA"
                    />

                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Couleur secondaire
                  </label>

                  <div className="flex gap-2">

                    <input
                      type="color"
                      className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                      value={
                        form.config.couleurSecondaire ||
                        '#172E7C'
                      }
                      onChange={(e) =>
                        updateConfig(
                          'couleurSecondaire',
                          e.target.value
                        )
                      }
                    />

                    <input
                      className="input flex-1"
                      value={
                        form.config.couleurSecondaire
                      }
                      onChange={(e) =>
                        updateConfig(
                          'couleurSecondaire',
                          e.target.value
                        )
                      }
                      placeholder="#172E7C"
                    />

                  </div>
                </div>

              </div>

              {/* Format date / début exercice }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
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
                    <option value="">
                      Par défaut
                    </option>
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

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Début exercice (mois)
                  </label>

                  <input
                    type="number"
                    min="1"
                    max="12"
                    className="input"
                    value={
                      form.config.exerciceDebutMois
                    }
                    onChange={(e) =>
                      updateConfig(
                        'exerciceDebutMois',
                        e.target.value
                      )
                    }
                    placeholder="1 (janvier)"
                  />
                </div>

              </div>

              {/* Séparateurs }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Séparateur décimal
                  </label>

                  <input
                    className="input"
                    value={
                      form.config.separateurDecimal
                    }
                    maxLength={1}
                    onChange={(e) =>
                      updateConfig(
                        'separateurDecimal',
                        e.target.value
                      )
                    }
                    placeholder="ex: , ou ."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Séparateur milliers
                  </label>

                  <input
                    className="input"
                    value={
                      form.config.separateurMillier
                    }
                    maxLength={1}
                    onChange={(e) =>
                      updateConfig(
                        'separateurMillier',
                        e.target.value
                      )
                    }
                    placeholder="ex: espace ou ."
                  />
                </div>

              </div>

              <hr className="border-gray-200" />

              <h4 className="font-medium text-gray-700 text-sm">
                Limites
              </h4>

              {/* Limites }
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Utilisateurs max
                  </label>

                  <input
                    type="number"
                    min="1"
                    className="input"
                    value={
                      form.config.utilisateursMax
                    }
                    onChange={(e) =>
                      updateConfig(
                        'utilisateursMax',
                        e.target.value
                      )
                    }
                    placeholder="Illimité"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Stockage max (octets)
                  </label>

                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={
                      form.config.stockageMaxOctets
                    }
                    onChange={(e) =>
                      updateConfig(
                        'stockageMaxOctets',
                        e.target.value
                      )
                    }
                    placeholder="Illimité"
                  />
                </div>

              </div>

              {/* Boutons }
              <div className="flex justify-end gap-3 pt-2">

                <button
                  type="button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60"
                >
                  {saving
                    ? 'Enregistrement...'
                    : editing
                    ? 'Mettre à jour'
                    : 'Créer'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Entreprises; */