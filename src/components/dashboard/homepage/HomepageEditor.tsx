import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid/non-secure';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Pencil, Trash2, ChevronUp, ChevronDown, Plus, Check, ExternalLink } from 'lucide-react';
import { homepageServices } from '../../../services';
import { ADDABLE_HOMEPAGE_SECTION_TYPES, getDefaultSectionContent } from '../../../utils/defaultHomepageConfig';
import { PageRoutes } from '../../../utils/pageRoutes';
import SectionEditForm from './SectionEditForm';

const SECTION_TYPE_LABELS: Record<HomepageSectionType, string> = {
  hero: 'Hero Banner',
  categoryCards: 'Category Cards',
  bookGrid: 'Book Grid',
  newsletter: 'Newsletter',
  valueCards: 'Value Cards',
  customText: 'Custom Text',
};

const sectionHeading = (section: HomepageSection) => (section.content as { heading?: string }).heading || '(untitled)';

export default function HomepageEditor() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingType, setAddingType] = useState<HomepageSectionType | ''>('');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { draft, live } = await homepageServices.getDraftConfigOrSeed();
        if (!isMounted) return;
        setSections(draft.sections);
        setLiveUpdatedAt(live?.updatedAt ?? null);
      } catch {
        toast.error('Failed to load homepage configuration');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const mutate = (next: HomepageSection[]) => {
    setSections(next);
    setIsDirty(true);
  };

  const toggleVisible = (id: string) => {
    mutate(sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const next = [...sections];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    mutate(next);
  };

  const updateContent = (id: string, content: HomepageSectionContent) => {
    mutate(sections.map((s) => (s.id === id ? { ...s, content } : s)));
  };

  const removeSection = (id: string) => {
    if (!confirm('Remove this section? This cannot be undone once published.')) return;
    mutate(sections.filter((s) => s.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const addSection = () => {
    if (!addingType) return;
    const newSection: HomepageSection = {
      id: nanoid(),
      type: addingType,
      visible: true,
      content: getDefaultSectionContent(addingType),
    };
    mutate([...sections, newSection]);
    setEditingId(newSection.id);
    setAddingType('');
  };

  const saveDraft = async () => {
    try {
      setIsSaving(true);
      await homepageServices.saveDraft({ sections, updatedAt: '' });
      toast.success('Draft saved');
      setIsDirty(false);
    } catch {
      toast.error('Failed to save draft');
    } finally {
      setIsSaving(false);
    }
  };

  const publish = async () => {
    try {
      setIsPublishing(true);
      const payload = await homepageServices.publish({ sections, updatedAt: '' });
      toast.success('Homepage published');
      setLiveUpdatedAt(payload.updatedAt);
      setIsDirty(false);
    } catch {
      toast.error('Failed to publish');
    } finally {
      setIsPublishing(false);
    }
  };

  const preview = async () => {
    const previewWindow = window.open('', '_blank');
    try {
      setIsPreviewing(true);
      await homepageServices.saveDraft({ sections, updatedAt: '' });
      setIsDirty(false);
      if (previewWindow) previewWindow.location.href = PageRoutes.homepagePreview;
    } catch {
      toast.error('Failed to save draft for preview');
      previewWindow?.close();
    } finally {
      setIsPreviewing(false);
    }
  };

  const hasUnpublishedChanges = isDirty || liveUpdatedAt === null;

  if (isLoading) {
    return <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">Loading homepage configuration...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-start mb-4 gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">Homepage Editor</h2>
          <p className="text-sm text-gray-500 mt-1">
            Hide, edit, reorder, rename or add homepage sections. Save a draft to keep working, or publish to go live.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasUnpublishedChanges && (
            <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
              Unpublished changes
            </span>
          )}
          <button
            onClick={saveDraft}
            disabled={isSaving}
            className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            onClick={preview}
            disabled={isPreviewing}
            className="flex items-center gap-1 px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            <ExternalLink size={14} /> {isPreviewing ? 'Opening...' : 'Preview'}
          </button>
          <button
            onClick={publish}
            disabled={isPublishing}
            className="px-4 py-2 text-sm font-medium bg-blue-800 text-white rounded-md hover:bg-blue-900 disabled:opacity-50"
          >
            {isPublishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md divide-y divide-gray-100">
        {sections.map((section, index) => (
          <div key={section.id} className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <button
                  onClick={() => moveSection(index, -1)}
                  disabled={index === 0}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30"
                  title="Move up"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={() => moveSection(index, 1)}
                  disabled={index === sections.length - 1}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30"
                  title="Move down"
                >
                  <ChevronDown size={16} />
                </button>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 uppercase tracking-wide">{SECTION_TYPE_LABELS[section.type]}</p>
                <p className={`font-medium truncate ${section.visible ? 'text-gray-900' : 'text-gray-400 italic'}`}>
                  {sectionHeading(section)}
                  {!section.visible && ' (hidden)'}
                </p>
              </div>

              <button
                onClick={() => toggleVisible(section.id)}
                className="p-2 text-gray-500 hover:text-blue-700"
                title={section.visible ? 'Hide section' : 'Show section'}
              >
                {section.visible ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>

              <button
                onClick={() => setEditingId(editingId === section.id ? null : section.id)}
                className="p-2 text-gray-500 hover:text-blue-700"
                title="Edit section"
              >
                {editingId === section.id ? <Check size={18} /> : <Pencil size={18} />}
              </button>

              {ADDABLE_HOMEPAGE_SECTION_TYPES.includes(section.type) && (
                <button
                  onClick={() => removeSection(section.id)}
                  className="p-2 text-gray-500 hover:text-red-600"
                  title="Remove section"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            {editingId === section.id && (
              <div className="mt-4 pl-7 border-l-2 border-blue-100">
                <SectionEditForm
                  section={section}
                  onChange={(content) => updateContent(section.id, content)}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-4">
        <select
          value={addingType}
          onChange={(e) => setAddingType(e.target.value as HomepageSectionType | '')}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm"
        >
          <option value="">Add a section...</option>
          {ADDABLE_HOMEPAGE_SECTION_TYPES.map((type) => (
            <option key={type} value={type}>{SECTION_TYPE_LABELS[type]}</option>
          ))}
        </select>
        <button
          onClick={addSection}
          disabled={!addingType}
          className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-blue-700 border border-blue-200 rounded-md hover:bg-blue-50 disabled:opacity-50"
        >
          <Plus size={16} /> Add Section
        </button>
      </div>
    </div>
  );
}
