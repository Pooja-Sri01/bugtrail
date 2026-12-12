import { STATUSES, label } from '../api.js';
import { LayersIcon, StatusIcon } from './Icons.jsx';

export default function StatsBar({ stats, activeStatus = '', onSelectStatus }) {
  if (!stats) {
    return (
      <section className="stats-grid" aria-label="Issue statistics loading">
        {Array.from({ length: 5 }).map((_, i) => (
          <div className="stat-card" key={`stat-skel-${i}`}>
            <div className="skeleton-line w-60" />
            <div className="skeleton-line w-40" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="stats-grid" aria-label="Issue summary metrics">
      <button
        type="button"
        className={`stat-card ${activeStatus === '' ? 'active' : ''}`}
        onClick={() => onSelectStatus?.('')}
        aria-pressed={activeStatus === ''}
      >
        <div className="stat-top">
          <span className="stat-label">Total Issues</span>
          <span className="stat-icon">
            <LayersIcon size={15} />
          </span>
        </div>
        <span className="stat-num">{stats.total}</span>
      </button>

      {STATUSES.map((s) => (
        <button
          type="button"
          className={`stat-card s-${s} ${activeStatus === s ? 'active' : ''}`}
          key={s}
          onClick={() => onSelectStatus?.(activeStatus === s ? '' : s)}
          aria-pressed={activeStatus === s}
        >
          <div className="stat-top">
            <span className="stat-label">{label(s)}</span>
            <span className="stat-icon">
              <StatusIcon status={s} size={15} />
            </span>
          </div>
          <span className="stat-num">{stats.status[s] ?? 0}</span>
        </button>
      ))}
    </section>
  );
}
