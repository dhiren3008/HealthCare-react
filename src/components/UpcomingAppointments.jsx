import { Link } from 'react-router-dom';

const UpcomingAppointments = (props) => {
  const appointments = props.appointments || [];
  const today = new Date().toLocaleDateString('en-CA');

  const upcoming = appointments
    .filter((appt) => appt.status === 'Scheduled' && appt.date >= today)
    .slice(0, 5);

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Upcoming Appointments</h2>
        <Link to='/appointments' className='patient-link'>
          View All
        </Link>
      </div>

      {props.loading && <p>Loading upcoming appointments...</p>}

      {!props.loading && upcoming.length === 0 && (
        <p>No upcoming appointments scheduled.</p>
      )}

      {!props.loading && upcoming.length > 0 && (
        <ul>
          {upcoming.map((appt) => (
            <li key={appt.id}>
              {appt.patientName} with {appt.doctorName} - {appt.date} at{' '}
              {appt.time}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UpcomingAppointments;
