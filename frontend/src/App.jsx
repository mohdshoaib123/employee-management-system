import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import EmployeeDetailModal from './components/EmployeeDetailModal';
import EmployeeFormModal from './components/EmployeeFormModal';
import EmployeeTable from './components/EmployeeTable';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import Toast from './components/Toast';
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  resetMockEmployees,
  updateEmployee,
} from './services/employeeApi';
import { DEPARTMENTS } from './utils/formatters';

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Modals / Drawers
  const [formModal, setFormModal] = useState({
    isOpen: false,
    mode: 'create',
    employee: null,
  });
  const [detailEmployee, setDetailEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllEmployees();
      setEmployees(data);
    } catch (err) {
      setError(
        err?.message || 'Unable to fetch employee records. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAllEmployees()
      .then((data) => {
        if (active) setEmployees(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.message || 'Unable to fetch employee records. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const availableDepartments = useMemo(() => {
    const set = new Set(DEPARTMENTS);
    employees.forEach((emp) => {
      if (emp.department) set.add(emp.department);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [employees]);

  const statusCounts = useMemo(() => {
    const active = employees.filter((emp) => emp.status === 'Active').length;
    const inactive = employees.filter((emp) => emp.status === 'Inactive').length;
    return {
      all: employees.length,
      active,
      inactive,
    };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return employees.filter((emp) => {
      if (statusFilter !== 'All' && emp.status !== statusFilter) {
        return false;
      }
      if (
        departmentFilter !== 'All' &&
        emp.department !== departmentFilter
      ) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        emp.name,
        emp.email,
        emp.phone,
        emp.department,
        emp.designation,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [employees, searchQuery, statusFilter, departmentFilter]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDepartmentFilter('All');
  };

  const openCreateModal = () => {
    setFormModal({ isOpen: true, mode: 'create', employee: null });
  };

  const openEditModal = (employee) => {
    setDetailEmployee(null);
    setFormModal({ isOpen: true, mode: 'edit', employee });
  };

  const closeFormModal = () => {
    setFormModal({ isOpen: false, mode: 'create', employee: null });
  };

  const handleFormSubmit = async (values) => {
    if (formModal.mode === 'edit' && formModal.employee) {
      const updated = await updateEmployee(formModal.employee._id, values);
      setEmployees((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      closeFormModal();
      showToast(`Updated ${updated.name}'s record.`);
      return;
    }

    const created = await createEmployee(values);
    setEmployees((prev) => [created, ...prev]);
    closeFormModal();
    showToast(`Added ${created.name} to directory.`);
  };

  const handleRequestDelete = (employee) => {
    setDetailEmployee(null);
    setDeleteTarget(employee);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEmployee(deleteTarget._id);
      setEmployees((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );
      showToast(`Removed ${deleteTarget.name} from directory.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Failed to delete employee.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      const fresh = await resetMockEmployees();
      setEmployees(fresh);
      handleClearFilters();
      showToast('Sample employee directory restored.');
    } catch {
      showToast('Could not reset sample data.', 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="app-shell">
      <Header
        onAddClick={openCreateModal}
        onResetDemo={handleResetDemo}
        resetting={resetting}
      />

      <main className="container main-content">
        <StatsCards employees={employees} />

        <section className="directory-card" aria-label="Employee Directory">
          <div className="directory-header">
            <div>
              <h2>Employee Directory</h2>
              <p className="directory-subtitle">
                {loading
                  ? 'Loading employee records...'
                  : `Showing ${filteredEmployees.length} of ${employees.length} employee${
                      employees.length === 1 ? '' : 's'
                    }`}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={fetchEmployees}
              disabled={loading}
              title="Refresh directory"
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>

          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            departmentFilter={departmentFilter}
            onDepartmentChange={setDepartmentFilter}
            departments={availableDepartments}
            counts={statusCounts}
            onClearFilters={handleClearFilters}
          />

          <EmployeeTable
            employees={filteredEmployees}
            totalCount={employees.length}
            loading={loading}
            error={error}
            onRetry={fetchEmployees}
            onView={setDetailEmployee}
            onEdit={openEditModal}
            onDelete={handleRequestDelete}
            onAddClick={openCreateModal}
            onClearFilters={handleClearFilters}
          />
        </section>
      </main>

      {formModal.isOpen && (
        <EmployeeFormModal
          key={`${formModal.mode}-${formModal.employee?._id || 'new'}`}
          mode={formModal.mode}
          employee={formModal.employee}
          onClose={closeFormModal}
          onSubmit={handleFormSubmit}
        />
      )}

      <EmployeeDetailModal
        employee={detailEmployee}
        onClose={() => setDetailEmployee(null)}
        onEdit={openEditModal}
        onDelete={handleRequestDelete}
      />

      <DeleteConfirmModal
        employee={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
