import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Copy, Star, Power, X } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import planService from '../services/planService';
import {
  MODULES_ABONNEMENT,
  TYPE_PLAN_LABELS,
  TYPE_PLAN_OPTIONS,
  type PlanCreateRequest,
  type PlanDTO,
  type TypePlanType,
} from '../types/abonnement';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface PlanFormData {
  id?: number;
  typePlan: TypePlanType;
  nom: string;
  description: string;
  devise: string;
  prixMensuel: string;
  prixAnnuel: string;
  maxUtilisateurs: string;
  maxStockageGo: string;
  maxEnregistrements: string;
  joursEssai: string;
  ordre: string;
  essaiDisponible: boolean;
  populaire: boolean;
  modulesInclus: string[];
  fonctionnalites: { cle: string; valeur: string }[];
}

const EMPTY_FORM: PlanFormData = {
  typePlan: 'TRIAL',
  nom: '',
  description: '',
  devise: 'XOF',
  prixMensuel: '',
  prixAnnuel: '',
  maxUtilisateurs: '1',
  maxStockageGo: '1',
  maxEnregistrements: '100',
  joursEssai: '14',
  ordre: '0',
  essaiDisponible: true,
  populaire: false,
  modulesInclus: [],
  fonctionnalites: [{ cle: '', valeur: '' }],
};

