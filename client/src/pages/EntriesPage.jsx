import { useCallback, useEffect, useState } from 'react';
import { createEntry, deleteEntry, listEntries, updateEntry } from '../api/entries.api.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import EntryForm from '../components/EntryForm.jsx';
import EntryTable from '../components/EntryTable.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Filters from '../components/Filters.jsx';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { downloadCsv, entriesToCsv } from '../utils/exportCsv.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const DEFAULT_FILTERS = {
  kind: '',
  category: '',
  q: '',
  from: '',
  to: '',
  sort: 'newest',
};

export default function EntriesPage() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Entries - PocketLedger';
  }, []);

  const fetchEntries = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const result = await listEntries({ ...filters, page: targetPage, limit: 10 });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchEntries(page);
  }, [fetchEntries, page]);

  const handleFilterChange = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  }, []);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  function openCreate() {
    setEditingEntry(null);
    setFormOpen(true);
  }

  function openEdit(entry) {
    setEditingEntry(entry);
    setFormOpen(true);
  }

  async function handleSave(payload) {
    if (editingEntry) {
      await updateEntry(editingEntry._id, payload);
      showToast('Entry updated', 'success');
    } else {
      await createEntry(payload);
      showToast('Entry added', 'success');
    }
    setFormOpen(false);
    setEditingEntry(null);
    await fetchEntries(page);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEntry(pendingDelete._id);
      showToast('Entry deleted', 'success');
      const shouldStepBack = data.items.length === 1 && page > 1;
      setPendingDelete(null);
      if (shouldStepBack) {
        setPage(page - 1);
      } else {
        await fetchEntries(page);
      }
    } catch (err) {
      showToast(getErrorMessage(err).message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  function handleExportCsv() {
    if (data.items.length === 0) return;
    downloadCsv(entriesToCsv(data.items), 'pocketledger-entries.csv');
    showToast('Entries exported as CSV', 'success');
  }

  return (
    <div>
      <div className="page-header">
        <h1>Entries</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading || Boolean(error) || data.items.length === 0}
            onClick={handleExportCsv}
          >
            Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Add entry
          </button>
        </div>
      </div>

      <Filters filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      <section className="card">
        {loading && <Loader label="Loading entries..." />}

        {!loading && error && (
          <ErrorState
            title="Could not load entries"
            message={error}
            onRetry={() => fetchEntries(page)}
          />
        )}

        {!loading && !error && data.items.length === 0 && (
          <EmptyState
            title="No entries found"
            description="Try adjusting your filters or add a new entry."
            action={
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                Add entry
              </button>
            }
          />
        )}

        {!loading && !error && data.items.length > 0 && (
          <>
            <EntryTable
              items={data.items}
              onEdit={openEdit}
              onDelete={setPendingDelete}
            />
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      {formOpen && (
        <EntryForm
          entry={editingEntry}
          onSubmit={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditingEntry(null);
          }}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete entry"
          message={`Delete "${pendingDelete.title}"? This action cannot be undone.`}
          busy={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
