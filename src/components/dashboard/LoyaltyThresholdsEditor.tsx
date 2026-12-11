import { useState } from 'react';
import toast from 'react-hot-toast';
import { loyaltyServices } from '../../services';
import { LOYALTY_TIERS, LoyaltyThresholds } from '../../utils/loyalty';
import { helper } from '../../utils/helper';

type LoyaltyThresholdsEditorProps = {
  thresholds: LoyaltyThresholds;
  onSaved: (thresholds: LoyaltyThresholds) => void;
  onClose: () => void;
};

const TIER_ORDER: (keyof LoyaltyThresholds)[] = ['bronze', 'silver', 'gold', 'platinum'];

export default function LoyaltyThresholdsEditor({ thresholds, onSaved, onClose }: LoyaltyThresholdsEditorProps) {
  const [draft, setDraft] = useState<LoyaltyThresholds>(thresholds);
  const [isSaving, setIsSaving] = useState(false);

  const updateField = (key: keyof LoyaltyThresholds, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: Number(value) || 0 }));
  };

  const isValid = TIER_ORDER.every((key, index) => {
    if (index === 0) return draft[key] >= 0;
    return draft[key] > draft[TIER_ORDER[index - 1]];
  });

  const handleSave = async () => {
    if (!isValid) {
      toast.error('Each level must require more spend than the one before it');
      return;
    }
    try {
      setIsSaving(true);
      await loyaltyServices.saveThresholds(draft);
      toast.success('Loyalty levels updated');
      onSaved(draft);
      onClose();
    } catch {
      toast.error('Failed to save loyalty levels');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
      <p className="text-sm text-gray-600 mb-3">
        Minimum lifetime spend a customer needs to reach each loyalty level. Anyone below the Bronze minimum is shown as "New".
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        {TIER_ORDER.map((key) => (
          <label key={key} className="block">
            <span className={`inline-block mb-1 px-2 py-0.5 text-xs rounded-full ${LOYALTY_TIERS[key].className}`}>
              {LOYALTY_TIERS[key].label}
            </span>
            <input
              type="number"
              min={0}
              value={draft[key]}
              onChange={(e) => updateField(key, e.target.value)}
              className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            />
            <span className="text-xs text-gray-400">{helper.formatPrice(draft[key])}</span>
          </label>
        ))}
      </div>
      {!isValid && (
        <p className="text-xs text-red-600 mb-3">Each level must require more spend than the one before it.</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={isSaving || !isValid}
          className="px-4 py-2 text-sm font-medium bg-blue-800 text-white rounded-md hover:bg-blue-900 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
