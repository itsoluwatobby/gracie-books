import CardListEditor from './CardListEditor';

type SectionEditFormProps = {
  section: HomepageSection;
  onChange: (content: HomepageSectionContent) => void;
};

export default function SectionEditForm({ section, onChange }: SectionEditFormProps) {
  switch (section.type) {
    case 'hero': {
      const content = section.content as HomepageHeroContent;
      return (
        <div className="space-y-3">
          <LabeledInput label="Heading" value={content.heading} onChange={(v) => onChange({ ...content, heading: v })} />
          <LabeledTextarea label="Subheading" value={content.subheading} onChange={(v) => onChange({ ...content, subheading: v })} />
          <LabeledInput label="Background image URL" value={content.backgroundImage} onChange={(v) => onChange({ ...content, backgroundImage: v })} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">Primary button</p>
              <LabeledInput label="Label" value={content.primaryCta.label} onChange={(v) => onChange({ ...content, primaryCta: { ...content.primaryCta, label: v } })} />
              <LabeledInput label="Link" value={content.primaryCta.link} onChange={(v) => onChange({ ...content, primaryCta: { ...content.primaryCta, link: v } })} />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">Secondary button</p>
              <LabeledInput label="Label" value={content.secondaryCta.label} onChange={(v) => onChange({ ...content, secondaryCta: { ...content.secondaryCta, label: v } })} />
              <LabeledInput label="Link" value={content.secondaryCta.link} onChange={(v) => onChange({ ...content, secondaryCta: { ...content.secondaryCta, link: v } })} />
            </div>
          </div>
        </div>
      );
    }

    case 'categoryCards': {
      const content = section.content as HomepageCategoryCardsContent;
      return (
        <div className="space-y-3">
          <LabeledInput label="Section heading" value={content.heading} onChange={(v) => onChange({ ...content, heading: v })} />
          <CardListEditor cards={content.cards} withLink onChange={(cards) => onChange({ ...content, cards })} />
        </div>
      );
    }

    case 'valueCards': {
      const content = section.content as HomepageValueCardsContent;
      return (
        <div className="space-y-3">
          <LabeledInput label="Section heading" value={content.heading} onChange={(v) => onChange({ ...content, heading: v })} />
          <CardListEditor cards={content.cards} onChange={(cards) => onChange({ ...content, cards })} />
        </div>
      );
    }

    case 'bookGrid': {
      const content = section.content as HomepageBookGridContent;
      return (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">
            Pulls live data from the <span className="font-semibold">{content.source}</span> feed — this can't be changed here, only how it's labeled.
          </p>
          <LabeledInput label="Section heading" value={content.heading} onChange={(v) => onChange({ ...content, heading: v })} />
          <LabeledInput label="'View all' label" value={content.viewAllLabel} onChange={(v) => onChange({ ...content, viewAllLabel: v })} />
          <LabeledInput label="'View all' link" value={content.viewAllLink} onChange={(v) => onChange({ ...content, viewAllLink: v })} />
        </div>
      );
    }

    case 'newsletter': {
      const content = section.content as HomepageNewsletterContent;
      return (
        <div className="space-y-3">
          <LabeledInput
            label="Heading (use {appName} to insert the store name)"
            value={content.heading}
            onChange={(v) => onChange({ ...content, heading: v })}
          />
          <LabeledTextarea label="Subheading" value={content.subheading} onChange={(v) => onChange({ ...content, subheading: v })} />
        </div>
      );
    }

    case 'customText': {
      const content = section.content as HomepageCustomTextContent;
      return (
        <div className="space-y-3">
          <LabeledInput label="Heading" value={content.heading} onChange={(v) => onChange({ ...content, heading: v })} />
          <LabeledTextarea label="Body" rows={4} value={content.body} onChange={(v) => onChange({ ...content, body: v })} />
        </div>
      );
    }

    default:
      return null;
  }
}

function LabeledInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
      />
    </label>
  );
}

function LabeledTextarea({ label, value, onChange, rows = 2 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
      />
    </label>
  );
}
