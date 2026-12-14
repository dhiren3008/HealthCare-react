import { useState } from 'react';
import { Link } from 'react-router-dom';
import DeleteModal from './DeleteModal';
import LoadingState from './LoadingState';

const RegisteredData = (props) => {
  const [selectedId, setSelectedId] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const selectedRecord = props.records.find(
    (record) => record.id === selectedId
  );

  const handleRowClick = (id) => {
    setSelectedId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');
    const result = await props.onDelete(deletingRecord.id);
    setIsDeleting(false);

    if (result && result.ok === false) {
      setDeleteError(result.error || 'Failed to delete registration.');
      return;
    }

    if (selectedId === deletingRecord.id) {
      setSelectedId(null);
    }
    setDeletingRecord(null);
  };

  const handleAddPatient = async (record) => {
    setAddingId(record.id);
    setActionSuccess('');
    setActionError('');

    const result = await props.onAddToPatients(record);
    setAddingId(null);

    if (!result || result.ok === false) {
      setActionError(
        (result && result.error) || 'Failed to add patient from registration.'
      );
      return;
    }

    if (selectedId === record.id) {
      setSelectedId(null);
    }

    setActionSuccess(
      `Added ${result.patient.name} to Patients with ID ${result.patient.id}.`
    );
  };

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>
          Registered Patients ({props.loading ? '...' : props.records.length})
        </h2>
      </div>

      {actionSuccess && (
        <div className='success-banner' role='status'>
          <span>{actionSuccess}</span>
          <div className='success-banner-actions'>
            <Link to='/patients' className='success-banner-link'>
              View Patients
            </Link>
            <button
              type='button'
              className='success-banner-close'
              onClick={() => setActionSuccess('')}
              aria-label='Dismiss message'
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <p className='form-error' role='alert'>
          {actionError}
        </p>
      )}

      {props.loading && <LoadingState message='Loading registered patients...' />}

      {!props.loading && props.error && (
        <div className='error-state' role='alert'>
          <p className='error-state-title'>Unable to load registered patients</p>
          <p className='error-state-message'>{props.error}</p>
          <button
            type='button'
            className='btn-primary'
            onClick={props.onRetry}
          >
            Retry
          </button>
        </div>
      )}

      {!props.loading && !props.error && props.records.length === 0 ? (
        <div className='empty-state'>
          <p>No registered patients yet. Use the Registration Form on the Home page to add one.</p>
        </div>
      ) : !props.loading && !props.error ? (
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
                return (
                  <tr
                    key={record.id}
                    className='clickable-row'
                    onClick={() => handleRowClick(record.id)}
                  >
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
                          className='btn-add'
                          disabled={addingId === record.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddPatient(record);
                          }}
                        >
                          {addingId === record.id ? 'Adding...' : 'Add'}
                        </button>
                        <button
                          type='button'
                          className='btn-edit'
                          disabled={addingId === record.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            props.onEdit(record);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type='button'
                          className='btn-delete'
                          disabled={addingId === record.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteError('');
                            setDeletingRecord(record);
                          }}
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
      ) : null}

      {selectedRecord && (
        <div
          className='modal-overlay'
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedId(null);
            }
          }}
        >
          <div
            className='doctor-modal'
            role='dialog'
            aria-modal='true'
            aria-labelledby='registration-modal-title'
          >
            <div className='doctor-modal-header'>
              <div>
                <span className='doctor-id-tag'>{selectedRecord.id}</span>
                <h3 id='registration-modal-title'>{selectedRecord.fullName}</h3>
                <p className='doctor-modal-specialty'>
                  {selectedRecord.gender} &bull; {selectedRecord.age} years
                  &bull; {selectedRecord.mobile}
                </p>
              </div>
              <span className='availability-badge badge-available'>
                {selectedRecord.bloodGroup}
              </span>
            </div>

            <div className='submitted-card'>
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

            <div className='form-actions'>
              <button
                type='button'
                className='btn-add'
                disabled={addingId === selectedRecord.id}
                onClick={() => handleAddPatient(selectedRecord)}
              >
                {addingId === selectedRecord.id
                  ? 'Adding...'
                  : 'Add to Patients'}
              </button>
              <button
                type='button'
                className='btn-edit'
                disabled={addingId === selectedRecord.id}
                onClick={() => {
                  const recordToEdit = selectedRecord;
                  setSelectedId(null);
                  props.onEdit(recordToEdit);
                }}
              >
                Edit
              </button>
              <button
                type='button'
                className='btn-primary'
                onClick={() => setSelectedId(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {deletingRecord && (
        <DeleteModal
          title='Delete Registration'
          message={`Are you sure you want to delete ${deletingRecord.fullName} (ID: ${deletingRecord.id})?`}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            if (!isDeleting) {
              setDeletingRecord(null);
              setDeleteError('');
            }
          }}
        />
      )}
    </div>
  );
};

export default RegisteredData;
