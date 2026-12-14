import { useEffect, useState } from 'react';
import axios from 'axios';
import apiClient, { getErrorMessage } from '../api/client';
import LoadingState from './LoadingState';
import DepartmentDetails from './DepartmentDetails';
import DepartmentForm from './DepartmentForm';
import DeleteModal from './DeleteModal';
import ManageSpecializationsModal from './ManageSpecializationsModal';
import Pagination from './Pagination';
import { paginateItems } from '../utils/pagination';

const DEPARTMENTS_PER_PAGE = 6;

const getNextDepartmentId = (list) => {
  let maxNum = 0;

  for (const dept of list) {
    const match = String(dept.id).match(/^DEP(\d+)$/i);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  return 'DEP' + String(maxNum + 1).padStart(3, '0');
};

const getNextSpecializationId = (departments) => {
  let maxNum = 0;

  for (const dept of departments) {
    const specs = dept.specializations || [];
    for (const spec of specs) {
      const match = String(spec.id).match(/^S(\d+)$/i);
      if (match) {
        const num = Number(match[1]);
        if (num > maxNum) {
          maxNum = num;
        }
      }
    }
  }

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
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(null);
  const [managingDepartmentId, setManagingDepartmentId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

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

  const {
    paginatedItems: paginatedDepartments,
    safePage,
    totalPages,
  } = paginateItems(filteredDepartments, currentPage, DEPARTMENTS_PER_PAGE);

  const selectedDepartment =
    departments.find((department) => department.id === selectedDepartmentId) ||
    null;

  const managedDepartment =
    departments.find((department) => department.id === managingDepartmentId) ||
    null;

  const getMatchingDoctors = (specializationName) => {
    const target = (specializationName || '').trim().toLowerCase();
    return doctors.filter(
      (doc) => (doc.specialization || '').trim().toLowerCase() === target
    );
  };

  const handleClearFilters = () => {
    setSearchName('');
    setStatusFilter('All');
    setCurrentPage(1);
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
    if (isSaving) {
      return;
    }

    setIsSaving(true);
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
        setCurrentPage(1);
      }

      setSaveError('');
      handleCloseForm();
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save department.'));
    } finally {
      setIsSaving(false);
    }
  };

  const patchDoctorSpecialization = async (doctorId, specializationName) => {
    const response = await apiClient.patch(`/doctors/${doctorId}`, {
      specialization: specializationName,
    });
    const updatedDoctor = response.data;
    setDoctors((prev) =>
      prev.map((doc) => (doc.id === doctorId ? updatedDoctor : doc))
    );
  };

  // Shared helper so Add, Edit, and Delete specialization all save the same way
  const saveDepartmentSpecializations = async (
    departmentId,
    nextSpecializations
  ) => {
    const response = await apiClient.patch(`/departments/${departmentId}`, {
      specializations: nextSpecializations,
    });
    const updatedDepartment = response.data;
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === departmentId ? updatedDepartment : dept
      )
    );
  };

  const handleAddSpecialization = async (departmentId, specName, doctorId) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept || isSaving) {
      return false;
    }

    const newSpec = {
      id: getNextSpecializationId(departments),
      name: specName,
    };
    const nextSpecializations = [...(targetDept.specializations || []), newSpec];

    setIsSaving(true);
    try {
      await saveDepartmentSpecializations(departmentId, nextSpecializations);
      if (doctorId) {
        await patchDoctorSpecialization(doctorId, specName);
      }
      setSaveError('');
      return true;
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to add specialization.'));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateSpecialization = async (departmentId, specId, specName) => {
    const targetDept = departments.find((dept) => dept.id === departmentId);
    if (!targetDept || isSaving) {
      return false;
    }

    const oldSpec = (targetDept.specializations || []).find(
      (spec) => spec.id === specId
    );
    const nextSpecializations = (targetDept.specializations || []).map((spec) =>
      spec.id === specId ? { ...spec, name: specName } : spec
    );

    setIsSaving(true);
    try {
      await saveDepartmentSpecializations(departmentId, nextSpecializations);

      if (
        oldSpec &&
        oldSpec.name.trim().toLowerCase() !== specName.trim().toLowerCase()
      ) {
        const matchingDoctors = getMatchingDoctors(oldSpec.name);
        for (const doc of matchingDoctors) {
          await patchDoctorSpecialization(doc.id, specName);
        }
      }

      setSaveError('');
      return true;
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to update specialization.'));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssignDoctor = async (doctorId, specializationName) => {
    if (!doctorId || isSaving) {
      return false;
    }

    setIsSaving(true);
    try {
      await patchDoctorSpecialization(doctorId, specializationName);
      setSaveError('');
      return true;
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to assign doctor.'));
      return false;
    } finally {
      setIsSaving(false);
    }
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
    if (!deleteTarget || isSaving) {
      return;
    }

    if (deleteTarget.type === 'department') {
      const dept = deleteTarget.department;
      setIsSaving(true);
      try {
        await apiClient.delete(`/departments/${dept.id}`);
        setDepartments((prev) => prev.filter((item) => item.id !== dept.id));
        if (selectedDepartmentId === dept.id) {
          setSelectedDepartmentId(null);
        }
        if (managingDepartmentId === dept.id) {
          setManagingDepartmentId(null);
        }
        if (editingDepartment && editingDepartment.id === dept.id) {
          handleCloseForm();
        }
        setSaveError('');
        setDeleteTarget(null);
      } catch (err) {
        setSaveError(getErrorMessage(err, 'Failed to delete department.'));
      } finally {
        setIsSaving(false);
      }
      return;
    }

    if (deleteTarget.type === 'specialization') {
      const { department, specialization } = deleteTarget;
      const targetDept = departments.find((dept) => dept.id === department.id);
      if (!targetDept) {
        setDeleteTarget(null);
        return;
      }

      const nextSpecializations = (targetDept.specializations || []).filter(
        (spec) => spec.id !== specialization.id
      );

      setIsSaving(true);
      try {
        await saveDepartmentSpecializations(department.id, nextSpecializations);
        setSaveError('');
        setDeleteTarget(null);
      } catch (err) {
        setSaveError(getErrorMessage(err, 'Failed to delete specialization.'));
      } finally {
        setIsSaving(false);
      }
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
    const assignedCount = getMatchingDoctors(
      deleteTarget.specialization.name
    ).length;
    deleteTitle = 'Delete Specialization';
    deleteMessage = `Are you sure you want to delete "${deleteTarget.specialization.name}" from ${deleteTarget.department.name}?`;
    if (assignedCount > 0) {
      deleteWarning = `${assignedCount} ${
        assignedCount === 1 ? 'doctor is' : 'doctors are'
      } currently assigned to this specialization.`;
    }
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

      {showForm && (
        <DepartmentForm
          key={editingDepartment ? editingDepartment.id : 'new'}
          departments={departments}
          editingDepartment={editingDepartment}
          saveError={saveError}
          isSaving={isSaving}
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
          onChange={(e) => {
            setSearchName(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          className='filter-select'
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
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
            <>
              <div className='doctor-grid department-grid'>
                {paginatedDepartments.map((department) => {
                const isActive = department.status === 'Active';
                const specCount = (department.specializations || []).length;

                return (
                  <article
                    key={department.id}
                    className='doctor-card'
                    onClick={() => {
                      setSaveError('');
                      setSelectedDepartmentId(department.id);
                    }}
                  >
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
                          onClick={(e) => {
                            e.stopPropagation();
                            setSaveError('');
                            setManagingDepartmentId(department.id);
                          }}
                        >
                          Specializations
                        </button>
                        <button
                          type='button'
                          className='btn-edit'
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditClick(department);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type='button'
                          className='btn-delete'
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRequestDeleteDepartment(department);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}

          <DepartmentDetails
            key={selectedDepartment ? selectedDepartment.id : 'none'}
            department={selectedDepartment}
            getMatchingDoctors={getMatchingDoctors}
            onClose={() => setSelectedDepartmentId(null)}
          />

          <ManageSpecializationsModal
            key={managedDepartment ? `manage-${managedDepartment.id}` : 'manage-none'}
            department={managedDepartment}
            doctors={doctors}
            getMatchingDoctors={getMatchingDoctors}
            saveError={deleteTarget ? '' : saveError}
            isSaving={isSaving}
            onAddSpecialization={handleAddSpecialization}
            onUpdateSpecialization={handleUpdateSpecialization}
            onAssignDoctor={handleAssignDoctor}
            onRequestDeleteSpecialization={handleRequestDeleteSpecialization}
            onClose={() => {
              if (!isSaving) {
                setManagingDepartmentId(null);
                setSaveError('');
              }
            }}
          />

          {deleteTarget && (
            <DeleteModal
              title={deleteTitle}
              message={deleteMessage}
              warning={deleteWarning}
              error={saveError}
              isDeleting={isSaving}
              onConfirm={handleConfirmDelete}
              onCancel={() => {
                if (!isSaving) {
                  setDeleteTarget(null);
                  setSaveError('');
                }
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

export default DepartmentManagement;
