const PatientTable = (props) => {
  if (props.patients.length === 0) {
    return (
      <div className='empty-state'>
        <p>No patients found.</p>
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
              <tr key={patient.id}>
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
                      onClick={() => props.onEdit(patient)}
                    >
                      Edit
                    </button>
                    <button
                      type='button'
                      className='btn-delete'
                      onClick={() => props.onDelete(patient.id)}
                    >
                      Delete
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
