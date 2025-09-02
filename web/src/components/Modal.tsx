// web/src/components/Modal.tsx
import './modal.css';

export default function Modal({
  open,
  title,
  onClose,
  children,
  width = 1100,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  width?: number;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="md-backdrop" onClick={onClose}>
      <div className="md-sheet" style={{ width }} onClick={(e) => e.stopPropagation()}>
        <div className="md-head">
          <div className="md-title">{title}</div>
          <button className="md-x" onClick={onClose}>×</button>
        </div>
        <div className="md-body">{children}</div>
      </div>
    </div>
  );
}
