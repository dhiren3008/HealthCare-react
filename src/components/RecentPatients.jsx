import { Link } from 'react-router-dom';

const RecentPatients = (props) => {
  const patients = props.patients || [];

  const recent = [...patients]
    .sort((a, b) =>
      String(b.registrationDate || '').localeCompare(
        String(a.registrationDate || '')
      )
    )
    .slice(0, 5);

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Recently Registered Patients</h2>
        <Link to='/patients' className='patient-link'>
          View All
        </Link>
      </div>

      {props.loading && <p>Loading recent patients...</p>}

      {!props.loading && recent.length === 0 && (
        <p>No patients registered yet.</p>
      )}

      {!props.loading && recent.length > 0 && (
        <ul>
          {recent.map((patient) => (
            <li key={patient.id}>
              <Link to={`/patients/${patient.id}`} className='patient-link'>
                {patient.name}
              </Link>{' '}
              - Age {patient.age}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecentPatients;
