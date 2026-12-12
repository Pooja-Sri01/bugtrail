import { useCallback, useEffect, useState } from 'react';
import { api, STATUSES, PRIORITIES, label } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatsBar from '../components/StatsBar.jsx';
import IssueForm from '../components/IssueForm.jsx';
import IssueCard from '../components/IssueCard.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  BugTrailLogo,
  CloseIcon,
  LayersIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  StatusIcon,
} from '../components/Icons.jsx';

const LIMIT = 6;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [issues, setIssues] = useState({ data: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' });
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);

  // Debounce search text only so initial load and dropdown filters feel instantaneous.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(filters.q), 250);
    return () => clearTimeout(t);
  }, [filters.q]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Drop empty filters so the API never sees blank enum values.
      const params = Object.fromEntries(
        Object.entries({
          status: filters.status,
          priority: filters.priority,
          q: debouncedQ.trim(),
          page,
          limit: LIMIT,
        }).filter(([, v]) => v !== '')
      );
      const [list, s] = await Promise.all([api.listIssues(params), api.stats()]);
      setIssues(list);
      setStats(s);
      setError(null);
    } catch (err) {
      // 401s never reach here as a banner: api.js broadcasts 'auth:unauthorized'
      // and AuthContext logs out centrally. Only real errors are shown.
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.priority, debouncedQ, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const setFilter = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ status: '', priority: '', q: '' });
    setDebouncedQ('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.q.trim());

  const handleCreate = async (body) => {
    await api.createIssue(body);
    await load();
  };

  const handleUpdate = async (body) => {
    await api.updateIssue(editing._id, body);
    setEditing(null);
    await load();
  };

  const handleStatus = async (issue, status) => {
    try {
      await api.updateStatus(issue._id, status);
      await load();
    } catch (err) {
      setError(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteIssue(deleteTarget._id);
      if (editing?._id === deleteTarget._id) setEditing(null);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteTarget(null);
      setError(err);
    } finally {
      setDeleting(false);
    }
  };

  const startNewIssue = () => {
    setEditing(null);
    setSidebarOpen(false);
    setFocusTrigger((n) => n + 1);
  };

  const selectSidebarStatus = (status) => {
    setFilter('status', status);
    setSidebarOpen(false);
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const headingTitle = filters.status ? `${label(filters.status)} Issues` : 'All Issues';

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Workspace navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <BugTrailLogo size={24} />
            <div className="sidebar-brand-text">
              <strong>BugTrail</strong>
              <span>Issue Tracker</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="sidebar-cta">
          <button type="button" className="primary" onClick={startNewIssue}>
            <PlusIcon size={15} />
            New issue
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Views</div>
          <button
            type="button"
            className={`nav-item ${filters.status === '' ? 'active' : ''}`}
            onClick={() => selectSidebarStatus('')}
          >
            <span className="nav-item-left">
              <LayersIcon size={15} />
              All issues
            </span>
            <span className="nav-count">{stats ? stats.total : '–'}</span>
          </button>

          <div className="sidebar-section-label">By Status</div>
          {STATUSES.map((s) => (
            <button
              type="button"
              key={s}
              className={`nav-item ${filters.status === s ? 'active' : ''}`}
              onClick={() => selectSidebarStatus(s)}
            >
              <span className="nav-item-left">
                <StatusIcon status={s} size={15} />
                {label(s)}
              </span>
              <span className="nav-count">{stats ? stats.status[s] ?? 0 : '–'}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="user-meta">
            <strong>{user?.name}</strong>
            <span>{user?.email || 'Signed in'}</span>
          </div>
          <button type="button" className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
            <LogoutIcon size={16} />
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <MenuIcon size={20} />
          </button>
          <div className="brand-lockup">
            <BugTrailLogo size={20} />
            <span>BugTrail</span>
          </div>
          <button type="button" className="icon-btn" onClick={logout} aria-label="Log out">
            <LogoutIcon size={17} />
          </button>
        </header>

        <main className="main-container">
          <div className="page-header">
            <div>
              <h1 style={{ textTransform: 'capitalize' }}>{headingTitle}</h1>
              <p className="muted small">Create, prioritize, and move bugs cleanly through your resolution workflow.</p>
            </div>
            <div className="page-header-actions">
              {loading && (
                <span className="sync-pill" role="status" aria-live="polite">
                  <span className="spinner" aria-hidden="true" />
                  Syncing…
                </span>
              )}
              <button type="button" className="btn-secondary" onClick={startNewIssue}>
                <PlusIcon size={15} />
                New issue
              </button>
            </div>
          </div>

          <StatsBar stats={stats} activeStatus={filters.status} onSelectStatus={(s) => setFilter('status', s)} />

          <div className="dashboard-columns">
            <aside className="form-column">
              <IssueForm
                initial={editing}
                focusTrigger={focusTrigger}
                onSubmit={editing ? handleUpdate : handleCreate}
                onCancel={() => setEditing(null)}
              />
            </aside>

            <section className="issues-column" aria-label="Issue list">
              <div className="filter-bar card">
                <div className="search-box">
                  <span className="search-icon">
                    <SearchIcon size={15} />
                  </span>
                  <input
                    type="search"
                    placeholder="Search issue titles…"
                    value={filters.q}
                    onChange={(e) => setFilter('q', e.target.value)}
                    aria-label="Search issues by title"
                  />
                  {filters.q && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setFilter('q', '')}
                      aria-label="Clear search query"
                    >
                      <CloseIcon size={14} />
                    </button>
                  )}
                </div>

                <select
                  className="filter-select"
                  value={filters.status}
                  onChange={(e) => setFilter('status', e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="">All statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {label(s).charAt(0).toUpperCase() + label(s).slice(1)}
                    </option>
                  ))}
                </select>

                <select
                  className="filter-select"
                  value={filters.priority}
                  onChange={(e) => setFilter('priority', e.target.value)}
                  aria-label="Filter by priority"
                >
                  <option value="">All priorities</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button type="button" className="btn-secondary clear-filters-btn" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>

              <ErrorBox error={error} />

              {loading && issues.data.length === 0 ? (
                <div className="issues-list" aria-label="Loading issues">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div className="card skeleton-card" key={`issue-skel-${i}`}>
                      <div className="skeleton-line w-60" />
                      <div className="skeleton-line w-90" />
                      <div className="skeleton-line w-40" />
                    </div>
                  ))}
                </div>
              ) : !loading && issues.data.length === 0 ? (
                <div className="card empty-state">
                  <div className="empty-state-icon">
                    <SearchIcon size={18} />
                  </div>
                  <h3>{hasActiveFilters ? 'No matching issues found' : 'No issues yet'}</h3>
                  <p>
                    {hasActiveFilters
                      ? 'Try adjusting your search query or resetting the active status and priority filters.'
                      : 'Log your first bug or task using the form to start tracking its lifecycle.'}
                  </p>
                  {hasActiveFilters ? (
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                      Clear all filters
                    </button>
                  ) : (
                    <button type="button" className="primary" onClick={startNewIssue}>
                      <PlusIcon size={15} />
                      Create your first issue
                    </button>
                  )}
                </div>
              ) : (
                <div className="issues-list">
                  {issues.data.map((issue) => (
                    <IssueCard
                      key={issue._id}
                      issue={issue}
                      onStatus={handleStatus}
                      onEdit={(item) => setEditing(item)}
                      onDelete={(item) => setDeleteTarget(item)}
                    />
                  ))}
                </div>
              )}

              {issues.pages > 1 && (
                <div className="pager">
                  <span className="pager-info">
                    Page {page} of {issues.pages} ({issues.total} total)
                  </span>
                  <div className="pager-controls">
                    <button type="button" className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                      ← Previous
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={page >= issues.pages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete issue"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete issue"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
