import { useEffect, useRef, useState } from 'react';
import { PRIORITIES } from '../api.js';
import ErrorBox from './ErrorBox.jsx';
import { PlusIcon } from './Icons.jsx';

const EMPTY = { title: '', description: '', priority: 'medium', labels: '' };

// Used for both creating and editing. `initial` is set when editing.
export default function IssueForm({ initial, focusTrigger = 0, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    setForm(
      initial
        ? {
            title: initial.title,
            description: initial.description || '',
            priority: initial.priority,
            labels: (initial.labels || []).join(', '),
          }
        : EMPTY
    );
    setFieldError('');
    setError(null);
    if (initial) {
      titleRef.current?.focus();
    }
  }, [initial]);

  useEffect(() => {
    if (focusTrigger > 0) {
      titleRef.current?.focus();
    }
  }, [focusTrigger]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'title' && fieldError) setFieldError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const trimmedTitle = form.title.trim();
    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setFieldError('Title must be between 3 and 120 characters.');
      titleRef.current?.focus();
      return;
    }

    const parsedLabels = [
      ...new Set(
        form.labels
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean)
      ),
    ];

    setBusy(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: form.description.trim(),
        priority: form.priority,
        labels: parsedLabels,
      });
      if (!initial) setForm(EMPTY);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card issue-form" onSubmit={submit} noValidate>
      <div className="issue-form-header">
        <h2>{initial ? 'Edit issue' : 'New issue'}</h2>
        {initial && <span className="editing-pill">Editing</span>}
      </div>

      <div className="field">
        <label htmlFor="issue-title">Title</label>
        <input
          ref={titleRef}
          id="issue-title"
          name="title"
          type="text"
          value={form.title}
          onChange={onChange}
          placeholder="e.g. Login modal overflows on mobile"
          maxLength={120}
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? 'issue-title-err' : 'issue-title-hint'}
        />
        {fieldError ? (
          <span id="issue-title-err" className="field-error">
            {fieldError}
          </span>
        ) : (
          <span id="issue-title-hint" className="field-hint">
            3–120 characters
          </span>
        )}
      </div>

      <div className="field">
        <label htmlFor="issue-description">Description</label>
        <textarea
          id="issue-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={onChange}
          placeholder="Steps to reproduce, expected behavior, or context…"
          maxLength={2000}
        />
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="issue-priority">Priority</label>
          <select id="issue-priority" name="priority" value={form.priority} onChange={onChange}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="issue-labels">Labels</label>
          <input
            id="issue-labels"
            name="labels"
            type="text"
            value={form.labels}
            onChange={onChange}
            placeholder="ui, auth, api"
            aria-describedby="issue-labels-hint"
          />
          <span id="issue-labels-hint" className="field-hint">
            Comma-separated (max 5)
          </span>
        </div>
      </div>

      <ErrorBox error={error} />

      <div className="issue-form-actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? <span className="spinner" aria-hidden="true" /> : !initial && <PlusIcon size={15} />}
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Create issue'}
        </button>
        {initial && (
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
