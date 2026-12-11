import { Plus, Trash2 } from 'lucide-react';
import { IconOptions } from '../../../utils/iconRegistry';

type EditableCard = {
  icon: string;
  title: string;
  description: string;
  link?: string;
  linkLabel?: string;
};

type CardListEditorProps<T extends EditableCard> = {
  cards: T[];
  withLink?: boolean;
  onChange: (cards: T[]) => void;
};

export default function CardListEditor<T extends EditableCard>(
  { cards, withLink = false, onChange }: CardListEditorProps<T>,
) {
  const updateCard = (index: number, patch: Partial<EditableCard>) => {
    onChange(cards.map((card, i) => (i === index ? { ...card, ...patch } : card)));
  };

  const removeCard = (index: number) => {
    onChange(cards.filter((_, i) => i !== index));
  };

  const addCard = () => {
    const blank = { icon: 'Star', title: '', description: '', ...(withLink ? { link: '/', linkLabel: 'Learn more' } : {}) } as T;
    onChange([...cards, blank]);
  };

  return (
    <div className="space-y-3">
      {cards.map((card, index) => (
        <div key={index} className="border border-gray-200 rounded-md p-3 space-y-2 bg-gray-50">
          <div className="flex gap-2">
            <select
              value={card.icon}
              onChange={(e) => updateCard(index, { icon: e.target.value })}
              className="border border-gray-300 rounded px-2 py-1.5 text-sm bg-white"
            >
              {IconOptions.map((icon) => (
                <option key={icon} value={icon}>{icon}</option>
              ))}
            </select>
            <input
              type="text"
              value={card.title}
              onChange={(e) => updateCard(index, { title: e.target.value })}
              placeholder="Title"
              className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={() => removeCard(index)}
              className="text-red-500 hover:text-red-700 px-1"
              title="Remove card"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <textarea
            value={card.description}
            onChange={(e) => updateCard(index, { description: e.target.value })}
            placeholder="Description"
            rows={2}
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          />
          {withLink && (
            <div className="flex gap-2">
              <input
                type="text"
                value={card.linkLabel ?? ''}
                onChange={(e) => updateCard(index, { linkLabel: e.target.value })}
                placeholder="Link label"
                className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm"
              />
              <input
                type="text"
                value={card.link ?? ''}
                onChange={(e) => updateCard(index, { link: e.target.value })}
                placeholder="Link URL (e.g. /books)"
                className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addCard}
        className="flex items-center gap-1 text-sm text-blue-700 hover:text-blue-900 font-medium"
      >
        <Plus size={16} /> Add card
      </button>
    </div>
  );
}
