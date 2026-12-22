import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message, visible }) {
  if (!visible) return null;

  return (
    <div className="toast-notice" role="status" aria-live="polite">
      <CheckCircle2 size={18} />
      <span>{message || 'Copied to clipboard! Ready to paste.'}</span>
    </div>
  );
}
