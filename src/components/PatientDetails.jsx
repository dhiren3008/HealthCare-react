import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import LoadingState from './LoadingState';
import WhatsAppIcon from './WhatsAppIcon';
import { openPatientWhatsApp } from '../utils/whatsapp';

const PatientDetails = (props) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');

  if (props.patientsLoading) {
    return <LoadingState message='Loading patient details...' />;
  }

  const patient = props.patients.find((item) => item.id === id);

  if (!patient) {
    return (
      <div className='panel'>
        <div className='empty-state'>
          <p>Patient not found (ID: {id}).</p>
          <button
            type='button'
            className='btn-secondary'
            onClick={() => navigate('/patients')}
          >
            Back to Patients
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='panel'>
      <div className='panel-header'>
        <div>
          <h2>{patient.name}</h2>
          <p className='patient-subtitle'>Patient ID: {patient.id}</p>
        </div>
        <div className='action-buttons'>
          <button
            type='button'
            className='btn-whatsapp'
            disabled={!patient.contact}
            aria-label={`Message ${patient.name} on WhatsApp`}
            title='Message on WhatsApp'
            onClick={() => openPatientWhatsApp(patient)}
          >
            <WhatsAppIcon />
          </button>
          <button
            type='button'
            className='btn-secondary'
            onClick={() => navigate('/patients')}
          >
            Back to Patients
          </button>
        </div>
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
    </div>
  );
};

export default PatientDetails;
