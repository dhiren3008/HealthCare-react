import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import HomePage from './components/HomePage';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import RecentPatients from './components/RecentPatients';
import UpcomingAppointments from './components/UpcomingAppointments';
import PatientTable from './components/PatientTable';
import PatientDetails from './components/PatientDetails';
import PatientDetailsModal from './components/PatientDetailsModal';
import PatientForm from './components/PatientForm';
import DeleteModal from './components/DeleteModal';
import RegistrationForm from './components/RegistrationForm';
import RegisteredData from './components/RegisteredData';
import DoctorDirectory from './components/DoctorDirectory';
import DepartmentManagement from './components/DepartmentManagement';
import AppointmentManagement from './components/AppointmentManagement';
import LoadingState from './components/LoadingState';
import apiClient, { getErrorMessage } from './api/client';

const PATIENTS_PER_PAGE = 10;

const getNextPatientId = (list) => {
  let maxNum = 0;

  for (const patient of list) {
    const match = String(patient.id).match(/^P(\d+)$/i);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  return 'P' + String(maxNum + 1).padStart(3, '0');
};

const getNextAppointmentId = (list) => {
  let maxNum = 0;

  for (const appointment of list) {
    const match = String(appointment.id).match(/^A(\d+)$/i);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  return 'A' + String(maxNum + 1).padStart(3, '0');
};

const getNextRegistrationId = (list) => {
  let maxNum = 0;

  for (const record of list) {
    const match = String(record.id).match(/^R(\d+)$/i);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  return 'R' + String(maxNum + 1).padStart(3, '0');
};

const toMinutes = (timeStr) => {
  const match = String(timeStr || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) {
    return 0;
  }

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) {
    hours += 12;
  }
  if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
};

const App = () => {
  const location = useLocation();
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');
  const [patientsRefreshKey, setPatientsRefreshKey] = useState(0);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState('');
  const [appointmentsRefreshKey, setAppointmentsRefreshKey] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [isSavingPatient, setIsSavingPatient] = useState(false);
  const [patientSaveError, setPatientSaveError] = useState('');
  const [deletingPatient, setDeletingPatient] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('none');
  const [currentPage, setCurrentPage] = useState(1);
  const [registeredPatients, setRegisteredPatients] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [registrationsError, setRegistrationsError] = useState('');
  const [registrationsRefreshKey, setRegistrationsRefreshKey] = useState(0);
  const [isSavingRegistration, setIsSavingRegistration] = useState(false);
  const [registrationSaveError, setRegistrationSaveError] = useState('');
  const [editingRegistration, setEditingRegistration] = useState(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState('');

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

    const loadDoctors = async () => {
      try {
        const response = await apiClient.get('/doctors', {
          signal: controller.signal,
        });
        if (Array.isArray(response.data)) {
          setDoctors(response.data);
        }
      } catch {
        // DoctorDirectory handles and displays doctor fetch errors
      }
    };

    loadDoctors();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadAppointments = async () => {
      setAppointmentsLoading(true);
      setAppointmentsError('');
      try {
        const response = await apiClient.get('/appointments', {
          signal: controller.signal,
        });
        setAppointments(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setAppointmentsError(
          getErrorMessage(err, 'Failed to load appointments.')
        );
      } finally {
        if (!controller.signal.aborted) {
          setAppointmentsLoading(false);
        }
      }
    };

    loadAppointments();

    return () => {
      controller.abort();
    };
  }, [appointmentsRefreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    const loadRegistrations = async () => {
      setRegistrationsLoading(true);
      setRegistrationsError('');
      try {
        const response = await apiClient.get('/registrations', {
          signal: controller.signal,
        });
        setRegisteredPatients(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setRegistrationsError(
          getErrorMessage(err, 'Failed to load registered patients.')
        );
      } finally {
        if (!controller.signal.aborted) {
          setRegistrationsLoading(false);
        }
      }
    };

    loadRegistrations();

    return () => {
      controller.abort();
    };
  }, [registrationsRefreshKey]);

  const handleDoctorsLoaded = useCallback((loadedDoctors) => {
    setDoctors(loadedDoctors);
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

  const handleOpenAddPatient = () => {
    setEditingPatient(null);
    setPatientSaveError('');
    setShowForm(true);
  };

  const handleEditPatient = (patient) => {
    setEditingPatient(patient);
    setPatientSaveError('');
    setShowForm(true);
  };

  const handleCloseForm = () => {
    if (isSavingPatient) {
      return;
    }
    setShowForm(false);
    setEditingPatient(null);
    setPatientSaveError('');
  };

  const hasPatientFilters =
    searchText.trim() !== '' ||
    genderFilter !== 'All' ||
    statusFilter !== 'All';

  const handleClearPatientFilters = () => {
    setSearchText('');
    setGenderFilter('All');
    setStatusFilter('All');
    setSortBy('none');
    setCurrentPage(1);
  };

  const handleSavePatient = async (patientData) => {
    setIsSavingPatient(true);
    setPatientSaveError('');

    if (editingPatient) {
      const result = await handleUpdatePatient(editingPatient.id, patientData);
      setIsSavingPatient(false);
      if (result.ok) {
        setShowForm(false);
        setEditingPatient(null);
        setPatientsError('');
      } else {
        setPatientSaveError(result.error);
      }
      return;
    }

    try {
      const newPatient = {
        id: getNextPatientId(patients),
        ...patientData,
      };
      const response = await apiClient.post('/patients', newPatient);
      setPatients((prev) => [response.data, ...prev]);
      setCurrentPage(1);

      setPatientsError('');
      setShowForm(false);
      setEditingPatient(null);
    } catch (err) {
      setPatientSaveError(getErrorMessage(err, 'Failed to save patient.'));
    } finally {
      setIsSavingPatient(false);
    }
  };

  const handleUpdatePatient = async (patientId, updatedFields) => {
    try {
      const response = await apiClient.patch(
        `/patients/${patientId}`,
        updatedFields
      );
      const updatedRecord = response.data;
      setPatients((prev) =>
        prev.map((patient) =>
          patient.id === patientId ? updatedRecord : patient
        )
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to update patient.'),
      };
    }
  };

  const handleSaveAppointment = async (appointmentData) => {
    try {
      const newAppointment = {
        id: getNextAppointmentId(appointments),
        ...appointmentData,
      };
      const response = await apiClient.post('/appointments', newAppointment);
      setAppointments((prev) => [response.data, ...prev]);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to book appointment.'),
      };
    }
  };

  const handleUpdateAppointment = async (appointmentId, updatedFields) => {
    try {
      const response = await apiClient.patch(
        `/appointments/${appointmentId}`,
        updatedFields
      );
      const updatedRecord = response.data;
      setAppointments((prev) =>
        prev.map((appointment) =>
          appointment.id === appointmentId ? updatedRecord : appointment
        )
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to update appointment.'),
      };
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    try {
      await apiClient.delete(`/appointments/${appointmentId}`);
      setAppointments((prev) =>
        prev.filter((appointment) => appointment.id !== appointmentId)
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to delete appointment.'),
      };
    }
  };

  const handleOpenRegistration = () => {
    setEditingRegistration(null);
    setRegistrationSuccess('');
    setRegistrationSaveError('');
    setShowRegistrationModal(true);
  };

  const handleCloseRegistration = () => {
    if (isSavingRegistration) {
      return;
    }
    setShowRegistrationModal(false);
    setEditingRegistration(null);
    setRegistrationSaveError('');
  };

  const handleSaveRegistration = async (regData) => {
    setIsSavingRegistration(true);
    setRegistrationSaveError('');

    if (editingRegistration) {
      try {
        const response = await apiClient.patch(
          `/registrations/${editingRegistration.id}`,
          regData
        );
        const updatedRecord = response.data;
        setRegisteredPatients((prev) =>
          prev.map((record) =>
            record.id === editingRegistration.id ? updatedRecord : record
          )
        );
        setEditingRegistration(null);
        setShowRegistrationModal(false);
        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err, 'Failed to update registration.');
        setRegistrationSaveError(message);
        return { ok: false, error: message };
      } finally {
        setIsSavingRegistration(false);
      }
    }

    try {
      const newRecord = {
        id: getNextRegistrationId(registeredPatients),
        ...regData,
      };
      const response = await apiClient.post('/registrations', newRecord);
      setRegisteredPatients((prev) => [response.data, ...prev]);
      setShowRegistrationModal(false);
      setRegistrationSuccess(
        `Registration submitted for ${response.data.fullName} (${response.data.id}).`
      );
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to save registration.');
      setRegistrationSaveError(message);
      return { ok: false, error: message };
    } finally {
      setIsSavingRegistration(false);
    }
  };

  const handleEditRegistration = (record) => {
    setEditingRegistration(record);
    setRegistrationSaveError('');
    setShowRegistrationModal(true);
  };

  const handleDeleteRegistration = async (recordId) => {
    try {
      await apiClient.delete(`/registrations/${recordId}`);
      setRegisteredPatients((prev) =>
        prev.filter((record) => record.id !== recordId)
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to delete registration.'),
      };
    }
  };

  const handleAddRegistrationToPatients = async (record) => {
    const trimmedContact = String(record.mobile || '').trim();
    const duplicatePatient = patients.find(
      (patient) => patient.contact === trimmedContact
    );

    if (duplicatePatient) {
      return {
        ok: false,
        error: `A patient with mobile number ${trimmedContact} already exists (${duplicatePatient.name}, ${duplicatePatient.id}).`,
      };
    }

    const todayDate = new Date().toLocaleDateString('en-CA');
    const newPatient = {
      id: getNextPatientId(patients),
      name: String(record.fullName || '').trim(),
      dob: record.dob || '',
      age: Number(record.age),
      gender: record.gender || '',
      contact: trimmedContact,
      email: String(record.email || '').trim(),
      address: String(record.address || '').trim(),
      registrationDate: todayDate,
      status: 'Active',
      bloodGroup: record.bloodGroup || '',
      conditions: String(record.conditions || '').trim(),
      allergies: String(record.allergies || '').trim(),
      medications: String(record.medications || '').trim(),
      history: String(record.history || '').trim(),
      emergencyName: String(record.emergencyName || '').trim(),
      emergencyRelation: record.emergencyRelation || '',
      emergencyMobile: String(record.emergencyMobile || '').trim(),
    };

    let savedPatient = null;

    try {
      const response = await apiClient.post('/patients', newPatient);
      savedPatient = response.data;
      setPatients((prev) => [savedPatient, ...prev]);
      setCurrentPage(1);
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(err, 'Failed to add patient from registration.'),
      };
    }

    try {
      await apiClient.delete(`/registrations/${record.id}`);
      setRegisteredPatients((prev) =>
        prev.filter((item) => item.id !== record.id)
      );
    } catch (err) {
      return {
        ok: false,
        error: getErrorMessage(
          err,
          `Added ${savedPatient.name} (${savedPatient.id}) to Patients, but failed to remove the registration row.`
        ),
      };
    }

    return { ok: true, patient: savedPatient };
  };

  const today = new Date().toLocaleDateString('en-CA');
  const enrichedAppointments = appointments
    .map((appt) => {
      const patient = patients.find((p) => p.id === appt.patientId);
      const doctor = doctors.find((d) => d.id === appt.doctorId);

      return {
        ...appt,
        patientName: patient ? patient.name : 'Unknown Patient',
        patientContact: patient ? patient.contact : '',
        doctorName: doctor ? doctor.name : 'Unknown Doctor',
        doctorSpecialization: doctor ? doctor.specialization : '',
      };
    })
    .sort((a, b) => {
      const dateCompare = String(a.date || '').localeCompare(
        String(b.date || '')
      );
      return dateCompare !== 0
        ? dateCompare
        : toMinutes(a.time) - toMinutes(b.time);
    });

  const todaysAppointmentsCount = appointments.filter(
    (appt) => appt.date === today && appt.status !== 'Cancelled'
  ).length;
  const completedAppointmentsCount = appointments.filter(
    (appt) => appt.status === 'Completed'
  ).length;
  const pendingAppointmentsCount = appointments.filter(
    (appt) => appt.status === 'Scheduled'
  ).length;

  const isHomePage = location.pathname === '/';

  let headerTitle = 'Healthcare Dashboard';
  let headerSubtitle = 'Overview of patients, doctors, and appointments';

  if (location.pathname.startsWith('/patients')) {
    headerTitle = 'Patient Management';
    headerSubtitle = 'View, search, filter, and manage patients';
  } else if (location.pathname === '/registered-data') {
    headerTitle = 'Registered Data';
    headerSubtitle = 'View and edit submitted patient registrations';
  } else if (location.pathname === '/doctors') {
    headerTitle = 'Doctor Directory';
    headerSubtitle = 'Browse doctors, specializations, experience, and availability';
  } else if (location.pathname === '/departments') {
    headerTitle = 'Departments & Specializations';
    headerSubtitle = 'Manage hospital departments and their specializations';
  } else if (location.pathname === '/appointments') {
    headerTitle = 'Appointments';
    headerSubtitle = 'Schedule, track, and manage patient appointments';
  }

  useEffect(() => {
    if (isHomePage) {
      document.title = 'Home | HealthCare';
    } else {
      document.title = `${headerTitle} | HealthCare`;
    }
  }, [headerTitle, isHomePage]);

  return (
    <>
      {isHomePage ? (
        <HomePage
          onOpenRegistration={handleOpenRegistration}
          successMessage={registrationSuccess}
          onDismissSuccess={() => setRegistrationSuccess('')}
        />
      ) : (
        <div className='dashboard'>
          <Sidebar />
          <div className='main'>
            <Header title={headerTitle} subtitle={headerSubtitle} />
            <div className='content'>
              <Routes>
                <Route
                  path='/dashboard'
                  element={
                <>
                  {(patientsError || appointmentsError) && (
                    <div className='error-state' role='alert'>
                      <p className='error-state-title'>
                        Unable to load some dashboard data
                      </p>
                      <p className='error-state-message'>
                        {patientsError || appointmentsError}
                      </p>
                      <button
                        type='button'
                        className='btn-primary'
                        onClick={() => {
                          if (patientsError) {
                            setPatientsRefreshKey((k) => k + 1);
                          }
                          if (appointmentsError) {
                            setAppointmentsRefreshKey((k) => k + 1);
                          }
                        }}
                      >
                        Retry
                      </button>
                    </div>
                  )}
                  <div className='stats'>
                    <StatCard
                      title='Total Patients'
                      value={patientsLoading ? '...' : patients.length}
                    />
                    <StatCard title='Total Doctors' value={doctors.length} />
                    <StatCard
                      title="Today's Appointments"
                      value={
                        appointmentsLoading ? '...' : todaysAppointmentsCount
                      }
                    />
                    <StatCard
                      title='Completed Consultations'
                      value={
                        appointmentsLoading
                          ? '...'
                          : completedAppointmentsCount
                      }
                    />
                    <StatCard
                      title='Pending Appointments'
                      value={
                        appointmentsLoading ? '...' : pendingAppointmentsCount
                      }
                    />
                  </div>
                  <div className='lists'>
                    <RecentPatients
                      patients={patients}
                      loading={patientsLoading}
                    />
                    <UpcomingAppointments
                      appointments={enrichedAppointments}
                      loading={appointmentsLoading}
                    />
                  </div>
                </>
              }
            />

            <Route
              path='/patients'
              element={
                <div className='panel'>
              <div className='panel-header'>
                <h2>Patients ({patientsLoading ? '...' : sortedPatients.length})</h2>
                <div className='action-buttons'>
                  <button
                    type='button'
                    className='btn-primary'
                    onClick={handleOpenAddPatient}
                  >
                    + Add Patient
                  </button>
                </div>
              </div>

              {showForm && (
                <PatientForm
                  key={editingPatient ? editingPatient.id : 'new'}
                  patients={patients}
                  editingPatient={editingPatient}
                  isSaving={isSavingPatient}
                  saveError={patientSaveError}
                  onSavePatient={handleSavePatient}
                  onCancel={handleCloseForm}
                />
              )}

              <PatientDetailsModal
                key={viewingPatient ? viewingPatient.id : 'patient-details-none'}
                patient={viewingPatient}
                onClose={() => setViewingPatient(null)}
              />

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
                    onView={setViewingPatient}
                    onEdit={handleEditPatient}
                    onDelete={handleDeleteClick}
                    patients={paginatedPatients}
                    hasActiveFilters={hasPatientFilters}
                    onClearFilters={handleClearPatientFilters}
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
              }
            />

            <Route
              path='/patients/:id'
              element={
                <PatientDetails
                  patients={patients}
                  patientsLoading={patientsLoading}
                />
              }
            />

            <Route
              path='/registered-data'
              element={
                <RegisteredData
                  records={registeredPatients}
                  loading={registrationsLoading}
                  error={registrationsError}
                  onRetry={() => setRegistrationsRefreshKey((k) => k + 1)}
                  onAddToPatients={handleAddRegistrationToPatients}
                  onEdit={handleEditRegistration}
                  onDelete={handleDeleteRegistration}
                />
              }
            />

            <Route
              path='/doctors'
              element={<DoctorDirectory onDoctorsLoaded={handleDoctorsLoaded} />}
            />

            <Route path='/departments' element={<DepartmentManagement />} />

            <Route
              path='/appointments'
              element={
                <AppointmentManagement
                  appointments={enrichedAppointments}
                  patients={patients}
                  doctors={doctors}
                  loading={appointmentsLoading}
                  error={appointmentsError}
                  onRetry={() => setAppointmentsRefreshKey((k) => k + 1)}
                  onSaveAppointment={handleSaveAppointment}
                  onUpdateAppointment={handleUpdateAppointment}
                  onDeleteAppointment={handleDeleteAppointment}
                />
              }
            />
          </Routes>
            </div>
          </div>
        </div>
      )}

      {showRegistrationModal && (
        <RegistrationForm
          key={editingRegistration ? editingRegistration.id : 'new'}
          editingRegistration={editingRegistration}
          isSaving={isSavingRegistration}
          saveError={registrationSaveError}
          onSaveRegistration={handleSaveRegistration}
          onClose={handleCloseRegistration}
        />
      )}
    </>
  );
};

export default App;
