import { useState } from 'react';
import { TRANSITIONS, label } from '../api.js';
import { EditIcon, PriorityIcon, StatusIcon, TrashIcon } from './Icons.jsx';

export default function IssueCard({ issue, onStatus, onEdit, onDelete }) {
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusChange = async (e) => {
    const nextStatus = e.target.value;
    if (!nextStatus) return;
    setUpdatingStatus(true);
    try {
      await onStatus(issue, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <article className={`card issue-card priority-${issue.priority}`}>
      <header className="issue-header">
        <div className="issue-title-group">
          <h3 className="issue-title">{issue.title}</h3>
        </div>
        <span className={`badge p-${issue.priority}`} title={`Priority: ${issue.priority}`}>
          <PriorityIcon priority={issue.priority} size={13} />
          {issue.priority}
        </span>
      </header>

      {issue.description && <p className="issue-description">{issue.description}</p>}

      {Array.isArray(issue.labels) && issue.labels.length > 0 && (
        <div className="issue-labels">
          {issue.labels.map((l, idx) => (
            <span key={`${l}-${idx}`} className="label-pill">
              {l}
            </span>
          ))}
        </div>
      )}

      <footer className="issue-footer">
        <div className="issue-meta">
          <span className={`badge s-${issue.status}`}>
            <StatusIcon status={issue.status} size={12} />
            {label(issue.status)}
          </span>
          <span className="issue-date">
            Created {new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        <div className="issue-actions">
          <select
            className="status-select"
            aria-label={`Change status for ${issue.title}`}
            value=""
            disabled={updatingStatus}
            onChange={handleStatusChange}
          >
            <option value="">{updatingStatus ? 'Updating…' : 'Move to…'}</option>
            {TRANSITIONS[issue.status].map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>

          <button type="button" className="action-btn" onClick={() => onEdit(issue)}>
            <EditIcon size={13} />
            Edit
          </button>

          <button type="button" className="action-btn danger" onClick={() => onDelete(issue)}>
            <TrashIcon size={13} />
            Delete
          </button>
        </div>
      </footer>
    </article>
  );
}
