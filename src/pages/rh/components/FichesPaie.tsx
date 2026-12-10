import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import fichePaieService from '../services/fichePaieService';
import employeService from '../services/employeService';
import type {
  EmployeDTO,
  FichePaieCreateRequest,
  FichePaieDTO,
  FichePaieUpdateRequest,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface FichePaieFormData {
  id?: number;
  employeId: number;
  mois: string;
  annee: string;
  salaireBase: string;
  primes: string;
  retenues: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const FichesPaie: React.FC = () => {
  const toast = useToast();

  const [fiches, setFiches] = useState<FichePaieDTO[]>([]);
  const [employes, setEmployes] = useState<EmployeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingEmployes, setLoadingEmployes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FichePaieFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: FichePaieDTO | null;
  }>({ open: false, item: null });

  const now = useMemo(() => new Date(), []);
  const currentMois = now.getMonth() + 1;
  const currentAnnee = now.getFullYear();

  const loadFiches = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await fichePaieService.findAll();
      setFiches(data || []);
    } catch (error) {
      console.error('Erreur chargement fiches de paie:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les fiches de paie'));
      setFiches([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadEmployes = useCallback(async (): Promise<void> => {
    setLoadingEmployes(true);
    try {
      const data = await employeService.findAll();
      setEmployes(data || []);
    } catch (error) {
      console.error('Erreur chargement employés:', error);
      setEmployes([]);
    } finally {
      setLoadingEmployes(false);
    }
  }, []);

  useEffect(() => {
    loadFiches();
    loadEmployes();
  }, [loadFiches, loadEmployes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((fiche: FichePaieDTO): void => {
    setEditing({
      id: fiche.id,
      employeId: fiche.employeId ?? fiche.employe?.id ?? 0,
      mois: fiche.mois !== undefined ? String(fiche.mois) : '',
      annee: fiche.annee !== undefined ? String(fiche.annee) : '',
      salaireBase:
        fiche.salaireBase !== undefined && fiche.salaireBase !== null
          ? String(fiche.salaireBase)
          : '',
      primes: fiche.totalPrimes != null ? String(fiche.totalPrimes) : '',
      retenues: fiche.totalRetenues != null ? String(fiche.totalRetenues) : '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((fiche: FichePaieDTO): void => {
    setConfirm({ open: true, item: fiche });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await fichePaieService.delete(confirm.item.id);
      toast.success('Fiche de paie supprimée');
      await loadFiches();
    } catch (error) {
      console.error('Erreur suppression fiche de paie:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadFiches, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const mois = Number(data.mois ?? currentMois);
      const annee = Number(data.annee ?? currentAnnee);
      const salaireBase = Number(data.salaireBase ?? 0);
      const primes = Number(data.primes ?? 0);
      const retenues = Number(data.retenues ?? 0);

      try {
        setSubmitting(true);
        // Même format pour créer et modifier (FichePaieCreateRequest.java) ;
        // en modification, primes et retenues remplacent les lignes existantes.
        const employeId = Number(data.employeId ?? editing?.employeId ?? 0);
        if (!employeId) {
          toast.error('Sélectionnez un employé');
          return;
        }
        const request: FichePaieCreateRequest = {
          employeId,
          mois: mois || 1,
          annee: annee || currentAnnee,
          // Vide : le backend reprend le salaire de base de l'employé.
          salaireBase: salaireBase > 0 ? salaireBase : undefined,
          primes:
            primes > 0
              ? [{ typePrime: 'AUTRE', libelle: 'Primes', montant: primes }]
              : [],
          retenues:
            retenues > 0
              ? [{
                  typePrime: 'AUTRE',
                  typeRetenue: 'AUTRE',
                  libelle: 'Retenues',
                  montant: retenues,
                }]
              : [],
        };
        if (editing?.id) {
          await fichePaieService.update(editing.id, request);
          toast.success('Fiche de paie mise à jour');
        } else {
          await fichePaieService.create(request);
          toast.success('Fiche de paie générée (salaire net calculé)');
        }
        setShowForm(false);
        setEditing(null);
        await loadFiches();
      } catch (error) {
        console.error('Erreur enregistrement fiche de paie:', error);
        toast.error(getApiErrorMessage(error, 'Erreur : une fiche existe peut-être déjà pour cet employé sur cette période'));
      } finally {
        setSubmitting(false);
      }
    },
    [currentAnnee, currentMois, editing?.id, editing?.employeId, loadFiches, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  interface CustomRenderProps {
    value: unknown;
    onChange: (value: unknown) => void;
  }

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'employeId',
        label: 'Employé',
        type: 'custom',
        required: true,
        render: (props: CustomRenderProps) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingEmployes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingEmployes
                ? 'Chargement...'
                : employes.length === 0
                  ? 'Aucun employé disponible'
                  : '-- Sélectionner un employé --'}
            </option>
            {employes.map((e) => (
              <option key={e.id} value={e.id}>
                {e.matricule ?? `#${e.id}`} — {e.nom ?? ''} {e.prenom ?? ''}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'mois',
        label: 'Mois (1-12)',
        type: 'number',
        required: false,
        placeholder: String(currentMois),
      },
      {
        name: 'annee',
        label: 'Année',
        type: 'number',
        required: false,
        placeholder: String(currentAnnee),
      },
      {
        name: 'salaireBase',
        label: 'Salaire de base',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'primes',
        label: 'Primes',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'retenues',
        label: 'Retenues',
        type: 'number',
        required: false,
        placeholder: '0',
      },
    ],
    [currentAnnee, currentMois, editing?.id, employes, loadingEmployes]
  );

  const columns: Column<FichePaieDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'employe',
        title: 'Employé',
        width: '220px',
        render: (_: unknown, item: FichePaieDTO) =>
          item.nomCompletEmploye
            ? `${item.matriculeEmploye ?? ''} — ${item.nomCompletEmploye}`
            : item.employe
              ? `${item.employe.matricule ?? ''} — ${item.employe.nom ?? ''} ${item.employe.prenom ?? ''}`
              : '-',
      },
      {
        key: 'periode',
        title: 'Période',
        width: '130px',
        render: (_: unknown, item: FichePaieDTO) =>
          item.mois && item.annee ? `${item.mois}/${item.annee}` : '-',
      },
      {
        key: 'salaireBase',
        title: 'Salaire de base',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'primes',
        title: 'Primes',
        width: '110px',
        // Le backend renvoie la liste des lignes et le total « totalPrimes ».
        render: (_: unknown, item: FichePaieDTO) =>
          usdCurrency(item.totalPrimes ?? item.primes),
      },
      {
        key: 'retenues',
        title: 'Retenues',
        width: '110px',
        render: (_: unknown, item: FichePaieDTO) =>
          usdCurrency(item.totalRetenues ?? item.retenues),
      },
      {
        key: 'salaireNet',
        title: 'Salaire net',
        width: '140px',
        render: (value: unknown) => (
          <span className="font-medium">{usdCurrency(value)}</span>
        ),
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '110px',
        render: (_: unknown, item: FichePaieDTO) => item.statutLabel ?? item.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Fiches de paie</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle fiche</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={
              editing ? 'Modifier la fiche de paie' : 'Générer une fiche de paie'
            }
            fields={formFields}
            initialData={
              (editing || {
                employeId: 0,
                mois: '',
                annee: '',
                salaireBase: '',
                primes: '',
                retenues: '',
              }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Générer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la fiche de paie"
        message="Êtes-vous sûr de vouloir supprimer cette fiche de paie ? Cette action est irréversible."
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={fiches}
          columns={columns}
          loading={loading}
          title="Historique des fiches de paie"
          // Modifiable et supprimable tant que la fiche est en brouillon
          onEdit={handleEdit}
          canEdit={(f) => (f.statut ?? 'BROUILLON') === 'BROUILLON'}
          onDelete={handleDelete}
          canDelete={(f) => (f.statut ?? 'BROUILLON') === 'BROUILLON'}
          searchable={true}
          searchPlaceholder="Rechercher une fiche..."
          emptyMessage="Aucune fiche de paie trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default FichesPaie;