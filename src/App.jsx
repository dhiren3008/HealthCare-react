import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import RecentPatients from './components/RecentPatients';
import UpcomingAppointments from './components/UpcomingAppointments';
import PatientTable from './components/PatientTable';
import initialPatients from './data/patients'; //data

const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [patients, setPatients] = useState(initialPatients);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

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

  return (
    <div className='dashboard'>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className='main'>
        <Header
          title={
            activeTab === 'Dashboard'
              ? 'Healthcare Dashboard'
              : 'Patient Management'
          }
          subtitle={
            activeTab === 'Dashboard'
              ? 'Overview of patients, doctors, and appointments'
              : 'View, search, filter, and manage patients'
          }
        />
        <div className='content'>
          {activeTab === 'Dashboard' ? (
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
          ) : (
            <div className='panel'>
              <h2>Patients ({visiblePatients.length})</h2>
              <div className='controls'>
                <input
                  type='text'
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
              </div>
              <PatientTable patients={visiblePatients} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
