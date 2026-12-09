import { useState } from 'react';

const PatientForm = (props) => {
  const today = new Date().toLocaleDateString('en-CA');
  const editing = props.editingPatient;

  const [name, setName] = useState(editing ? editing.name : '');
  const [age, setAge] = useState(editing ? editing.age : '');
  const [gender, setGender] = useState(editing ? editing.gender : 'Male');
  const [contact, setContact] = useState(editing ? editing.contact : '');
  const [registrationDate, setRegistrationDate] = useState(editing ? editing.registrationDate : today);
  const [status, setStatus] = useState(editing ? editing.status : 'Active');
  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (!trimmedName) {
      newErrors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    } else if (!/^[A-Za-z\s.'-]+$/.test(trimmedName)) {
      newErrors.name = "Name can only contain letters, spaces, ., ', and -.";
    }

    if (String(age).trim() === '') {
      newErrors.age = 'Age is required.';
    } else {
      const ageNum = Number(age);
      if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
        newErrors.age = 'Age must be a whole number between 0 and 120.';
      }
    }

    if (!trimmedContact) {
      newErrors.contact = 'Mobile number is required.';
    } else if (!/^\d{10}$/.test(trimmedContact)) {
      newErrors.contact = 'Mobile number must be exactly 10 digits.';
    }

    if (!registrationDate) {
      newErrors.registrationDate = 'Registration date is required.';
    } else if (registrationDate < '1900-01-01') {
      newErrors.registrationDate = 'Registration date must be from 1900 onwards.';
    } else if (registrationDate > today) {
      newErrors.registrationDate = 'Registration date cannot be in the future.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    props.onSavePatient({
      name: trimmedName,
      age: Number(age),
      gender: gender,
      contact: trimmedContact,
      registrationDate: registrationDate,
      status: status,
    });

    // Clear form after adding
    setName('');
    setAge('');
    setGender('Male');
    setContact('');
    setRegistrationDate(today);
    setStatus('Active');
    setErrors({});
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onCancel();
    }
  };

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <form className='patient-form' onSubmit={handleSubmit} noValidate>
      <h3>{editing ? 'Edit Patient' : 'Add New Patient'}</h3>

      <div className='form-grid'>
        <div className='form-group'>
          <label>Full Name<span>*</span></label>
          <input
            type='text'
            maxLength={50}
            className={errors.name ? 'input-error' : ''}
            placeholder='e.g. Ritu Verma'
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
          />
          {errors.name && <p className='field-error'>{errors.name}</p>}
        </div>

        <div className='form-group'>
          <label>Age<span>*</span></label>
          <input
            type='text'
            inputMode='numeric'
            maxLength={3}
            className={errors.age ? 'input-error' : ''}
            placeholder='e.g. 32'
            value={age}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '' || (/^\d+$/.test(val) && Number(val) <= 120)) {
                setAge(val);
                clearError('age');
              }
            }}
          />
          {errors.age && <p className='field-error'>{errors.age}</p>}
        </div>

        <div className='form-group'>
          <label>Gender<span>*</span></label>
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value='Male'>Male</option>
            <option value='Female'>Female</option>
            <option value='Other'>Other</option>
          </select>
        </div>

        <div className='form-group'>
          <label>Mobile Number<span>*</span></label>
          <input
            type='text'
            inputMode='numeric'
            maxLength={10}
            className={errors.contact ? 'input-error' : ''}
            placeholder='e.g. 9876543210'
            value={contact}
            onChange={(e) => {
              const val = e.target.value;
              if (/^\d{0,10}$/.test(val)) {
                setContact(val);
                clearError('contact');
              }
            }}
          />
          {errors.contact && <p className='field-error'>{errors.contact}</p>}
        </div>

        <div className='form-group'>
          <label>Registration Date<span>*</span></label>
          <input
            type='date'
            min='1900-01-01'
            max={today}
            className={errors.registrationDate ? 'input-error' : ''}
            value={registrationDate}
            onChange={(e) => {
              setRegistrationDate(e.target.value);
              clearError('registrationDate');
            }}
          />
          {errors.registrationDate && (
            <p className='field-error'>{errors.registrationDate}</p>
          )}
        </div>

        <div className='form-group'>
          <label>Status<span>*</span></label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value='Active'>Active</option>
            <option value='Admitted'>Admitted</option>
            <option value='Discharged'>Discharged</option>
          </select>
        </div>
      </div>

      <div className='form-actions'>
        <button type='submit' className='btn-primary'>
          {editing ? 'Update Patient' : 'Save Patient'}
        </button>
        <button
          type='button'
          className='btn-secondary'
          onClick={props.onCancel}
        >
          Cancel
        </button>
      </div>
      </form>
    </div>
  );
};

export default PatientForm;
