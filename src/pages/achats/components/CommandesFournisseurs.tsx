import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import commandeFournisseurService from '../services/commandeFournisseurService';
import fournisseurService from '../services/fournisseurService';
import { produitService } from '../../stocks/services/produitService';
import type { ProduitDTO } from '../../stocks/types/produit';
import LignesProduitsEditor, { type LigneProduitForm } from '../../../components/LignesProduitsEditor.tsx';
import {
  ETAT_COMMANDE_LABELS,
  ETAT_COMMANDE_MANUELS,
  ETAT_COMMANDE_OPTIONS,
  type CommandeFournisseurDTO,
  type CommandeFournisseurCreateRequest,
  type EtatCommandeType,
  type FournisseurDTO,
} from '../types/achat';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface CommandeFormData {
  id?: number;
  fournisseurId: number;
  detailsCommande: string;
  lignes: LigneProduitForm[];
}

/** Seule une commande en brouillon se modifie (règle backend). */
const enBrouillon = (c: CommandeFournisseurDTO): boolean => (c.etatCom ?? 'BROUILLON') === 'BROUILLON';
/** Suppression possible tant que rien n'a été reçu ni facturé (EtatCommande.isAnnulable). */
const supprimable = (c: CommandeFournisseurDTO): boolean =>
  !['RECU', 'FACTURE', 'ANNULE', 'PARTIELLEMENT_RECU'].includes(c.etatCom ?? 'BROUILLON');

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const CommandesFournisseurs: React.FC = () => {
  const toast = useToast();

  const [commandes, setCommandes] = useState<CommandeFournisseurDTO[]>([]);
  const [fournisseurs, setFournisseurs] = useState<FournisseurDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingFournisseurs, setLoadingFournisseurs] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CommandeFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingEtatId, setChangingEtatId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: CommandeFournisseurDTO | null;
  }>({ open: false, item: null });

  const loadCommandes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await commandeFournisseurService.findAll();
      setCommandes(data || []);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les commandes fournisseurs'));
      setCommandes([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadFournisseurs = useCallback(async (): Promise<void> => {
    setLoadingFournisseurs(true);
    try {
      const data = await fournisseurService.findAll();
      setFournisseurs(data || []);
    } catch (error) {
      console.error('Erreur chargement fournisseurs:', error);
      setFournisseurs([]);
    } finally {
      setLoadingFournisseurs(false);
    }
  }, []);

  useEffect(() => {
    loadCommandes();
    loadFournisseurs();
    produitService
      .findAllProduits()
      .then((d) => setProduits(d || []))
      .catch(() => setProduits([]));
  }, [loadCommandes, loadFournisseurs]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((commande: CommandeFournisseurDTO): void => {
    setEditing({
      id: commande.id,
      fournisseurId: commande.fournisseurId ?? commande.fournisseur?.id ?? 0,
      detailsCommande: commande.detailsCommande ?? '',
      lignes: (commande.lignes ?? []).map((l) => ({
        produitId: l.produitId ?? 0,
        quantite: Number(l.quantiteFournie ?? 1),
        prixUnitaire: l.prixUniFrn != null ? Number(l.prixUniFrn) : undefined,
      })),
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((commande: CommandeFournisseurDTO): void => {
    setConfirm({ open: true, item: commande });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await commandeFournisseurService.delete(confirm.item.id);
      toast.success('Commande supprimée');
      await loadCommandes();
    } catch (error) {
      console.error('Erreur suppression commande:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCommandes, toast]);

  const handleChangeEtat = useCallback(
    async (commande: CommandeFournisseurDTO, newEtat: EtatCommandeType): Promise<void> => {
      if (!commande.id || newEtat === commande.etatCom) {
        return;
      }
      setChangingEtatId(commande.id);
      try {
        await commandeFournisseurService.updateEtat(commande.id, newEtat);
        toast.success('État de la commande mis à jour');
        await loadCommandes();
      } catch (error) {
        console.error('Erreur changement d’état:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors du changement d’état'));
      } finally {
        setChangingEtatId(null);
      }
    },
    [loadCommandes, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const fournisseurId = Number(data.fournisseurId ?? editing?.fournisseurId ?? 0);
      const detailsCommande =
        typeof data.detailsCommande === 'string'
          ? data.detailsCommande.trim() || undefined
          : undefined;

      if (!fournisseurId) {
        toast.error('Sélectionnez un fournisseur');
        return;
      }

      try {
        setSubmitting(true);
        {
          const lignes = ((data.lignes as LigneProduitForm[] | undefined) ?? [])
            .filter((l) => l.produitId && l.quantite > 0)
            .map((l) => {
              const p = produits.find((x) => x.id === l.produitId);
              return {
                produitId: l.produitId,
                quantiteFournie: l.quantite,
                prixUniFrn: Number(l.prixUnitaire ?? p?.prixAchat ?? p?.prixHt ?? 0),
                tauxTva: Number(p?.tauxTva ?? 0),
              };
            });
          if (lignes.length === 0) {
            toast.error('Ajoutez au moins un produit à la commande');
            return;
          }
          const request: CommandeFournisseurCreateRequest = {
            fournisseurId,
            detailsCommande,
            lignes,
          };
          if (editing?.id) {
            await commandeFournisseurService.update(editing.id, request);
            toast.success('Commande mise à jour');
          } else {
            await commandeFournisseurService.create(request);
            toast.success('Commande créée (brouillon)');
          }
        }
        setShowForm(false);
        setEditing(null);
        await loadCommandes();
      } catch (error) {
        console.error('Erreur enregistrement commande:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadCommandes, produits, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'fournisseurId',
        label: 'Fournisseur',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingFournisseurs || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingFournisseurs
                ? 'Chargement...'
                : fournisseurs.length === 0
                  ? 'Aucun fournisseur disponible'
                  : '-- Sélectionner un fournisseur --'}
            </option>
            {fournisseurs.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nomFournisseur}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'detailsCommande',
        label: 'Détails',
        type: 'textarea',
        required: false,
        placeholder: 'Détails / remarques sur la commande',
      },
      {
        name: 'lignes',
        label: 'Produits commandés (prix d’achat HT)',
        type: 'custom',
        required: true,
        fullWidth: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <LignesProduitsEditor
            produits={produits}
            value={props.value}
            onChange={props.onChange}
            prixEditable
            prixParDefaut={(p) => Number(p.prixAchat ?? p.prixHt ?? 0)}
          />
        ),
      } as FormField,
    ],
    [editing?.id, fournisseurs, loadingFournisseurs, produits]
  );

  const columns: Column<CommandeFournisseurDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'numCommande',
        title: 'N° Commande',
        width: '170px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateCommandeFournisseur',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'fournisseur',
        title: 'Fournisseur',
        width: '200px',
        render: (_: unknown, item: CommandeFournisseurDTO) =>
          item.nomFournisseur ?? item.fournisseur?.nomFournisseur ?? '-',
      },
      {
        key: 'etatCom',
        title: 'État',
        width: '170px',
        render: (value: unknown) => {
          const etat = value as EtatCommandeType;
          return ETAT_COMMANDE_LABELS[etat] ?? String(value ?? '-');
        },
      },
      {
        key: 'montantTotalCommande',
        title: 'Montant',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '80px',
        render: (_: unknown, item: CommandeFournisseurDTO) =>
          item.nombreLignes ?? item.lignes?.length ?? item.ligneCommandes?.length ?? 0,
      },
      {
        key: 'detailsCommande',
        title: 'Détails',
        width: '180px',
        render: (value: unknown) => String(value ?? '-'),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Commandes fournisseurs
          </h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle commande</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la commande' : 'Ajouter une commande'}
            fields={formFields}
            initialData={
              (editing || {
                fournisseurId: 0,
                detailsCommande: '',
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
        title="Supprimer la commande"
        message={`Êtes-vous sûr de vouloir supprimer la commande "${confirm.item?.numCommande}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={commandes}
          columns={columns}
          loading={loading}
          title="Liste des commandes"
          onEdit={handleEdit}
          canEdit={enBrouillon}
          onDelete={handleDelete}
          canDelete={supprimable}
          showActions={true}
          customActions={(item) => (
            <select
              value={item.etatCom ?? 'BROUILLON'}
              disabled={changingEtatId === item.id}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                handleChangeEtat(item, e.target.value as EtatCommandeType)
              }
              className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-theme-1"
              title="Changer l’état de la commande"
            >
              {ETAT_COMMANDE_OPTIONS.filter(
                (opt) =>
                  opt.value === (item.etatCom ?? 'BROUILLON') ||
                  ETAT_COMMANDE_MANUELS.includes(opt.value)
              ).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
          searchable={true}
          searchPlaceholder="Rechercher une commande..."
          emptyMessage="Aucune commande trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default CommandesFournisseurs;