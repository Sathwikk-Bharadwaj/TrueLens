import { ImageOff } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({ icon, title, description, children }) {
  const Icon = icon || ImageOff;
  return (
    <div className="empty-state">
      <Icon className="empty-state__icon" size={40} aria-hidden="true" />
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__desc">{description}</p>}
      {children && <div className="empty-state__actions">{children}</div>}
    </div>
  );
}
