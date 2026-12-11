import { useEffect, useState } from 'react';
import axios from 'axios';
import apiClient, { getErrorMessage } from '../api/client';
import LoadingState from './LoadingState';
import DepartmentDetails from './DepartmentDetails';
import DepartmentForm from './DepartmentForm';
import DeleteModal from './DeleteModal';

const getNextDepartmentId = (list) => {
  const maxNum = list.reduce((max, dept) => {
    const num = parseInt(String(dept.id).replace(/^DEP/i, ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return 'DEP' + String(maxNum + 1).padStart(3, '0');
};

const getNextSpecializationId = (departments) => {
  let maxNum = 0;

  departments.forEach((dept) => {
    const specs = dept.specializations || [];
    specs.forEach((spec) => {
      const num = parseInt(String(spec.id).replace(/^S/i, ''), 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });
  });

  return 'S' + String(maxNum + 1).padStart(3, '0');
};

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [searchName, setSearchName] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadDepartments = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await apiClient.get('/departments', {
          signal: controller.signal,
        });
        const list = Array.isArray(response.data) ? response.data : [];
        setDepartments(list);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setError(getErrorMessage(err, 'Failed to load departments.'));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDepartments();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    const loadDoctors = async () => {
      try {
        const response = await apiClient.get('/doctors', {
          signal: controller.signal,
        });
        setDoctors(Array.isArray(response.data) ? response.data : []);
      } catch {
        // Keep doctors empty if fetch fails so departments still work
      }
    };

    loadDoctors();

    return () => {
      controller.abort();
    };
  }, []);

  const query = searchName.trim().toLowerCase();

  const filteredDepartments = departments.filter((department) => {
    const matchesName = department.name.toLowerCase().includes(query);
    const matchesStatus =
      statusFilter === 'All' || department.status === statusFilter;

    return matchesName && matchesStatus;
  });

  const selectedDepartment =
    departments.find((department) => department.id === selectedDepartmentId) ||
    null;

  const handleClearFilters = () => {
    setSearchName('');
    setStatusFilter('All');
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingDepartment(null);
    setSaveError('');
  };

  const handleEditClick = (department) => {
    setEditingDepartment(department);
    setSaveError('');
    setShowForm(true);
  };

  const handleSaveDepartment = async (formData) => {
    try {
      if (editingDepartment) {
        const response = await apiClient.patch(
          `/departments/${editingDepartment.id}`,
          formData
        );
        const updatedDepartment = response.data;
        setDepartments((prev) =>
          prev.map((dept) =>
            dept.id === editingDepartment.id ? updatedDepartment : dept
          )
        );
      } else {
        const newDepartment = {
          id: getNextDepartmentId(departments),
          ...formData,
          specializations: [],
        };
        const response = await apiClient.post('/departments', newDepartment);
        setDepartments((prev) => [response.data, ...prev]);
      }

      setSaveError('');
      handleCloseForm();
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save department.'));
    }
  };

  // Shared helper so Add, Edit, and Delete specialization all save the same way
  const saveDepartmentSpecializations = async (
    departmentId,
    nextSpecializations
  ) => {
    try {
      const response = await apiClient.patch(`/departments/${departmentId}`, {
        specializations: nextSpecializations,
      });
      const updatedDepartment = response.data;
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === departmentId ? updatedDepartment : dept
        )
      );
      setSaveError('');
      return true;
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to update specializations.'));
      return false;
    }
  };

  const handleAddSpecialization = (departmentId, specName) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept) {
      return Promise.resolve(false);
    }

    const newSpec = {
      id: getNextSpecializationId(departments),
      name: specName,
    };
    const nextSpecializations = [...(targetDept.specializations || []), newSpec];
    return saveDepartmentSpecializations(departmentId, nextSpecializations);
  };

  const handleUpdateSpecialization = (departmentId, specId, specName) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept) {
      return Promise.resolve(false);
    }

    const nextSpecializations = (targetDept.specializations || []).map((spec) =>
      spec.id === specId ? { ...spec, name: specName } : spec
    );
    return saveDepartmentSpecializations(departmentId, nextSpecializations);
  };

  const handleDeleteSpecialization = (departmentId, specId) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept) {
      return Promise.resolve(false);
    }

    const nextSpecializations = (targetDept.specializations || []).filter(
      (spec) => spec.id !== specId
    );
    return saveDepartmentSpecializations(departmentId, nextSpecializations);
  };

  const handleRequestDeleteDepartment = (department) => {
    setSaveError('');
    setDeleteTarget({ type: 'department', department });
  };

  const handleRequestDeleteSpecialization = (departmentId, specialization) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept) {
      return;
    }
    setSaveError('');
    setDeleteTarget({
      type: 'specialization',
      department: targetDept,
      specialization,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    if (deleteTarget.type === 'department') {
      const dept = deleteTarget.department;
      try {
        await apiClient.delete(`/departments/${dept.id}`);
        setDepartments((prev) => prev.filter((item) => item.id !== dept.id));
        if (selectedDepartmentId === dept.id) {
          setSelectedDepartmentId(null);
        }
        if (editingDepartment && editingDepartment.id === dept.id) {
          handleCloseForm();
        }
        setSaveError('');
      } catch (err) {
        setSaveError(getErrorMessage(err, 'Failed to delete department.'));
      } finally {
        setDeleteTarget(null);
      }
      return;
    }

    if (deleteTarget.type === 'specialization') {
      const { department, specialization } = deleteTarget;
      await handleDeleteSpecialization(department.id, specialization.id);
      setDeleteTarget(null);
    }
  };

  let deleteTitle = '';
  let deleteMessage = '';
  let deleteWarning = '';

  if (deleteTarget && deleteTarget.type === 'department') {
    const dept = deleteTarget.department;
    const specCount = (dept.specializations || []).length;
    deleteTitle = 'Delete Department';
    deleteMessage = `Are you sure you want to delete "${dept.name}" (${dept.id})?`;
    if (specCount > 0) {
      deleteWarning = `This will also delete ${specCount} ${
        specCount === 1 ? 'specialization' : 'specializations'
      } inside this department.`;
    }
  } else if (deleteTarget && deleteTarget.type === 'specialization') {
    deleteTitle = 'Delete Specialization';
    deleteMessage = `Are you sure you want to delete "${deleteTarget.specialization.name}" from ${deleteTarget.department.name}?`;
  }

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Departments ({loading ? '...' : filteredDepartments.length})</h2>
        <button
          type='button'
          className='btn-primary'
          onClick={() => {
            setEditingDepartment(null);
            setSaveError('');
            setShowForm(true);
          }}
        >
          + Add Department
        </button>
      </div>

      {saveError && (
        <p className='form-error' role='alert'>
          {saveError}
        </p>
      )}

      {showForm && (
        <DepartmentForm
          key={editingDepartment ? editingDepartment.id : 'new'}
          departments={departments}
          editingDepartment={editingDepartment}
          onSaveDepartment={handleSaveDepartment}
          onCancel={handleCloseForm}
        />
      )}

      <div className='controls'>
        <input
          type='text'
          maxLength={60}
          className='search-input'
          placeholder='Search department by name...'
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <select
          className='filter-select'
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label='Filter by status'
        >
          <option value='All'>All Statuses</option>
          <option value='Active'>Active</option>
          <option value='Inactive'>Inactive</option>
        </select>
      </div>

      {loading && <LoadingState message='Loading departments...' />}

      {!loading && error && (
        <div className='error-state' role='alert'>
          <p className='error-state-title'>Unable to load departments</p>
          <p className='error-state-message'>{error}</p>
          <button
            type='button'
            className='btn-primary'
            onClick={() => setRefreshKey((prev) => prev + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && departments.length === 0 && (
        <div className='empty-state'>
          <p>No departments found.</p>
        </div>
      )}

      {!loading && !error && departments.length > 0 && (
        <>
          {filteredDepartments.length === 0 ? (
            <div className='empty-state'>
              <p>No departments match your search or filter.</p>
              <button
                type='button'
                className='btn-secondary empty-reset-btn'
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className='doctor-grid department-grid'>
              {filteredDepartments.map((department) => {
                const isActive = department.status === 'Active';
                const specCount = (department.specializations || []).length;

                return (
                  <article key={department.id} className='doctor-card'>
                    <div className='doctor-card-top'>
                      <div>
                        <h3>{department.name}</h3>
                        <p className='doctor-specialty'>
                          {specCount}{' '}
                          {specCount === 1
                            ? 'Specialization'
                            : 'Specializations'}
                        </p>
                      </div>
                      <span
                        className={`availability-badge ${
                          isActive ? 'badge-available' : 'badge-leave'
                        }`}
                      >
                        {department.status}
                      </span>
                    </div>

                    <p className='meta-value'>
                      {department.description || 'No description added yet.'}
                    </p>

                    <div className='doctor-card-footer department-card-footer'>
                      <span className='meta-label'>{department.id}</span>
                      <div className='action-buttons department-actions'>
                        <button
                          type='button'
                          className='btn-view'
                          onClick={() => setSelectedDepartmentId(department.id)}
                        >
                          View Details
                        </button>
                        <button
                          type='button'
                          className='btn-edit'
                          onClick={() => handleEditClick(department)}
                        >
                          Edit
                        </button>
                        <button
                          type='button'
                          className='btn-delete'
                          onClick={() =>
                            handleRequestDeleteDepartment(department)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <DepartmentDetails
            key={selectedDepartment ? selectedDepartment.id : 'none'}
            department={selectedDepartment}
            doctors={doctors}
            onAddSpecialization={handleAddSpecialization}
            onUpdateSpecialization={handleUpdateSpecialization}
            onRequestDeleteSpecialization={handleRequestDeleteSpecialization}
            onClose={() => setSelectedDepartmentId(null)}
          />

          {deleteTarget && (
            <DeleteModal
              title={deleteTitle}
              message={deleteMessage}
              warning={deleteWarning}
              onConfirm={handleConfirmDelete}
              onCancel={() => setDeleteTarget(null)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default DepartmentManagement;
