import { useState } from 'react';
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
import initialPatients from './data/patients'; //data

const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [patients, setPatients] = useState(initialPatients);
  const [nextId, setNextId] = useState(initialPatients.length + 1);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('none');
  const [registeredPatients, setRegisteredPatients] = useState([]);
  const [nextRegId, setNextRegId] = useState(1);
  const [editingRegistration, setEditingRegistration] = useState(null);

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

  const handleDeleteClick = (patient) => {
    setDeletingPatient(patient);
  };

  const handleConfirmDelete = () => {
    const updatedPatients = patients.filter(
      (patient) => patient.id !== deletingPatient.id
    );
    setPatients(updatedPatients);
    setDeletingPatient(null);
  };

  const handleEditClick = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPatient(null);
  };

  const handleSavePatient = (patientData) => {
    if (editingPatient) {
      const updatedPatients = patients.map((patient) => {
        if (patient.id === editingPatient.id) {
          return {
            id: editingPatient.id,
            ...patientData,
          };
        }
        return patient;
      });
      setPatients(updatedPatients);
    } else {
      const formattedId = 'P' + String(nextId).padStart(3, '0');
      const newPatient = {
        id: formattedId,
        ...patientData,
      };
      setPatients([newPatient, ...patients]);
      setNextId(nextId + 1);
    }

    handleCloseForm();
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
                <StatCard title='Total Patients' value={120} />
                <StatCard title='Total Doctors' value={8} />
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
                <h2>Patients ({sortedPatients.length})</h2>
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
                  onChange={(e) => setSearchText(e.target.value)}
                />
                <select
                  className='filter-select'
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                >
                  <option value='All'>All Genders</option>
                  <option value='Male'>Male</option>
                  <option value='Female'>Female</option>
                  <option value='Other'>Other</option>
                </select>
                <select
                  className='filter-select'
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value='All'>All Statuses</option>
                  <option value='Active'>Active</option>
                  <option value='Admitted'>Admitted</option>
                  <option value='Discharged'>Discharged</option>
                </select>
                <select
                  className='filter-select'
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value='none'>Sort: Default</option>
                  <option value='name-asc'> Name(A-Z)</option>
                  <option value='name-desc'> Name(Z-A)</option>
                  <option value='date-desc'> Newest First</option>
                  <option value='date-asc'> Oldest First</option>
                </select>
              </div>
              <PatientTable
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                patients={sortedPatients}
              />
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
        </div>
      </div>
    </div>
  );
};

export default App;
