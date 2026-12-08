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
              <h2>Patients ({patients.length})</h2>
              <PatientTable patients={patients} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
