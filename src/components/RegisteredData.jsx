import { useState } from 'react';

const RegisteredData = (props) => {
  const [selectedId, setSelectedId] = useState(null);

  const selectedRecord = props.records.find(
    (record) => record.id === selectedId
  );

  const handleToggleView = (id) => {
    if (selectedId === id) {
      setSelectedId(null);
    } else {
      setSelectedId(id);
    }
  };

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Registered Patients ({props.records.length})</h2>
      </div>

      {props.records.length === 0 ? (
        <div className='empty-state'>
          <p>No registered patients yet. Fill out the Registration tab to add one.</p>
        </div>
      ) : (
        <div className='table-wrapper'>
          <table className='patient-table'>
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Blood Group</th>
                <th>Mobile</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {props.records.map((record) => {
                const isViewing = selectedId === record.id;

                return (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{record.fullName}</td>
                    <td>{record.age}</td>
                    <td>{record.gender}</td>
                    <td>{record.bloodGroup}</td>
                    <td>{record.mobile}</td>
                    <td>
                      <div className='action-buttons'>
                        <button
                          type='button'
                          className='btn-secondary'
                          onClick={() => handleToggleView(record.id)}
                        >
                          {isViewing ? 'Hide' : 'View'}
                        </button>
                        <button
                          type='button'
                          className='btn-edit'
                          onClick={() => props.onEdit(record)}
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedRecord && (
        <div className='submitted-card'>
          <div className='submitted-header'>
            <h3>
              {selectedRecord.fullName} ({selectedRecord.id})
            </h3>
            <div className='action-buttons'>
              <button
                type='button'
                className='btn-edit'
                onClick={() => props.onEdit(selectedRecord)}
              >
                Edit
              </button>
              <button
                type='button'
                className='btn-secondary'
                onClick={() => setSelectedId(null)}
              >
                Close
              </button>
            </div>
          </div>

          <div className='submitted-section'>
            <h4>Personal Information</h4>
            <div className='submitted-grid'>
              <div className='submitted-item'>
                <p>Full Name</p>
                <span>{selectedRecord.fullName}</span>
              </div>
              <div className='submitted-item'>
                <p>Date of Birth</p>
                <span>{selectedRecord.dob}</span>
              </div>
              <div className='submitted-item'>
                <p>Age</p>
                <span>{selectedRecord.age}</span>
              </div>
              <div className='submitted-item'>
                <p>Gender</p>
                <span>{selectedRecord.gender}</span>
              </div>
              <div className='submitted-item'>
                <p>Mobile Number</p>
                <span>{selectedRecord.mobile}</span>
              </div>
              <div className='submitted-item'>
                <p>Email Address</p>
                <span>{selectedRecord.email}</span>
              </div>
              <div className='submitted-item full-width'>
                <p>Address</p>
                <span>{selectedRecord.address}</span>
              </div>
            </div>
          </div>

          <div className='submitted-section'>
            <h4>Medical Information</h4>
            <div className='submitted-grid'>
              <div className='submitted-item full-width'>
                <p>Blood Group</p>
                <span>{selectedRecord.bloodGroup}</span>
              </div>
              <div className='submitted-item'>
                <p>Existing Conditions</p>
                <span>{selectedRecord.conditions || 'None'}</span>
              </div>
              <div className='submitted-item'>
                <p>Allergies</p>
                <span>{selectedRecord.allergies || 'None'}</span>
              </div>
              <div className='submitted-item'>
                <p>Current Medications</p>
                <span>{selectedRecord.medications || 'None'}</span>
              </div>
              <div className='submitted-item'>
                <p>Medical History</p>
                <span>{selectedRecord.history || 'None'}</span>
              </div>
            </div>
          </div>

          <div className='submitted-section'>
            <h4>Emergency Contact</h4>
            <div className='submitted-grid'>
              <div className='submitted-item'>
                <p>Contact Person</p>
                <span>{selectedRecord.emergencyName}</span>
              </div>
              <div className='submitted-item'>
                <p>Relationship</p>
                <span>{selectedRecord.emergencyRelation}</span>
              </div>
              <div className='submitted-item full-width'>
                <p>Emergency Mobile</p>
                <span>{selectedRecord.emergencyMobile}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisteredData;
