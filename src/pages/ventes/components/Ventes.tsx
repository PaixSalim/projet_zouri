import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, XCircle } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import venteService from '../services/venteService';
import clientService from '../services/clientService';
import { produitService } from '../../stocks/services/produitService';
import LignesProduitsEditor from '../../../components/LignesProduitsEditor.tsx';
import type { ProduitDTO } from '../../stocks/types/produit';
import {
  STATUT_VENTE_LABELS,
  STATUT_VENTE_OPTIONS,
  type ClientDTO,
  type StatutVenteType,
  type VenteCreateRequest,
  type VenteDTO,
  type VenteUpdateRequest,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface VenteFormData {
  id?: number;
  clientId: number;
  dateVente: string;
  detailVente: string;
  lignes?: LigneForm[];
}

interface LigneForm {
  produitId: number;
  quantite: number;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Ventes: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();

  const [ventes, setVentes] = useState<VenteDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<VenteFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingStatutId, setChangingStatutId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: VenteDTO | null;
  }>({ open: false, item: null });
  const [annulerConfirm, setAnnulerConfirm] = useState<{
    open: boolean;
    item: VenteDTO | null;
  }>({ open: false, item: null });

  const loadVentes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await venteService.findAll();
      setVentes(data || []);
    } catch (error) {
      console.error('Erreur chargement ventes:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les ventes'));
      setVentes([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadClients = useCallback(async (): Promise<void> => {
    setLoadingClients(true);
    try {
      const data = await clientService.findAll();
      setClients(data || []);
    } catch (error) {
      console.error('Erreur chargement clients:', error);
      setClients([]);
    } finally {
      setLoadingClients(false);
    }
  }, []);

  useEffect(() => {
    loadVentes();
    loadClients();
    produitService
      .findAllProduits()
      .then((data) => setProduits(data || []))
      .catch(() => setProduits([]));
  }, [loadVentes, loadClients]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((vente: VenteDTO): void => {
    if ((vente.ligneVentes?.length ?? 0) > 0) {
      toast.error(
        'Impossible de modifier ici une vente avec lignes (stock déjà impacté) — utilisez l’annulation'
      );
      return;
    }
    setEditing({
      id: vente.id,
      clientId: vente.clientId ?? vente.client?.id ?? 0,
      dateVente: vente.dateVente ?? '',
      detailVente: vente.detailVente ?? '',
    });
    setShowForm(true);
  }, [toast]);

  const handleDelete = useCallback((vente: VenteDTO): void => {
    setConfirm({ open: true, item: vente });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await venteService.delete(confirm.item.id);
      toast.success('Vente supprimée');
      await loadVentes();
    } catch (error) {
      console.error('Erreur suppression vente:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadVentes, toast]);

  const handleAnnuler = useCallback((vente: VenteDTO): void => {
    setAnnulerConfirm({ open: true, item: vente });
  }, []);

  const handleConfirmAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm.item?.id) {
      return;
    }
    try {
      await venteService.annuler(annulerConfirm.item.id);
      toast.success('Vente annulée, stock rétabli');
      await loadVentes();
    } catch (error) {
      console.error('Erreur annulation vente:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de l’annulation'));
    } finally {
      setAnnulerConfirm({ open: false, item: null });
    }
  }, [annulerConfirm.item, loadVentes, toast]);

  const handleChangeStatut = useCallback(
    async (vente: VenteDTO, nouveauStatut: StatutVenteType): Promise<void> => {
      if (!vente.id || nouveauStatut === vente.statutVente) {
        return;
      }
      setChangingStatutId(vente.id);
      try {
        await venteService.updateStatut(vente.id, nouveauStatut);
        toast.success('Statut de la vente mis à jour');
        await loadVentes();
      } catch (error) {
        console.error('Erreur changement de statut:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors du changement de statut'));
      } finally {
        setChangingStatutId(null);
      }
    },
    [loadVentes, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const clientId = Number(data.clientId ?? 0);
      const dateVente =
        typeof data.dateVente === 'string' && data.dateVente
          ? `${data.dateVente}:00`
          : new Date().toISOString().slice(0, 19);
      const detailVente =
        typeof data.detailVente === 'string'
          ? data.detailVente.trim() || undefined
          : undefined;

      if (!editing?.id && !clientId) {
        toast.error('Sélectionnez un client');
        return;
      }

      try {
        setSubmitting(true);
        if (editing?.id) {
          const request: VenteUpdateRequest = {
            dateVente,
            detailVente,
          };
          await venteService.update(editing.id, request);
          toast.success('Vente mise à jour');
        } else {
          if (!casaId) {
            toast.error(
              'Une entreprise (casa) est requise pour créer une vente'
            );
            return;
          }
          const lignes = ((data.lignes as LigneForm[] | undefined) ?? [])
            .filter((l) => l.produitId && l.quantite > 0)
            .map((l) => {
              const p = produits.find((x) => x.id === l.produitId);
              return {
                produitId: l.produitId,
                quantite: l.quantite,
                prixUnitVente: Number(p?.prixHt ?? 0),
                tauxTva: Number(p?.tauxTva ?? 0),
              };
            });
          if (lignes.length === 0) {
            toast.error('Ajoutez au moins un produit à la vente');
            return;
          }
          const request: VenteCreateRequest = {
            clientId,
            detailVente,
            lignes,
          };
          await venteService.create(request);
          toast.success('Vente créée (en cours)');
        }
        setShowForm(false);
        setEditing(null);
        await loadVentes();
      } catch (error) {
        console.error('Erreur enregistrement vente:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [casaId, editing, loadVentes, produits, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'clientId',
        label: 'Client',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingClients || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingClients
                ? 'Chargement...'
                : clients.length === 0
                  ? 'Aucun client disponible'
                  : '-- Sélectionner un client --'}
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomClient}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'dateVente',
        label: 'Date de vente',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="datetime-local"
            value={typeof props.value === 'string' ? props.value.slice(0, 16) : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
      {
        name: 'detailVente',
        label: 'Détails',
        type: 'textarea',
        required: false,
        placeholder: 'Détails / remarques sur la vente',
      },
      ...(editing?.id
        ? []
        : [
            {
              name: 'lignes',
              label: 'Produits vendus',
              type: 'custom',
              required: true,
              fullWidth: true,
              render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
                <LignesProduitsEditor
                  produits={produits}
                  value={props.value}
                  onChange={props.onChange}
                />
              ),
            } as FormField,
          ]),
    ],
    [clients, editing?.id, loadingClients, produits]
  );

  const columns: Column<VenteDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'codeVente',
        title: 'Code',
        width: '150px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateVente',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'client',
        title: 'Client',
        width: '190px',
        render: (_: unknown, item: VenteDTO) =>
          item.nomClient ?? item.client?.nomClient ?? '-',
      },
      {
        key: 'statutVente',
        title: 'Statut',
        width: '130px',
        render: (value: unknown) => {
          const statut = value as StatutVenteType;
          return STATUT_VENTE_LABELS[statut] ?? String(value ?? '-');
        },
      },
      {
        key: 'montantTotal',
        title: 'Montant',
        width: '130px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '80px',
        render: (_: unknown, item: VenteDTO) => item.ligneVentes?.length ?? 0,
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Ventes</h2>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!casaId}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle vente</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la vente' : 'Ajouter une vente'}
            fields={formFields}
            initialData={
              (editing || {
                clientId: 0,
                dateVente: '',
                detailVente: '',
                lignes: [{ produitId: 0, quantite: 1 }],
              }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la vente"
        message={`Êtes-vous sûr de vouloir supprimer la vente "${confirm.item?.codeVente}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={annulerConfirm.open}
        title="Annuler la vente"
        message="L'annulation remet les quantités en stock et marque la vente comme annulée. Continuer ?"
        onConfirm={handleConfirmAnnuler}
        onCancel={() => setAnnulerConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={ventes}
          columns={columns}
          loading={loading}
          title="Liste des ventes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) => (
            <span className="inline-flex items-center gap-1">
              <select
                value={item.statutVente ?? 'EN_COURS'}
                disabled={changingStatutId === item.id}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) =>
                  handleChangeStatut(item, e.target.value as StatutVenteType)
                }
                className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 mr-2"
                title="Changer le statut"
              >
                {STATUT_VENTE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleAnnuler(item)}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500"
                title="Annuler la vente (remise en stock)"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </span>
          )}
          searchable={true}
          searchPlaceholder="Rechercher une vente..."
          emptyMessage="Aucune vente trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Ventes;