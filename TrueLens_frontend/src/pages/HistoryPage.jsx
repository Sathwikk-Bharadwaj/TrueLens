import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, RefreshCw, ChevronRight, AlertCircle, Search, ArrowUpRight } from 'lucide-react';
import { getHistory, getHistoryItem } from '../services/apiClient';
import { getResult, saveResult } from '../utils/storage';
import VerdictBadge from '../components/common/VerdictBadge';
import ThreatBadge from '../components/common/ThreatBadge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ResultView from './ResultView';
import './HistoryPage.css';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [filterVerdict, setFilterVerdict] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const fetchHistoryData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHistory();
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || 'Failed to load investigation history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistoryData();
  }, [fetchHistoryData]);

  const handleRowClick = async (item) => {
    const cached = getResult(item.id);
    if (cached) {
      setSelectedResult(cached);
      return;
    }
    try {
      const remote = await getHistoryItem(item.id);
      if (remote) {
        saveResult(remote);
        setSelectedResult(remote);
        return;
      }
    } catch {
      /* fall back to summary below */
    }
    setSelectedResult({
      ...item,
      notes: ['Summary record retrieved from server memory. Full Grad-CAM activation map was not stored locally.'],
      metadata: {
        modelVersion: 'Recorded in session',
        preprocessing: 'default',
        device: 'server',
      },
    });
  };

  // Filter items
  const filteredHistory = history.filter(item => {
    const matchesFilter = filterVerdict === 'ALL' || item.verdict === filterVerdict;
    const matchesSearch = !searchTerm || (item.filename && item.filename.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.id && item.id.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  if (selectedResult) {
    return (
      <ResultView
        result={selectedResult}
        previewUrl={selectedResult.preview || selectedResult.heatmap || null}
        onReset={() => setSelectedResult(null)}
      />
    );
  }

  return (
    <div className="history-page">
      <div className="history-page__header">
        <div>
          <span className="eyebrow">Audit & Evidence Log</span>
          <h1 className="history-page__title display-heading">Investigation History</h1>
          <p className="history-page__subtitle">
            Review previously analyzed media and inspect returned forensic findings.
          </p>
        </div>
        <div className="history-page__actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchHistoryData}
            loading={loading}
            icon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/analyze')}
          >
            + New Investigation
          </Button>
        </div>
      </div>

      {/* Persistence Note */}
      <div className="history-page__notice">
        <AlertCircle size={15} aria-hidden="true" />
        <span>History is kept in server memory and clears when the service restarts.</span>
      </div>

      {error && (
        <div className="history-page__error" role="alert">
          <p>{error}</p>
          <Button variant="ghost" size="sm" onClick={fetchHistoryData}>
            Retry
          </Button>
        </div>
      )}

      {/* Controls: Search and Filter (only shown if there's history) */}
      {!loading && history.length > 0 && (
        <div className="history-page__toolbar">
          <div className="history-page__search">
            <Search size={15} className="history-page__search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Filter by filename or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="history-page__search-input"
            />
          </div>

          <div className="history-page__filters">
            {['ALL', 'AUTHENTIC', 'INCONCLUSIVE', 'DEEPFAKE'].map((verdict) => (
              <button
                key={verdict}
                type="button"
                className={`history-filter-btn ${filterVerdict === verdict ? 'history-filter-btn--active' : ''}`}
                onClick={() => setFilterVerdict(verdict)}
              >
                {verdict}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && history.length === 0 && !error && (
        <EmptyState
          icon={HistoryIcon}
          title="No analyses yet."
          description="Upload an image to run your first analysis."
        >
          <Button variant="primary" size="md" onClick={() => navigate('/analyze')}>
            Start Investigation
          </Button>
        </EmptyState>
      )}

      {/* Table of investigations */}
      {!loading && history.length > 0 && (
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th scope="col">Case ID</th>
                <th scope="col">Media Source</th>
                <th scope="col">Verdict</th>
                <th scope="col">Model Confidence</th>
                <th scope="col">Threat Assessment</th>
                <th scope="col">Timestamp</th>
                <th scope="col" aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="history-table__empty-filtered">
                    No records match the current filters.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((row) => (
                  <tr
                    key={row.id}
                    className="history-table__row"
                    onClick={() => handleRowClick(row)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleRowClick(row); }}
                  >
                    <td className="history-table__id">
                      INV-{row.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="history-table__filename">
                      {row.filename || 'Untitled'}
                    </td>
                    <td>
                      <VerdictBadge verdict={row.verdict} size="sm" />
                    </td>
                    <td className="history-table__confidence">
                      {typeof row.confidence === 'number' ? `${row.confidence}%` : 'N/A'}
                    </td>
                    <td>
                      <ThreatBadge level={row.threatLevel} />
                    </td>
                    <td className="history-table__timestamp">
                      {row.timestamp ? new Date(row.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'N/A'}
                    </td>
                    <td className="history-table__action">
                      <span className="history-table__action-btn">
                        View <ChevronRight size={14} />
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
