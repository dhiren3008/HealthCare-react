import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import RecentPatients from './components/RecentPatients';
import UpcomingAppointments from './components/UpcomingAppointments';

const App = () => {
  return (
    <div className='dashboard'>
      <Sidebar />
      <div className='main'>
        <Header
          title='Healthcare Dashboard'
          subtitle='Overview of patients, doctors, and appointments'
        />
        <div className='content'>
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
        </div>
      </div>
    </div>
  );
};

export default App;
