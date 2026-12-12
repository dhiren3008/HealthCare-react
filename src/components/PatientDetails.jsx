import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import LoadingState from './LoadingState';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import FormTextarea from './FormTextarea';

const calculateAge = (dob) => {
  if (!dob) {
    return '';
  }

  const today = new Date();
  const birthDate = new Date(dob + 'T00:00:00');

  if (isNaN(birthDate.getTime()) || birthDate > today) {
    return '';
  }

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age = age - 1;
  }

  return String(age);
};

const PatientDetails = (props) => {
  const today = new Date().toLocaleDateString('en-CA');
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    age: '',
    gender: '',
    contact: '',
    email: '',
    address: '',
    status: '',
    bloodGroup: '',
    conditions: '',
    allergies: '',
    medications: '',
    history: '',
  });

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

  const handleStartEdit = () => {
    setFormData({
      name: patient.name || '',
      dob: patient.dob || '',
      age: patient.age !== undefined ? String(patient.age) : '',
      gender: patient.gender || 'Male',
      contact: patient.contact || '',
      email: patient.email || '',
      address: patient.address || '',
      status: patient.status || 'Active',
      bloodGroup: patient.bloodGroup || '',
      conditions: patient.conditions || '',
      allergies: patient.allergies || '',
      medications: patient.medications || '',
      history: patient.history || '',
    });
    setSaveError('');
    setErrors({});
    setIsEditing(true);
  };

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    if (name === 'contact' && !/^\d{0,10}$/.test(value)) {
      return;
    }

    if (name === 'age' && value !== '' && (!/^\d+$/.test(value) || Number(value) > 120)) {
      return;
    }

    if (name === 'dob') {
      const nextAge = calculateAge(value);
      setFormData({
        ...formData,
        dob: value,
        age: nextAge,
      });
      if (errors.dob || errors.age) {
        setErrors({
          ...errors,
          dob: '',
          age: '',
        });
      }
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedContact = formData.contact.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedAddress = formData.address.trim();

    if (!trimmedName) {
      newErrors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    } else if (!/^[A-Za-z\s.'-]+$/.test(trimmedName)) {
      newErrors.name = "Name can only contain letters, spaces, ., ', and -.";
    } else if (!/[A-Za-z]/.test(trimmedName)) {
      newErrors.name = 'Name must contain at least one letter.';
    }

    if (!formData.dob) {
      newErrors.dob = 'Date of birth is required.';
    } else if (calculateAge(formData.dob) === '') {
      newErrors.dob = 'Date of birth cannot be in the future.';
    } else if (Number(calculateAge(formData.dob)) > 120) {
      newErrors.dob = 'Age must be 120 or less.';
    }

    if (String(formData.age).trim() === '') {
      newErrors.age = 'Age is required.';
    } else {
      const ageNum = Number(formData.age);
      if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
        newErrors.age = 'Age must be a whole number between 0 and 120.';
      }
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required.';
    }

    if (!trimmedContact) {
      newErrors.contact = 'Mobile number is required.';
    } else if (!/^[6-9]\d{9}$/.test(trimmedContact)) {
      newErrors.contact = 'Mobile number must be 10 digits starting with 6-9.';
    } else if (
      (props.patients || []).some(
        (item) => item.contact === trimmedContact && item.id !== patient.id
      )
    ) {
      newErrors.contact = 'A patient with this mobile number already exists.';
    }

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.status) {
      newErrors.status = 'Status is required.';
    }

    if (!trimmedAddress) {
      newErrors.address = 'Address is required.';
    } else if (trimmedAddress.length < 5) {
      newErrors.address = 'Please enter a complete address.';
    }

    if (!formData.bloodGroup) {
      newErrors.bloodGroup = 'Blood group is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSaving(true);
    setSaveError('');

    const result = await props.onUpdatePatient(patient.id, {
      name: trimmedName,
      dob: formData.dob,
      age: Number(formData.age),
      gender: formData.gender,
      contact: trimmedContact,
      email: trimmedEmail,
      address: trimmedAddress,
      status: formData.status,
      bloodGroup: formData.bloodGroup,
      conditions: formData.conditions.trim(),
      allergies: formData.allergies.trim(),
      medications: formData.medications.trim(),
      history: formData.history.trim(),
    });

    setIsSaving(false);

    if (result.ok) {
      setIsEditing(false);
    } else {
      setSaveError(result.error);
    }
  };

  return (
    <div className='panel'>
      <div className='panel-header'>
        <div>
          <h2>{patient.name}</h2>
          <p className='patient-subtitle'>Patient ID: {patient.id}</p>
        </div>
        <div className='action-buttons'>
          {!isEditing && (
            <button
              type='button'
              className='btn-primary'
              onClick={handleStartEdit}
            >
              Edit Patient
            </button>
          )}
          <button
            type='button'
            className='btn-secondary'
            onClick={() => navigate('/patients')}
          >
            Back to Patients
          </button>
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} noValidate>
          <div className='form-section'>
            <div className='wizard-header'>
              <h3>Edit Personal Information</h3>
              <p>Update the patient&apos;s personal details below.</p>
            </div>
            <div className='wizard-grid'>
              <FormInput
                label='Full Name'
                name='name'
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                maxLength={50}
                required={true}
              />
              <FormInput
                label='Date of Birth'
                name='dob'
                type='date'
                max={today}
                value={formData.dob}
                onChange={handleChange}
                error={errors.dob}
                required={true}
              />
              <FormInput
                label='Age'
                name='age'
                inputMode='numeric'
                maxLength={3}
                value={formData.age}
                onChange={handleChange}
                error={errors.age}
                required={true}
              />
              <FormSelect
                label='Gender'
                name='gender'
                value={formData.gender}
                onChange={handleChange}
                error={errors.gender}
                options={['Male', 'Female', 'Other']}
                placeholder='Select Gender'
                required={true}
              />
              <FormInput
                label='Mobile Number'
                name='contact'
                inputMode='numeric'
                value={formData.contact}
                onChange={handleChange}
                error={errors.contact}
                maxLength={10}
                required={true}
              />
              <FormInput
                label='Email Address'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required={true}
              />
              <FormSelect
                label='Status'
                name='status'
                value={formData.status}
                onChange={handleChange}
                error={errors.status}
                options={['Active', 'Admitted', 'Discharged']}
                placeholder='Select Status'
                required={true}
              />
              <div className='full-width'>
                <FormTextarea
                  label='Address'
                  name='address'
                  value={formData.address}
                  onChange={handleChange}
                  error={errors.address}
                  maxLength={200}
                  required={true}
                />
              </div>
            </div>
          </div>

          <div className='form-section'>
            <div className='wizard-header'>
              <h3>Edit Medical Information</h3>
              <p>Update blood group and medical details.</p>
            </div>
            <div className='wizard-grid'>
              <div className='full-width'>
                <FormSelect
                  label='Blood Group'
                  name='bloodGroup'
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  error={errors.bloodGroup}
                  options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']}
                  placeholder='Select Blood Group'
                  required={true}
                />
              </div>
              <FormTextarea
                label='Existing Conditions'
                name='conditions'
                value={formData.conditions}
                onChange={handleChange}
              />
              <FormTextarea
                label='Allergies'
                name='allergies'
                value={formData.allergies}
                onChange={handleChange}
              />
              <FormTextarea
                label='Current Medications'
                name='medications'
                value={formData.medications}
                onChange={handleChange}
              />
              <FormTextarea
                label='Medical History'
                name='history'
                value={formData.history}
                onChange={handleChange}
              />
            </div>
          </div>

          {saveError && <p className='field-error'>{saveError}</p>}

          <div className='wizard-footer'>
            <div className='wizard-actions'>
              <button
                type='submit'
                className='btn-primary'
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type='button'
                className='btn-secondary'
                onClick={() => setIsEditing(false)}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>

      <div className='details-tabs'>
        <button
          type='button'
          className={activeTab === 'Overview' ? 'details-tab active' : 'details-tab'}
          onClick={() => setActiveTab('Overview')}
        >
          Overview
        </button>
        <button
          type='button'
          className={activeTab === 'Medical History' ? 'details-tab active' : 'details-tab'}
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
              <span>{patient.conditions || 'No existing conditions recorded.'}</span>
            </div>
            <div className='submitted-item'>
              <p>Allergies</p>
              <span>{patient.allergies || 'No allergies recorded.'}</span>
            </div>
            <div className='submitted-item'>
              <p>Current Medications</p>
              <span>{patient.medications || 'No current medications recorded.'}</span>
            </div>
            <div className='submitted-item'>
              <p>Medical History</p>
              <span>{patient.history || 'No medical history recorded.'}</span>
            </div>
          </div>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};

export default PatientDetails;
