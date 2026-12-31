import { useState, useRef } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { PrepStoreState } from '../types';

interface DataBackupModalProps {
  open: boolean;
  state: PrepStoreState;
  onClose: () => void;
  onImport: (jsonText: string) => { ok: boolean; error?: string };
  onReset: () => void;
}

export function DataBackupModal({
  open,
  state,
  onClose,
  onImport,
  onReset,
}: DataBackupModalProps) {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jvm-atlas-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: 'Backup file downloaded.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImport(String(reader.result ?? ''));
      if (result.ok) {
        setFeedback({ type: 'ok', text: 'Progress restored from backup.' });
      } else {
        setFeedback({ type: 'error', text: result.error ?? 'Import failed.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    onReset();
    setConfirmReset(false);
    setFeedback({ type: 'ok', text: 'All saved progress has been cleared.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="backup-modal-title" className="text-lg font-bold text-[#0F172A]">
              Manage Saved Progress
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Your roadmap checks, notes, and mock ratings are stored in this browser. Export a JSON backup anytime to move devices.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleExport}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Progress Backup (JSON)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore from Backup File
          </button>
        </div>

        {feedback && (
          <p
            className={`text-xs font-medium ${
              feedback.type === 'ok' ? 'text-[#047857]' : 'text-[#B91C1C]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#991B1B] font-medium">Clear everything?</span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#B91C1C] rounded cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
