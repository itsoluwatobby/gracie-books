import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Input from '../ui/Input';
import useAuthContext from '../../context/useAuthContext';
import { appConfigServices } from '../../services';

export default function AppSettings() {
  const { app, setApp } = useAuthContext() as AuthContextType;
  const [form, setForm] = useState<AppConfig>(app);
  const [isSaving, setIsSaving] = useState(false);

  const updateField = (field: keyof AppConfig, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSocial = (field: keyof AppConfig['socials'], value: string) => {
    setForm((prev) => ({ ...prev, socials: { ...prev.socials, [field]: value } }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const saved = await appConfigServices.saveConfig(form);
      setApp(saved);
      toast.success('App settings saved');
    } catch {
      toast.error('Failed to save app settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">App Settings</h2>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-8">
        <section>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Contact Info</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Store Name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              fullWidth
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              fullWidth
            />
            <Input
              label="Contact Phone"
              value={form.contact}
              onChange={(e) => updateField('contact', e.target.value)}
              fullWidth
            />
            <Input
              label="Address"
              value={form.address ?? ''}
              onChange={(e) => updateField('address', e.target.value)}
              fullWidth
            />
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Social Pages</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Instagram URL"
              value={form.socials.instagram}
              onChange={(e) => updateSocial('instagram', e.target.value)}
              placeholder="https://instagram.com/yourpage"
              fullWidth
            />
            <Input
              label="Facebook URL"
              value={form.socials.facebook}
              onChange={(e) => updateSocial('facebook', e.target.value)}
              placeholder="https://facebook.com/yourpage"
              fullWidth
            />
            <Input
              label="Twitter / X URL"
              value={form.socials.twitter}
              onChange={(e) => updateSocial('twitter', e.target.value)}
              placeholder="https://x.com/yourhandle"
              fullWidth
            />
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">WhatsApp Business</h3>
          <Input
            label="WhatsApp Number"
            value={form.socials.whatsapp}
            onChange={(e) => updateSocial('whatsapp', e.target.value)}
            placeholder="e.g. 2348012345678 (country code, no + or leading 0)"
            fullWidth
          />
          <p className="text-xs text-gray-500 -mt-2">
            Customers are sent here (instead of Instagram) to confirm their order after checkout.
          </p>
        </section>
      </div>
    </div>
  );
}
