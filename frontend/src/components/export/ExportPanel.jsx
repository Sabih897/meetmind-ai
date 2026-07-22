import { useState } from 'react';
import { downloadMeetingPdf, getFollowUpEmail } from '../../services/exportService';
import { useToast } from '../../hooks/useToast';
import Button from '../common/Button';

const ExportPanel = ({ meeting, insight }) => {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const [email, setEmail] = useState(null);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      await downloadMeetingPdf(meeting._id, meeting.title);
    } catch (err) {
      toast.error('Failed to download PDF report');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopySummary = async () => {
    if (!insight?.executiveSummary) {
      toast.error('Run AI analysis first to generate a summary');
      return;
    }
    await navigator.clipboard.writeText(insight.executiveSummary);
    toast.success('Summary copied to clipboard');
  };

  const handleGenerateEmail = async () => {
    setIsDrafting(true);
    try {
      const { data } = await getFollowUpEmail(meeting._id);
      setEmail(data.data.email);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate follow-up email');
    } finally {
      setIsDrafting(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!email) return;
    await navigator.clipboard.writeText(email);
    toast.success('Email copied to clipboard');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={handleDownloadPdf} disabled={isDownloading}>
          {isDownloading ? 'Preparing PDF...' : 'Download PDF Report'}
        </Button>
        <Button variant="secondary" onClick={handleCopySummary}>
          Copy Summary
        </Button>
        <Button variant="secondary" onClick={handleGenerateEmail} disabled={isDrafting}>
          {isDrafting ? 'Drafting...' : 'Generate Follow-up Email'}
        </Button>
      </div>

      {email && (
        <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Follow-up Email Draft</h4>
            <Button variant="ghost" onClick={handleCopyEmail} className="!px-2 !py-1 text-xs">
              Copy
            </Button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 dark:text-gray-300">{email}</pre>
        </div>
      )}
    </div>
  );
};

export default ExportPanel;
