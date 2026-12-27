import React, { useState } from 'react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import inventaireService from '../services/inventaireService';
import type { InventaireDTO } from '../types/inventaire';
import { getApiErrorMessage } from '../../../utils/apiError';

interface Props {
  inventaire: InventaireDTO;
  /** Appelé après validation, ou quand l'utilisateur ferme la saisie. */
  onClose: () => void;
  /** Appelé après chaque changement enregistré. */
  onChange: () => Promise<void>;
}

/** Comptage d'un inventaire en cours : quantité réelle de chaque ligne, puis validation. */
const InventaireSaisie: React.FC<Props> = ({ inventaire, onClose, onChange }) => {
  const toast = useToast();
  const lignes = inventaire.lignes ?? [];
  const [quantites, setQuantites] = useState<Record<number, string>>(() =>
    Object.fromEntries(
      lignes.map((l) => [l.id, l.quantiteReelle == null ? '' : String(l.quantiteReelle)])
    )
  );
  const [saving, setSaving] = useState(false);

  const enregistrer = async (valider: boolean): Promise<void> => {
    const saisies = lignes.filter((l) => (quantites[l.id] ?? '') !== '');
    if (saisies.some((l) => !(Number(quantites[l.id]) >= 0))) {
      toast.error('Les quantités comptées doivent être positives ou nulles');
      return;
    }
    if (valider && saisies.length < lignes.length) {
      toast.error('Saisissez toutes les quantités avant de valider');
      return;
    }
    setSaving(true);
    try {
      if (saisies.length > 0) {
        await inventaireService.saisirLignes(
          inventaire.id,
          saisies.map((l) => ({
            produitId: l.produitId,
            locationId: l.locationId,
            lotId: l.lotId,
            quantiteReelle: Number(quantites[l.id]),
          }))
        );
      }
      if (valider) {
        await inventaireService.valider(inventaire.id);
      }
      toast.success(valider ? 'Inventaire validé, stock ajusté' : 'Comptage enregistré');
      await onChange();
      if (valider) {
        onClose();
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement du comptage'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="box p-5">
      <h3 className="text-base font-medium mb-1">
        Comptage — {inventaire.reference} ({inventaire.entrepotNom ?? '-'})
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        La validation remplace le stock enregistré par les quantités comptées.
      </p>
      {lignes.length === 0 ? (
        <p className="text-sm text-gray-500">Aucun produit en stock dans cet entrepôt.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Produit</th>
              <th className="py-2">Emplacement</th>
              <th className="py-2 text-right">Stock enregistré</th>
              <th className="py-2 text-right">Quantité comptée</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.id} className="border-b">
                <td className="py-2">
                  {l.produitLibelle ?? '-'}
                  {l.lotNumero ? ` (lot ${l.lotNumero})` : ''}
                </td>
                <td className="py-2">{l.locationNom ?? '-'}</td>
                <td className="py-2 text-right">{Number(l.quantiteSysteme ?? 0)}</td>
                <td className="py-2 text-right">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    aria-label={`Quantité comptée ${l.produitLibelle ?? ''}`}
                    value={quantites[l.id] ?? ''}
                    onChange={(e) =>
                      setQuantites((q) => ({ ...q, [l.id]: e.target.value }))
                    }
                    className="w-28 border border-gray-300 rounded-md px-2 py-1 text-right"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="flex justify-end gap-3 mt-5">
        <button type="button" onClick={onClose} className="button bg-gray-100 text-gray-700">
          Fermer
        </button>
        <button
          type="button"
          disabled={saving || lignes.length === 0}
          onClick={() => enregistrer(false)}
          className="button bg-gray-100 text-gray-700 disabled:opacity-50"
        >
          Enregistrer
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => enregistrer(true)}
          className="button text-white bg-theme-1 disabled:opacity-50"
        >
          Valider l’inventaire
        </button>
      </div>
    </div>
  );
};

export default InventaireSaisie;
