import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import RecentPatients from './components/RecentPatients';
import UpcomingAppointments from './components/UpcomingAppointments';
import PatientTable from './components/PatientTable';
import PatientForm from './components/PatientForm';
import DeleteModal from './components/DeleteModal';
import RegistrationForm from './components/RegistrationForm';
import RegisteredData from './components/RegisteredData';
import DoctorDirectory from './components/DoctorDirectory';
import DepartmentManagement from './components/DepartmentManagement';
import LoadingState from './components/LoadingState';
import apiClient, { getErrorMessage } from './api/client';

const PATIENTS_PER_PAGE = 10;

const getNextPatientId = (list) => {
  const maxNum = list.reduce((max, patient) => {
    const num = parseInt(String(patient.id).replace(/^P/i, ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return 'P' + String(maxNum + 1).padStart(3, '0');
};

const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');
  const [patientsRefreshKey, setPatientsRefreshKey] = useState(0);
  const [doctorCount, setDoctorCount] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('none');
  const [currentPage, setCurrentPage] = useState(1);
  const [registeredPatients, setRegisteredPatients] = useState([]);
  const [nextRegId, setNextRegId] = useState(1);
  const [editingRegistration, setEditingRegistration] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadPatients = async () => {
      setPatientsLoading(true);
      setPatientsError('');
      try {
        const response = await apiClient.get('/patients', {
          signal: controller.signal,
        });
        setPatients(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setPatientsError(getErrorMessage(err, 'Failed to load patients.'));
      } finally {
        if (!controller.signal.aborted) {
          setPatientsLoading(false);
        }
      }
    };

    loadPatients();

    return () => {
      controller.abort();
    };
  }, [patientsRefreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    const loadDoctorCount = async () => {
      try {
        const response = await apiClient.get('/doctors', {
          signal: controller.signal,
        });
        if (Array.isArray(response.data)) {
          setDoctorCount(response.data.length);
        }
      } catch {
        // DoctorDirectory handles and displays doctor fetch errors
      }
    };

    loadDoctorCount();

    return () => {
      controller.abort();
    };
  }, []);

  const handleDoctorsLoaded = useCallback((loadedDoctors) => {
    setDoctorCount(loadedDoctors.length);
  }, []);

  const query = searchText.trim().toLowerCase();
  const visiblePatients = patients.filter((patient) => {
    const nameMatches = patient.name.toLowerCase().includes(query);
    const mobileMatches = patient.contact.includes(query);
    const searchMatches = nameMatches || mobileMatches;

    const genderMatches =
      genderFilter === 'All' || patient.gender === genderFilter;
    const statusMatches =
      statusFilter === 'All' || patient.status === statusFilter;

    return searchMatches && genderMatches && statusMatches;
  });

  const sortedPatients = [...visiblePatients];

  if (sortBy === 'name-asc') {
    sortedPatients.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'name-desc') {
    sortedPatients.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortBy === 'date-desc') {
    sortedPatients.sort(
      (a, b) => new Date(b.registrationDate) - new Date(a.registrationDate)
    );
  } else if (sortBy === 'date-asc') {
    sortedPatients.sort(
      (a, b) => new Date(a.registrationDate) - new Date(b.registrationDate)
    );
  }

  const totalPages = Math.max(
    1,
    Math.ceil(sortedPatients.length / PATIENTS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PATIENTS_PER_PAGE;
  const paginatedPatients = sortedPatients.slice(
    startIndex,
    startIndex + PATIENTS_PER_PAGE
  );

  const handleDeleteClick = (patient) => {
    setDeletingPatient(patient);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPatient) {
      return;
    }

    try {
      await apiClient.delete(`/patients/${deletingPatient.id}`);
      setPatients((prev) =>
        prev.filter((patient) => patient.id !== deletingPatient.id)
      );
      setPatientsError('');
      setDeletingPatient(null);
    } catch (err) {
      setPatientsError(getErrorMessage(err, 'Failed to delete patient.'));
      setDeletingPatient(null);
    }
  };

  const handleEditClick = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPatient(null);
  };

  const handleSavePatient = async (patientData) => {
    try {
      if (editingPatient) {
        const response = await apiClient.put(
          `/patients/${editingPatient.id}`,
          {
            id: editingPatient.id,
            ...patientData,
          }
        );
        const updatedRecord = response.data;
        setPatients((prev) =>
          prev.map((patient) =>
            patient.id === editingPatient.id ? updatedRecord : patient
          )
        );
      } else {
        const newPatient = {
          id: getNextPatientId(patients),
          ...patientData,
        };
        const response = await apiClient.post('/patients', newPatient);
        setPatients((prev) => [response.data, ...prev]);
        setCurrentPage(1);
      }

      setPatientsError('');
      handleCloseForm();
    } catch (err) {
      setPatientsError(getErrorMessage(err, 'Failed to save patient.'));
    }
  };

  const handleSaveRegistration = (regData) => {
    if (editingRegistration) {
      const updatedList = registeredPatients.map((record) => {
        if (record.id === editingRegistration.id) {
          return {
            ...regData,
            id: editingRegistration.id,
          };
        }
        return record;
      });
      setRegisteredPatients(updatedList);
      setEditingRegistration(null);
    } else {
      const formattedId = 'R' + String(nextRegId).padStart(3, '0');
      const newRecord = {
        ...regData,
        id: formattedId,
      };
      setRegisteredPatients([newRecord, ...registeredPatients]);
      setNextRegId(nextRegId + 1);
    }

    setActiveTab('Registered Data');
  };

  const handleEditRegistration = (record) => {
    setEditingRegistration(record);
    setActiveTab('Registration');
  };

  const handleCancelEditRegistration = () => {
    setEditingRegistration(null);
  };

  const handleTabChange = (tab) => {
    setEditingRegistration(null);
    setActiveTab(tab);
  };

  let headerTitle = 'Healthcare Dashboard';
  let headerSubtitle = 'Overview of patients, doctors, and appointments';

  if (activeTab === 'Patients') {
    headerTitle = 'Patient Management';
    headerSubtitle = 'View, search, filter, and manage patients';
  } else if (activeTab === 'Registration') {
    headerTitle = 'Patient Registration';
    headerSubtitle = 'Register a patient and record medical information';
  } else if (activeTab === 'Registered Data') {
    headerTitle = 'Registered Data';
    headerSubtitle = 'View and edit submitted patient registrations';
  } else if (activeTab === 'Doctors') {
    headerTitle = 'Doctor Directory';
    headerSubtitle = 'Browse doctors, specializations, experience, and availability';
  } else if (activeTab === 'Departments') {
    headerTitle = 'Departments & Specializations';
    headerSubtitle = 'Manage hospital departments and their specializations';
  }

  return (
    <div className='dashboard'>
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />
      <div className='main'>
        <Header title={headerTitle} subtitle={headerSubtitle} />
        <div className='content'>
          {activeTab === 'Dashboard' && (
            <>
              <div className='stats'>
                <StatCard title='Total Patients' value={patients.length} />
                <StatCard title='Total Doctors' value={doctorCount} />
                <StatCard title="Today's Appointments" value={14} />
                <StatCard title='Completed Consultations' value={9} />
                <StatCard title='Pending Appointments' value={5} />
              </div>
              <div className='lists'>
                <RecentPatients />
                <UpcomingAppointments />
              </div>
            </>
          )}

          {activeTab === 'Patients' && (
            <div className='panel'>
              <div className='panel-header'>
                <h2>Patients ({patientsLoading ? '...' : sortedPatients.length})</h2>
                <div className='action-buttons'>
                  <button
                    type='button'
                    className='btn-primary'
                    onClick={() => {
                      setEditingPatient(null);
                      setShowForm(true);
                    }}
                  >
                    + Add Patient
                  </button>
                </div>
              </div>

              {showForm && (
                <PatientForm
                  patients={patients}
                  editingPatient={editingPatient}
                  onSavePatient={handleSavePatient}
                  onCancel={handleCloseForm}
                />
              )}

              {deletingPatient && (
                <DeleteModal
                  patient={deletingPatient}
                  onConfirm={handleConfirmDelete}
                  onCancel={() => setDeletingPatient(null)}
                />
              )}

              <div className='controls'>
                <input
                  type='text'
                  maxLength={50}
                  className='search-input'
                  placeholder='Search by name or mobile...'
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                <select
                  className='filter-select'
                  value={genderFilter}
                  onChange={(e) => {
                    setGenderFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value='All'>All Genders</option>
                  <option value='Male'>Male</option>
                  <option value='Female'>Female</option>
                  <option value='Other'>Other</option>
                </select>
                <select
                  className='filter-select'
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value='All'>All Statuses</option>
                  <option value='Active'>Active</option>
                  <option value='Admitted'>Admitted</option>
                  <option value='Discharged'>Discharged</option>
                </select>
                <select
                  className='filter-select'
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value='none'>Sort: Default</option>
                  <option value='name-asc'> Name(A-Z)</option>
                  <option value='name-desc'> Name(Z-A)</option>
                  <option value='date-desc'> Newest First</option>
                  <option value='date-asc'> Oldest First</option>
                </select>
              </div>

              {patientsLoading && <LoadingState message='Loading patients...' />}

              {!patientsLoading && patientsError && (
                <div className='error-state' role='alert'>
                  <p className='error-state-title'>Unable to sync patients</p>
                  <p className='error-state-message'>{patientsError}</p>
                  <button
                    type='button'
                    className='btn-primary'
                    onClick={() => setPatientsRefreshKey((k) => k + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {!patientsLoading && !patientsError && (
                <>
                  <PatientTable
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                    patients={paginatedPatients}
                  />

                  {totalPages > 1 && (
                    <div className='pagination'>
                      <button
                        type='button'
                        className='btn-secondary'
                        disabled={safePage === 1}
                        onClick={() => setCurrentPage(safePage - 1)}
                      >
                        Prev
                      </button>

                      <span className='pagination-info'>
                        Page {safePage} of {totalPages}
                      </span>

                      <button
                        type='button'
                        className='btn-secondary'
                        disabled={safePage === totalPages}
                        onClick={() => setCurrentPage(safePage + 1)}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'Registration' && (
            <RegistrationForm
              key={editingRegistration ? editingRegistration.id : 'new'}
              editingRegistration={editingRegistration}
              onSaveRegistration={handleSaveRegistration}
              onCancelEdit={handleCancelEditRegistration}
            />
          )}

          {activeTab === 'Registered Data' && (
            <RegisteredData
              records={registeredPatients}
              onEdit={handleEditRegistration}
            />
          )}

          {activeTab === 'Doctors' && (
            <DoctorDirectory onDoctorsLoaded={handleDoctorsLoaded} />
          )}

          {activeTab === 'Departments' && <DepartmentManagement />}
        </div>
      </div>
    </div>
  );
};

export default App;
