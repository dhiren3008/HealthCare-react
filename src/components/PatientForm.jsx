import { useState } from 'react';

const PatientForm = (props) => {
  const today = new Date().toISOString().split('T')[0];
  const editing = props.editingPatient;

  const [name, setName] = useState(editing ? editing.name : '');
  const [age, setAge] = useState(editing ? editing.age : '');
  const [gender, setGender] = useState(editing ? editing.gender : 'Male');
  const [contact, setContact] = useState(editing ? editing.contact : '');
  const [registrationDate, setRegistrationDate] = useState(
    editing ? editing.registrationDate : today
  );
  const [status, setStatus] = useState(editing ? editing.status : 'Active');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !name.trim() ||
      age === '' ||
      !contact.trim() ||
      !registrationDate
    ) {
      setError('Please fill in all fields.');
      return;
    }

    props.onSavePatient({
      name: name.trim(),
      age: Number(age),
      gender: gender,
      contact: contact.trim(),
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
    setError('');
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onCancel();
    }
  };

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <form className='patient-form' onSubmit={handleSubmit}>
      <h3>{editing ? 'Edit Patient' : 'Add New Patient'}</h3>

      {error && <p className='form-error'>{error}</p>}

      <div className='form-grid'>
        <div className='form-group'>
          <label>Full Name<span>*</span></label>
          <input
            type='text'
            placeholder='e.g. Ritu Verma'
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className='form-group'>
          <label>Age<span>*</span></label>
          <input
            type='number'
            min='0'
            max='120'
            placeholder='e.g. 32'
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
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
            placeholder='e.g. 9876543210'
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>

        <div className='form-group'>
          <label>Registration Date<span>*</span></label>
          <input
            type='date'
            value={registrationDate}
            onChange={(e) => setRegistrationDate(e.target.value)}
          />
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
