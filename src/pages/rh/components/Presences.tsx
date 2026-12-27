import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import presenceService from '../services/presenceService';
import employeService from '../services/employeService';
import {
  STATUT_PRESENCE_OPTIONS,
  type EmployeDTO,
  type PresenceDTO,
  type PresenceRequest,
  type StatutPresenceType,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface PresenceFormData {
  id?: number;
  employeId: number;
  date: string;
  heureArrivee: string;
  heureDepart: string;
  statut: StatutPresenceType;
  notes?: string;
}

const formatDate = (value: unknown): string => {
  const raw = typeof value === 'string' ? value : '';
  const d = raw.slice(0, 10);
  if (d) {
    const dt = new Date(`${d}T00:00:00`);
    return isNaN(dt.getTime()) ? '-' : dt.toLocaleDateString('fr-FR');
  }
  return '-';
};

const formatHeure = (value: unknown): string => {
  const raw = typeof value === 'string' ? value : '';
  return raw.slice(0, 5) || '-';
};

const Presences: React.FC = () => {
  const toast = useToast();

  const [presences, setPresences] = useState<PresenceDTO[]>([]);
  const [employes, setEmployes] = useState<EmployeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingEmployes, setLoadingEmployes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PresenceFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: PresenceDTO | null;
  }>({ open: false, item: null });

  const loadPresences = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await presenceService.findAll();
      setPresences(data || []);
    } catch (error) {
      console.error('Erreur chargement présences:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les présences'));
      setPresences([]);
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
    loadPresences();
    loadEmployes();
  }, [loadPresences, loadEmployes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((presence: PresenceDTO): void => {
    setEditing({
      id: presence.id,
      employeId: presence.employeId ?? 0,
      date: presence.date ?? '',
      heureArrivee: presence.heureArrivee ?? '',
      heureDepart: presence.heureDepart ?? '',
      statut: presence.statut ?? 'PRESENT',
      notes: presence.notes ?? undefined,
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((presence: PresenceDTO): void => {
    setConfirm({ open: true, item: presence });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await presenceService.delete(confirm.item.id);
      toast.success('Présence supprimée');
      await loadPresences();
    } catch (error) {
      console.error('Erreur suppression présence:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadPresences, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const employeId = Number(data.employeId ?? 0);
      const date = typeof data.date === 'string' ? data.date.trim() : '';

      if (!editing?.id && !employeId) {
        toast.error('Sélectionnez un employé');
        return;
      }
      if (!date) {
        toast.error('La date est obligatoire');
        return;
      }

      const request: PresenceRequest = {
        employeId: employeId || editing?.employeId,
        statut: (data.statut as StatutPresenceType) || 'PRESENT',
        notes: editing?.notes,
        date,
        heureArrivee:
          typeof data.heureArrivee === 'string' && data.heureArrivee
            ? data.heureArrivee
            : undefined,
        heureDepart:
          typeof data.heureDepart === 'string' && data.heureDepart
            ? data.heureDepart
            : undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await presenceService.update(editing.id, request);
          toast.success('Présence mise à jour');
        } else {
          await presenceService.create(request);
          toast.success('Présence enregistrée');
        }
        setShowForm(false);
        setEditing(null);
        await loadPresences();
      } catch (error) {
        console.error('Erreur enregistrement présence:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement : une présence existe peut-être déjà pour cet employé ce jour-là'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadPresences, toast]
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
        name: 'date',
        label: 'Date',
        type: 'date',
        required: true,
      },
      {
        name: 'statut',
        label: 'Statut',
        type: 'select',
        required: true,
        options: STATUT_PRESENCE_OPTIONS,
      },
      {
        name: 'heureArrivee',
        label: "Heure d'arrivée",
        type: 'time',
        required: false,
      },
      {
        name: 'heureDepart',
        label: 'Heure de départ',
        type: 'time',
        required: false,
      },
    ],
    [editing?.id, employes, loadingEmployes]
  );

  const columns: Column<PresenceDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'date',
        title: 'Date',
        width: '120px',
        render: (value: unknown) => formatDate(value),
      },
      {
        key: 'employe',
        title: 'Employé',
        width: '220px',
        render: (_: unknown, item: PresenceDTO) =>
          item.nomCompletEmploye
            ? `${item.matriculeEmploye ?? ''} — ${item.nomCompletEmploye}`
            : '-',
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '120px',
        render: (_: unknown, item: PresenceDTO) => item.statutLabel ?? '-',
      },
      {
        key: 'heureArrivee',
        title: 'Arrivée',
        width: '110px',
        render: (value: unknown) => formatHeure(value),
      },
      {
        key: 'heureDepart',
        title: 'Départ',
        width: '110px',
        render: (value: unknown) => formatHeure(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Présences</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Pointer une présence</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la présence' : 'Enregistrer une présence'}
            fields={formFields}
            initialData={
              (editing || {
                employeId: 0,
                date: '',
                heureArrivee: '',
                heureDepart: '',
                statut: 'PRESENT',
              }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Enregistrer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la présence"
        message="Êtes-vous sûr de vouloir supprimer cette présence ? Cette action est irréversible."
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={presences}
          columns={columns}
          loading={loading}
          title="Journal des présences"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une présence..."
          emptyMessage="Aucune présence trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Presences;