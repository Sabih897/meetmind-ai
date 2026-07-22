import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const fieldError = (field) => fieldErrors.find((e) => e.field === field)?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors([]);
    setIsSaving(true);
    try {
      await updateProfile({ name, email });
      toast.success('Profile updated successfully');
    } catch (err) {
      const response = err.response?.data;
      if (response?.errors?.length) setFieldErrors(response.errors);
      else toast.error(response?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="mb-6 text-xl font-semibold text-gray-900 dark:text-gray-100">Settings</h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
      >
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Profile</h3>
        <Input id="name" label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={fieldError('name')} />
        <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldError('email')} />

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
