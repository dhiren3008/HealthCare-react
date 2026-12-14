import { useState } from 'react';

const STATUS_BADGE_CLASS = {
  Active: 'badge-available',
  Admitted: 'badge-busy',
  Discharged: 'badge-leave',
};

const PatientDetailsModal = ({ patient, onClose }) => {
  const [activeTab, setActiveTab] = useState('Overview');

  if (!patient) {
    return null;
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const badgeClass = STATUS_BADGE_CLASS[patient.status] || 'badge-leave';

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='doctor-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='patient-modal-title'
      >
        <div className='doctor-modal-header'>
          <div>
            <span className='doctor-id-tag'>{patient.id}</span>
            <h3 id='patient-modal-title'>{patient.name}</h3>
            <p className='doctor-modal-specialty'>
              {patient.gender} &bull; {patient.age} years &bull;{' '}
              {patient.contact}
            </p>
          </div>
          <span className={`availability-badge ${badgeClass}`}>
            {patient.status}
          </span>
        </div>

        <div className='details-tabs'>
          <button
            type='button'
            className={
              activeTab === 'Overview' ? 'details-tab active' : 'details-tab'
            }
            onClick={() => setActiveTab('Overview')}
          >
            Overview
          </button>
          <button
            type='button'
            className={
              activeTab === 'Medical History'
                ? 'details-tab active'
                : 'details-tab'
            }
            onClick={() => setActiveTab('Medical History')}
          >
            Medical History
          </button>
        </div>

        <div className='submitted-card'>
          {activeTab === 'Overview' && (
            <>
              <div className='submitted-section'>
                <h4>Personal Information</h4>
                <div className='submitted-grid'>
                  <div className='submitted-item'>
                    <p>Full Name</p>
                    <span>{patient.name}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Date of Birth</p>
                    <span>{patient.dob || 'Not provided'}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Age</p>
                    <span>{patient.age}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Gender</p>
                    <span>{patient.gender}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Mobile Number</p>
                    <span>{patient.contact}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Email Address</p>
                    <span>{patient.email || 'Not provided'}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Registration Date</p>
                    <span>{patient.registrationDate}</span>
                  </div>
                  <div className='submitted-item'>
                    <p>Status</p>
                    <span>{patient.status}</span>
                  </div>
                  <div className='submitted-item full-width'>
                    <p>Address</p>
                    <span>{patient.address || 'Not provided'}</span>
                  </div>
                </div>
              </div>

              {(patient.emergencyName || patient.emergencyMobile) && (
                <div className='submitted-section'>
                  <h4>Emergency Contact</h4>
                  <div className='submitted-grid'>
                    <div className='submitted-item'>
                      <p>Contact Person</p>
                      <span>{patient.emergencyName || 'Not provided'}</span>
                    </div>
                    <div className='submitted-item'>
                      <p>Relationship</p>
                      <span>{patient.emergencyRelation || 'Not provided'}</span>
                    </div>
                    <div className='submitted-item full-width'>
                      <p>Emergency Mobile</p>
                      <span>{patient.emergencyMobile || 'Not provided'}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'Medical History' && (
            <div className='submitted-section'>
              <h4>Medical Information</h4>
              <div className='submitted-grid'>
                <div className='submitted-item full-width'>
                  <p>Blood Group</p>
                  <span>{patient.bloodGroup || 'Not recorded'}</span>
                </div>
                <div className='submitted-item'>
                  <p>Existing Conditions</p>
                  <span>
                    {patient.conditions || 'No existing conditions recorded.'}
                  </span>
                </div>
                <div className='submitted-item'>
                  <p>Allergies</p>
                  <span>{patient.allergies || 'No allergies recorded.'}</span>
                </div>
                <div className='submitted-item'>
                  <p>Current Medications</p>
                  <span>
                    {patient.medications || 'No current medications recorded.'}
                  </span>
                </div>
                <div className='submitted-item'>
                  <p>Medical History</p>
                  <span>
                    {patient.history || 'No medical history recorded.'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className='form-actions'>
          <button type='button' className='btn-primary' onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailsModal;
