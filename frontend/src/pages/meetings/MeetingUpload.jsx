import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMeeting } from '../../services/meetingService';
import { useToast } from '../../hooks/useToast';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const MODES = { FILE: 'file', MANUAL: 'manual' };

const MeetingUpload = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [mode, setMode] = useState(MODES.FILE);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors([]);

    if (mode === MODES.FILE && !file) {
      setFieldErrors([{ field: 'file', message: 'Please choose a file to upload' }]);
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      if (description) formData.append('description', description);
      if (meetingDate) formData.append('meetingDate', meetingDate);

      if (mode === MODES.FILE) {
        formData.append('file', file);
      } else {
        formData.append('rawText', rawText);
      }

      const { data } = await createMeeting(formData);
      toast.success('Meeting created successfully');
      navigate(`/meetings/${data.data.meeting._id}`);
    } catch (err) {
      const response = err.response?.data;
      if (response?.errors?.length) {
        setFieldErrors(response.errors);
      } else {
        toast.error(response?.message || 'Failed to create meeting');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldError = (field) => fieldErrors.find((e) => e.field === field)?.message;

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold text-gray-900 dark:text-gray-100">New Meeting</h2>

      <div className="mb-6 inline-flex rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
        {[
          { key: MODES.FILE, label: 'Upload file' },
          { key: MODES.MANUAL, label: 'Paste transcript' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === tab.key
                ? 'bg-white text-gray-900 shadow dark:bg-gray-800 dark:text-gray-100'
                : 'text-gray-500 dark:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
      >
        <Input
          id="title"
          label="Meeting title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={fieldError('title')}
          required
        />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <Input
          id="meetingDate"
          type="date"
          label="Meeting date (optional)"
          value={meetingDate}
          onChange={(e) => setMeetingDate(e.target.value)}
        />

        {mode === MODES.FILE ? (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              File (TXT, PDF, DOCX, or audio - mp3/wav/m4a)
            </label>
            <input
              type="file"
              accept=".txt,.pdf,.docx,audio/mpeg,audio/wav,audio/mp4,audio/x-m4a"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-600 hover:file:bg-indigo-100 dark:text-gray-300 dark:file:bg-indigo-900/30 dark:file:text-indigo-300"
            />
            {fieldError('file') && <p className="mt-1 text-xs text-red-500">{fieldError('file')}</p>}
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Paste meeting transcript
            </label>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={10}
              placeholder="Paste the full meeting transcript here..."
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
            {fieldError('rawText') && <p className="mt-1 text-xs text-red-500">{fieldError('rawText')}</p>}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/meetings')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Meeting'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default MeetingUpload;
