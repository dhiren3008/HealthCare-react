import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import apiClient, { getErrorMessage } from '../api/client';
import DoctorDetailsModal from './DoctorDetailsModal';
import DoctorForm from './DoctorForm';
import DeleteModal from './DeleteModal';
import LoadingState from './LoadingState';
import Pagination from './Pagination';
import { paginateItems } from '../utils/pagination';

const DOCTORS_PER_PAGE = 6;

const AVAILABILITY_CLASS = {
  Available: 'badge-available',
  Busy: 'badge-busy',
  'On Leave': 'badge-leave',
};

const getNextDoctorId = (list) => {
  let maxNum = 0;

  for (const doctor of list) {
    const match = String(doctor.id).match(/^D(\d+)$/i);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  return 'D' + String(maxNum + 1).padStart(3, '0');
};

const DoctorDirectory = ({ onDoctorsLoaded }) => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [searchName, setSearchName] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [experienceSort, setExperienceSort] = useState('none');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deletingDoctor, setDeletingDoctor] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchDoctors = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await apiClient.get('/doctors', {
          signal: controller.signal,
        });
        const list = Array.isArray(response.data) ? response.data : [];
        setDoctors(list);
        if (onDoctorsLoaded) {
          onDoctorsLoaded(list);
        }
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setError(getErrorMessage(err, 'Failed to load doctors.'));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDoctors();

    return () => {
      controller.abort();
    };
  }, [refreshKey, onDoctorsLoaded]);

  const specializations = [
    'All',
    ...Array.from(new Set(doctors.map((doc) => doc.specialization))).sort(),
  ];

  const query = searchName.trim().toLowerCase();

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesName = doctor.name.toLowerCase().includes(query);
    const matchesSpecialization =
      specializationFilter === 'All' ||
      doctor.specialization === specializationFilter;
    const matchesAvailability =
      availabilityFilter === 'All' ||
      doctor.availability === availabilityFilter;

    return matchesName && matchesSpecialization && matchesAvailability;
  });

  const sortedDoctors = [...filteredDoctors];
  if (experienceSort === 'exp-desc') {
    sortedDoctors.sort((a, b) => b.experience - a.experience);
  } else if (experienceSort === 'exp-asc') {
    sortedDoctors.sort((a, b) => a.experience - b.experience);
  }

  const {
    paginatedItems: paginatedDoctors,
    safePage,
    totalPages,
  } = paginateItems(sortedDoctors, currentPage, DOCTORS_PER_PAGE);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleClearFilters = () => {
    setSearchName('');
    setSpecializationFilter('All');
    setAvailabilityFilter('All');
    setExperienceSort('none');
    setCurrentPage(1);
  };

  const handleOpenAdd = () => {
    setEditingDoctor(null);
    setSaveError('');
    setShowForm(true);
  };

  const handleOpenEdit = (doctor) => {
    setEditingDoctor(doctor);
    setSaveError('');
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingDoctor(null);
    setSaveError('');
  };

  const handleSaveDoctor = async (formData) => {
    setIsSaving(true);
    setSaveError('');

    try {
      let updatedDoctors;

      if (editingDoctor) {
        const response = await apiClient.patch(
          `/doctors/${editingDoctor.id}`,
          formData
        );
        updatedDoctors = doctors.map((doc) =>
          doc.id === editingDoctor.id ? response.data : doc
        );
      } else {
        const newDoctor = {
          id: getNextDoctorId(doctors),
          ...formData,
        };
        const response = await apiClient.post('/doctors', newDoctor);
        updatedDoctors = [response.data, ...doctors];
        setCurrentPage(1);
      }

      setDoctors(updatedDoctors);
      if (onDoctorsLoaded) {
        onDoctorsLoaded(updatedDoctors);
      }
      handleCloseForm();
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save doctor.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDoctor) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      await apiClient.delete(`/doctors/${deletingDoctor.id}`);
      const updatedDoctors = doctors.filter(
        (doc) => doc.id !== deletingDoctor.id
      );
      setDoctors(updatedDoctors);
      if (onDoctorsLoaded) {
        onDoctorsLoaded(updatedDoctors);
      }
      setDeletingDoctor(null);
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Failed to delete doctor.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Doctors ({loading ? '...' : sortedDoctors.length})</h2>
        <div className='action-buttons'>
          <button
            type='button'
            className='btn-primary'
            onClick={handleOpenAdd}
          >
            + Add Doctor
          </button>
        </div>
      </div>

      <div className='controls'>
        <input
          type='text'
          maxLength={60}
          className='search-input'
          placeholder='Search doctor by name...'
          value={searchName}
          onChange={(e) => {
            setSearchName(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          className='filter-select'
          value={specializationFilter}
          onChange={(e) => {
            setSpecializationFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Filter by specialization'
        >
          {specializations.map((spec) => (
            <option key={spec} value={spec}>
              {spec === 'All' ? 'All Specializations' : spec}
            </option>
          ))}
        </select>
        <select
          className='filter-select'
          value={availabilityFilter}
          onChange={(e) => {
            setAvailabilityFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Filter by availability'
        >
          <option value='All'>All Availability</option>
          <option value='Available'>Available</option>
          <option value='Busy'>Busy</option>
          <option value='On Leave'>On Leave</option>
        </select>
        <select
          className='filter-select'
          value={experienceSort}
          onChange={(e) => {
            setExperienceSort(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Sort by experience'
        >
          <option value='none'>Sort: Default</option>
          <option value='exp-desc'>Experience: High to Low</option>
          <option value='exp-asc'>Experience: Low to High</option>
        </select>
      </div>

      {loading && <LoadingState message='Loading doctors directory...' />}

      {!loading && error && (
        <div className='error-state' role='alert'>
          <p className='error-state-title'>Unable to load doctors</p>
          <p className='error-state-message'>{error}</p>
          <button type='button' className='btn-primary' onClick={handleRefresh}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && sortedDoctors.length === 0 && (
        <div className='empty-state'>
          <p>No doctors match your search or selected filters.</p>
          {(searchName ||
            specializationFilter !== 'All' ||
            availabilityFilter !== 'All' ||
            experienceSort !== 'none') && (
            <button
              type='button'
              className='btn-secondary empty-reset-btn'
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && sortedDoctors.length > 0 && (
        <>
          <div className='doctor-grid'>
            {paginatedDoctors.map((doctor) => {
            const badgeClass =
              AVAILABILITY_CLASS[doctor.availability] || 'badge-leave';

            return (
              <article
                key={doctor.id}
                className='doctor-card'
                onClick={() => setSelectedDoctor(doctor)}
              >
                <div className='doctor-card-top'>
                  <div>
                    <h3>{doctor.name}</h3>
                    <p className='doctor-specialty'>{doctor.specialization}</p>
                  </div>
                  <span className={`availability-badge ${badgeClass}`}>
                    {doctor.availability}
                  </span>
                </div>

                <div className='doctor-meta'>
                  <div className='doctor-meta-row'>
                    <span className='meta-label'>Qualification</span>
                    <span className='meta-value'>{doctor.qualification}</span>
                  </div>
                  <div className='doctor-meta-row'>
                    <span className='meta-label'>Experience</span>
                    <span className='meta-value'>
                      {doctor.experience}{' '}
                      {doctor.experience === 1 ? 'year' : 'years'}
                    </span>
                  </div>
                </div>

                <div className='doctor-card-footer'>
                  <span className='doctor-fee'>
                    Fee: &#8377;{doctor.consultationFee}
                  </span>
                  <div className='action-buttons'>
                    <button
                      type='button'
                      className='btn-view'
                      disabled={doctor.availability !== 'Available'}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/appointments', {
                          state: { doctorId: doctor.id },
                        });
                      }}
                    >
                      Book
                    </button>
                    <button
                      type='button'
                      className='btn-edit'
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(doctor);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type='button'
                      className='btn-delete'
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteError('');
                        setDeletingDoctor(doctor);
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

      <DoctorDetailsModal
        doctor={selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
      />

      {showForm && (
        <DoctorForm
          key={editingDoctor ? editingDoctor.id : 'new'}
          doctors={doctors}
          editingDoctor={editingDoctor}
          isSaving={isSaving}
          saveError={saveError}
          onSaveDoctor={handleSaveDoctor}
          onCancel={handleCloseForm}
        />
      )}

      {deletingDoctor && (
        <DeleteModal
          title='Delete Doctor'
          message={`Are you sure you want to delete ${deletingDoctor.name} (${deletingDoctor.id})?`}
          error={deleteError}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            if (!isDeleting) {
              setDeletingDoctor(null);
              setDeleteError('');
            }
          }}
        />
      )}
    </div>
  );
};

export default DoctorDirectory;
