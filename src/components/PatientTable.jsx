import { openPatientWhatsApp } from '../utils/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

const PatientTable = (props) => {

  if (props.patients.length === 0) {
    return (
      <div className='empty-state'>
        <p>No patients found.</p>
        {props.hasActiveFilters && (
          <button
            type='button'
            className='btn-secondary'
            onClick={props.onClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className='table-wrapper'>
      <table className='patient-table'>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Contact</th>
            <th>Registration Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {props.patients.map((patient) => {
            return (
              <tr
                key={patient.id}
                className='clickable-row'
                onClick={() => props.onView(patient)}
              >
                <td>{patient.id}</td>
                <td>{patient.name}</td>
                <td>{patient.age}</td>
                <td>{patient.gender}</td>
                <td>{patient.contact}</td>
                <td>{patient.registrationDate}</td>
                <td>{patient.status}</td>
                <td>
                  <div className='action-buttons'>
                    <button
                      type='button'
                      className='btn-edit'
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onEdit(patient);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type='button'
                      className='btn-delete'
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onDelete(patient);
                      }}
                    >
                      Delete
                    </button>
                    <button
                      type='button'
                      className='btn-whatsapp'
                      disabled={!patient.contact}
                      aria-label={`Message ${patient.name} on WhatsApp`}
                      title='Message on WhatsApp'
                      onClick={(e) => {
                        e.stopPropagation();
                        openPatientWhatsApp(patient);
                      }}
                    >
                      <WhatsAppIcon />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PatientTable;