const typeBadge = (type: TypePlanType): string => {
  switch (type) {
    case 'TRIAL':
      return 'bg-gray-100 text-gray-700';
    case 'STARTER':
      return 'bg-blue-100 text-blue-700';
    case 'STANDARD':
      return 'bg-purple-100 text-purple-700';
    case 'PREMIUM':
      return 'bg-indigo-100 text-indigo-700';
    case 'ENTREPRISE':
      return 'bg-yellow-100 text-yellow-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const Plans: React.FC = () => {
  const toast = useToast();

  const [plans, setPlans] = useState<PlanDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PlanFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; item: PlanDTO | null }>({
    open: false,
    item: null,
  });

  const loadPlans = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await planService.findAll();
      setPlans(data || []);
    } catch (error) {
      console.error('Erreur chargement plans:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les plans'));
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((plan: PlanDTO): void => {
    setEditing({
      id: plan.id,
      typePlan: plan.typePlan ?? 'TRIAL',
      nom: plan.nom ?? '',
      description: plan.description ?? '',
      devise: plan.devise ?? 'XOF',
      prixMensuel:
        plan.prixMensuel !== undefined && plan.prixMensuel !== null
          ? String(plan.prixMensuel)
          : '',
      prixAnnuel:
        plan.prixAnnuel !== undefined && plan.prixAnnuel !== null
          ? String(plan.prixAnnuel)
          : '',
      maxUtilisateurs: plan.maxUtilisateurs != null ? String(plan.maxUtilisateurs) : '',
      maxStockageGo: plan.maxStockageGo != null ? String(plan.maxStockageGo) : '',
      maxEnregistrements:
        plan.maxEnregistrements != null ? String(plan.maxEnregistrements) : '',
      joursEssai: plan.joursEssai != null ? String(plan.joursEssai) : '',
      ordre: plan.ordre != null ? String(plan.ordre) : '',
      essaiDisponible: !!plan.essaiDisponible,
      populaire: !!plan.populaire,
      modulesInclus: plan.modulesInclus ? [...plan.modulesInclus] : [],
      fonctionnalites: plan.fonctionnalites
        ? Object.entries(plan.fonctionnalites).map(([cle, valeur]) => ({
            cle,
            valeur,
          }))
        : [{ cle: '', valeur: '' }],
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((plan: PlanDTO): void => {
    setConfirm({ open: true, item: plan });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await planService.delete(confirm.item.id);
      toast.success('Plan supprimé');
      await loadPlans();
    } catch (error) {
      console.error('Erreur suppression plan:', error);
      toast.error(getApiErrorMessage(error, "Erreur lors de la suppression (le plan peut avoir des abonnés actifs)"));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadPlans, toast]);

  const handleToggleActif = useCallback(
    async (plan: PlanDTO): Promise<void> => {
      try {
        if (plan.actif) {
          await planService.desactiver(plan.id);
          toast.success('Plan désactivé');
        } else {
          await planService.activer(plan.id);
          toast.success('Plan activé');
        }
        await loadPlans();
      } catch (error) {
        console.error('Erreur activation plan:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors du changement de statut'));
      }
    },
    [loadPlans, toast]
  );

  const handleTogglePopulaire = useCallback(
    async (plan: PlanDTO): Promise<void> => {
      try {
        await planService.togglePopulaire(plan.id);
        await loadPlans();
      } catch (error) {
        console.error('Erreur toggle populaire:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors du changement de statut populaire'));
      }
    },
    [loadPlans, toast]
  );

  const handleDupliquer = useCallback(
    async (plan: PlanDTO): Promise<void> => {
      try {
        await planService.dupliquer(plan.id, {
          nouveauNom: `${plan.nom} (copie)`,
          nouveauType: plan.typePlan ?? 'TRIAL',
        });
        toast.success('Plan dupliqué');
        await loadPlans();
      } catch (error) {
        console.error('Erreur duplication plan:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de la duplication'));
      }
    },
    [loadPlans, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nom = typeof data.nom === 'string' ? data.nom.trim() : '';
      if (!nom) {
        toast.error('Le nom du plan est obligatoire');
        return;
      }

      const toNumber = (v: unknown): number | undefined => {
        if (v === '' || v === undefined || v === null) {
          return undefined;
        }
        const n = Number(v);
        return Number.isNaN(n) ? undefined : n;
      };

      const typePlan = (data.typePlan as TypePlanType) || 'TRIAL';
      const modulesInclus = Array.isArray(data.modulesInclus)
        ? (data.modulesInclus as string[])
        : [];
      const fonctionnalites = Array.isArray(data.fonctionnalites)
        ? (data.fonctionnalites as { cle: string; valeur: string }[]).reduce<Record<string, string>>(
            (acc, f) => {
              if (f.cle) {
                acc[f.cle] = f.valeur;
              }
              return acc;
            },
            {}
          )
        : undefined;

      try {
        setSubmitting(true);
        if (editing?.id) {
          await planService.update(editing.id, {
            nom,
            description: typeof data.description === 'string' ? data.description : undefined,
            devise: typeof data.devise === 'string' && data.devise ? data.devise : undefined,
            prixMensuel: toNumber(data.prixMensuel),
            prixAnnuel: toNumber(data.prixAnnuel),
            maxUtilisateurs: toNumber(data.maxUtilisateurs),
            maxStockageGo: toNumber(data.maxStockageGo),
            maxEnregistrements: toNumber(data.maxEnregistrements),
            joursEssai: toNumber(data.joursEssai),
            ordre: toNumber(data.ordre),
            essaiDisponible: !!data.essaiDisponible,
            populaire: !!data.populaire,
            modulesInclus,
            fonctionnalites,
          });
          toast.success('Plan mis à jour');
        } else {
          const request: PlanCreateRequest = {
            typePlan,
            nom,
            description: typeof data.description === 'string' ? data.description : undefined,
            prixMensuel: toNumber(data.prixMensuel),
            prixAnnuel: toNumber(data.prixAnnuel),
            maxUtilisateurs: toNumber(data.maxUtilisateurs),
            maxStockageGo: toNumber(data.maxStockageGo),
            maxEnregistrements: toNumber(data.maxEnregistrements),
            joursEssai: toNumber(data.joursEssai),
            ordre: toNumber(data.ordre),
            essaiDisponible: !!data.essaiDisponible,
            populaire: !!data.populaire,
            modulesInclus,
            fonctionnalites,
          };
          await planService.create(request);
          toast.success('Plan créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadPlans();
      } catch (error) {
        console.error('Erreur enregistrement plan:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadPlans, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'typePlan',
        label: 'Type de plan',
        type: 'select',
        required: true,
        disabled: !!editing?.id,
        options: TYPE_PLAN_OPTIONS,
      },
      { name: 'nom', label: 'Nom du plan', type: 'text', required: true, placeholder: 'Ex : Pro' },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Décrivez ce plan...',
        fullWidth: true,
      },
      ...(editing?.id
        ? [{ name: 'devise', label: 'Devise', type: 'text' as const, required: true, placeholder: 'XOF' }]
        : []),
      { name: 'prixMensuel', label: 'Prix mensuel', type: 'number', placeholder: '0.00' },
      { name: 'prixAnnuel', label: 'Prix annuel', type: 'number', placeholder: '0.00' },
      { name: 'maxUtilisateurs', label: 'Max utilisateurs', type: 'number', required: true },
      { name: 'maxStockageGo', label: 'Stockage max (Go)', type: 'number', required: true },
      { name: 'maxEnregistrements', label: 'Max enregistrements', type: 'number' },
      { name: 'joursEssai', label: "Jours d'essai", type: 'number' },
      { name: 'ordre', label: "Ordre d'affichage", type: 'number' },
      { name: 'essaiDisponible', label: 'Essai disponible', type: 'checkbox' },
      { name: 'populaire', label: 'Marquer comme populaire', type: 'checkbox' },
      {
        name: 'modulesInclus',
        label: 'Modules inclus',
        type: 'custom',
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => {
          const selected = Array.isArray(props.value)
            ? (props.value as string[])
            : [];
          const toggleModule = (mod: string): void => {
            const next = selected.includes(mod)
              ? selected.filter((m) => m !== mod)
              : [...selected, mod];
            props.onChange(next);
          };
          return (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {MODULES_ABONNEMENT.map((mod) => (
                <label
                  key={mod.value}
                  className="flex items-center gap-2 p-2 border border-slate-200 rounded cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(mod.value)}
                    onChange={() => toggleModule(mod.value)}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm">{mod.label}</span>
                </label>
              ))}
            </div>
          );
        },
      },
      {
        name: 'fonctionnalites',
        label: 'Fonctionnalités (clé = valeur)',
        type: 'custom',
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => {
          const rows = Array.isArray(props.value)
            ? (props.value as { cle: string; valeur: string }[])
            : [{ cle: '', valeur: '' }];
          const updateRow = (index: number, patch: Partial<{ cle: string; valeur: string }>): void => {
            const next = rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
            props.onChange(next);
          };
          return (
            <div className="space-y-2">
              {rows.map((row, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Clé"
                    value={row.cle}
                    onChange={(e) => updateRow(i, { cle: e.target.value })}
                    className="input w-1/3"
                  />
                  <input
                    type="text"
                    placeholder="Valeur"
                    value={row.valeur}
                    onChange={(e) => updateRow(i, { valeur: e.target.value })}
                    className="input w-2/3"
                  />
                  <button
                    type="button"
                    onClick={() => props.onChange(rows.filter((_, j) => j !== i))}
                    className="p-2 text-red-500 hover:bg-red-50 rounded flex-none"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => props.onChange([...rows, { cle: '', valeur: '' }])}
                className="text-sm text-theme-1 hover:underline"
              >
                + Ajouter une fonctionnalité
              </button>
            </div>
          );
        },
      },
    ],
    [editing?.id]
  );

  const columns: Column<PlanDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'typePlan',
        title: 'Type',
        width: '120px',
        render: (value: unknown) => {
          const type = value as TypePlanType;
          return (
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${typeBadge(type)}`}>
              {TYPE_PLAN_LABELS[type] ?? String(value ?? '-')}
            </span>
          );
        },
      },
      { key: 'nom', title: 'Nom', width: '170px' },
      {
        key: 'prixMensuel',
        title: 'Prix/mois',
        width: '100px',
        render: (value: unknown, item: { devise?: string }) =>
          value !== undefined && value !== null ? `${value} ${item.devise || 'XOF'}` : '-',
      },
      {
        key: 'prixAnnuel',
        title: 'Prix/an',
        width: '100px',
        render: (value: unknown, item: { devise?: string }) =>
          value !== undefined && value !== null ? `${value} ${item.devise || 'XOF'}` : '-',
      },
      {
        key: 'maxUtilisateurs',
        title: 'Utilisateurs',
        width: '110px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'actif',
        title: 'Actif',
        width: '80px',
        render: (value: unknown) => (
          <span
            className={`px-2 py-1 text-xs rounded-full font-medium ${
              value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {value ? 'Oui' : 'Non'}
          </span>
        ),
      },
      {
        key: 'populaire',
        title: 'Populaire',
        width: '90px',
        render: (value: unknown) =>
          value ? (
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          ) : (
            <span className="text-slate-300">-</span>
          ),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Plans tarifaires</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau plan</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le plan' : 'Créer un plan'}
            fields={formFields}
            initialData={(editing || EMPTY_FORM) as unknown as Record<string, unknown>}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Créer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le plan"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nom}" ? Le plan sera masqué (soft delete) et ne pourra plus servir aux nouvelles souscriptions.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={plans}
          columns={columns}
          loading={loading}
          title="Liste des plans"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(plan) => (
            <div className="flex gap-1 flex-none items-center">
              <button
                type="button"
                onClick={() => handleToggleActif(plan)}
                className="p-1 hover:bg-gray-100 rounded"
                title={plan.actif ? 'Désactiver' : 'Activer'}
              >
                <Power className={`w-4 h-4 ${plan.actif ? 'text-green-500' : 'text-gray-400'}`} />
              </button>
              <button
                type="button"
                onClick={() => handleTogglePopulaire(plan)}
                className="p-1 hover:bg-gray-100 rounded"
                title="Marquer / démarquer comme populaire"
              >
                <Star
                  className={`w-4 h-4 ${plan.populaire ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`}
                />
              </button>
              <button
                type="button"
                onClick={() => handleDupliquer(plan)}
                className="p-1 hover:bg-gray-100 rounded"
                title="Dupliquer"
              >
                <Copy className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          )}
          searchable={true}
          searchPlaceholder="Rechercher un plan..."
          emptyMessage="Aucun plan trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Plans;