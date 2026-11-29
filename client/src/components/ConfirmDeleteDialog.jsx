import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Trash2, X } from "lucide-react";
import "./ConfirmDeleteDialog.css";

/** Reusable confirmation dialog for destructive actions. */
export default function ConfirmDeleteDialog({
  open,
  title,
  description,
  consequences,
  onCancel,
  onConfirm,
  busy = false,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const stateRef = useRef({ busy, onCancel });
  stateRef.current = { busy, onCancel };

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement;
    cancelRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!stateRef.current.busy) stateRef.current.onCancel();
      }
      if (event.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll(
          'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="gz-confirm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="gz-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="gz-confirm-title"
        aria-describedby="gz-confirm-description"
      >
        <button
          type="button"
          className="gz-confirm-close"
          onClick={onCancel}
          aria-label="Close confirmation dialog"
          disabled={busy}
        >
          <X size={20} />
        </button>

        <div className="gz-confirm-icon"><AlertTriangle size={28} /></div>
        <p className="gz-confirm-eyebrow">PERMANENT DELETION</p>
        <h2 id="gz-confirm-title">{title}</h2>
        <p id="gz-confirm-description" className="gz-confirm-description">{description}</p>
        <div className="gz-confirm-warning">
          <strong>All of the following will be permanently deleted:</strong>
          <p>{consequences}</p>
          <span>This action cannot be undone.</span>
        </div>
        <div className="gz-confirm-actions">
          <button ref={cancelRef} type="button" className="gz-confirm-cancel" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="gz-confirm-delete" onClick={onConfirm} disabled={busy}>
            <Trash2 size={17} />
            {busy ? "Deleting..." : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
