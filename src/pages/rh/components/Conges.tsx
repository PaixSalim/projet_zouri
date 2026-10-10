import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import congeService from '../services/congeService';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import {
  STATUT_CONGE_LABELS,
  STATUT_CONGE_OPTIONS,
  type CasaRef,
  type CongeDTO,
  type CongeRequest,
  type StatutCongeType,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

interface CongeFormData {
  id?: number;
  dateDebut: string;
  dateFin: string;
  motif: string;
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

const Conges: React.FC = () => {
  const toast = useToast();
  const { casaId, codeCasa } = useCasa();

  const [conges, setConges] = useState<CongeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CongeFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingId, setChangingId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: CongeDTO | null;
  }>({ open: false, item: null });

  const loadConges = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await congeService.findAll();
      setConges(data || []);
    } catch (error) {
      console.error('Erreur chargement congés:', error);
      toast.error('Impossible de charger les congés');
      setConges([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadConges();
  }, [loadConges]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((conge: CongeDTO): void => {
    if (conge.statut !== 'EN_ATTENTE') {
      toast.error('Seules les demandes en attente peuvent être modifiées');
      return;
    }
    setEditing({
      id: conge.id,
      dateDebut: conge.dateDebut ?? '',
      dateFin: conge.dateFin ?? '',
      motif: conge.motif ?? '',
    });
    setShowForm(true);
  }, [toast]);

  const handleDelete = useCallback((conge: CongeDTO): void => {
    if (conge.statut !== 'EN_ATTENTE') {
      toast.error('Seules les demandes en attente peuvent être supprimées');
      return;
    }
    setConfirm({ open: true, item: conge });
  }, [toast]);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await congeService.delete(confirm.item.id);
      toast.success('Demande de congé supprimée');
      await loadConges();
    } catch (error) {
      console.error('Erreur suppression congé:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadConges, toast]);

  const handleChangeStatut = useCallback(
    async (conge: CongeDTO, nouveauStatut: StatutCongeType): Promise<void> => {
      if (!conge.id || nouveauStatut === conge.statut) {
        return;
      }
      if (conge.statut !== 'EN_ATTENTE') {
        toast.error(
          'Seule une demande en attente peut être approuvée ou refusée'
        );
        return;
      }
      setChangingId(conge.id);
      try {
        await congeService.updateStatut(conge.id, nouveauStatut);
        toast.success(
          nouveauStatut === 'APPROUVE'
            ? 'Congé approuvé'
            : 'Congé refusé'
        );
        await loadConges();
      } catch (error) {
        console.error('Erreur changement statut congé:', error);
        toast.error('Erreur lors du changement de statut');
      } finally {
        setChangingId(null);
      }
    },
    [loadConges, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const dateDebut =
        typeof data.dateDebut === 'string' ? data.dateDebut.trim() : '';
      const dateFin =
        typeof data.dateFin === 'string' ? data.dateFin.trim() : '';
      if (!dateDebut || !dateFin) {
        toast.error('Les dates de début et de fin sont obligatoires');
        return;
      }

      const casa: CasaRef | undefined =
        casaId && codeCasa ? { id: casaId, codeCasa } : undefined;

      const request: CongeRequest = {
        dateDebut,
        dateFin,
        motif:
          typeof data.motif === 'string' ? data.motif.trim() || undefined : undefined,
        casa,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await congeService.update(editing.id, request);
          toast.success('Demande de congé mise à jour');
        } else {
          await congeService.create(request);
          toast.success('Demande de congé soumise (en attente)');
        }
        setShowForm(false);
        setEditing(null);
        await loadConges();
      } catch (error) {
        console.error('Erreur enregistrement congé:', error);
        toast.error(
          'Erreur lors de l’enregistrement : vérifiez la cohérence des dates'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [casaId, codeCasa, editing?.id, loadConges, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'dateDebut',
        label: 'Date de début',
        type: 'date',
        required: true,
      },
      {
        name: 'dateFin',
        label: 'Date de fin',
        type: 'date',
        required: true,
      },
      {
        name: 'motif',
        label: 'Motif',
        type: 'textarea',
        required: false,
        placeholder: 'Motif de la demande',
      },
    ],
    []
  );

  const columns: Column<CongeDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'dateDebut',
        title: 'Début',
        width: '120px',
        render: (value: unknown) => formatDate(value),
      },
      {
        key: 'dateFin',
        title: 'Fin',
        width: '120px',
        render: (value: unknown) => formatDate(value),
      },
      {
        key: 'motif',
        title: 'Motif',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '130px',
        render: (value: unknown) => {
          const statut = value as StatutCongeType;
          return STATUT_CONGE_LABELS[statut] ?? String(value ?? '-');
        },
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Congés</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle demande</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={
              editing ? 'Modifier la demande' : 'Soumettre une demande de congé'
            }
            fields={formFields}
            initialData={
              (editing || { dateDebut: '', dateFin: '', motif: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Soumettre'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la demande"
        message="Êtes-vous sûr de vouloir supprimer cette demande de congé ?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={conges}
          columns={columns}
          loading={loading}
          title="Liste des demandes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) =>
            item.statut === 'EN_ATTENTE' ? (
              <span className="inline-flex items-center gap-1">
                <select
                  value={item.statut ?? 'EN_ATTENTE'}
                  disabled={changingId === item.id}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    handleChangeStatut(item, e.target.value as StatutCongeType)
                  }
                  className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 mr-2"
                  title="Changer le statut"
                >
                  {STATUT_CONGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleChangeStatut(item, 'APPROUVE')}
                  disabled={changingId === item.id}
                  className="inline-flex items-center gap-1 text-xs text-green-600 hover:text-green-500 disabled:opacity-50"
                  title="Approuver"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeStatut(item, 'REFUSE')}
                  disabled={changingId === item.id}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 disabled:opacity-50"
                  title="Refuser"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher une demande..."
          emptyMessage="Aucune demande de congé trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Conges;