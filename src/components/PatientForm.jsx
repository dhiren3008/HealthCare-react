import { useState } from 'react';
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

const PatientForm = (props) => {
  const editing = props.editingPatient;
  const today = new Date().toLocaleDateString('en-CA');

  const [formData, setFormData] = useState({
    name: editing ? editing.name || '' : '',
    dob: editing ? editing.dob || '' : '',
    age: editing && editing.age !== undefined ? String(editing.age) : '',
    gender: editing ? editing.gender || 'Male' : 'Male',
    contact: editing ? editing.contact || '' : '',
    email: editing ? editing.email || '' : '',
    address: editing ? editing.address || '' : '',
    registrationDate: editing ? editing.registrationDate || today : today,
    status: editing ? editing.status || 'Active' : 'Active',
    bloodGroup: editing ? editing.bloodGroup || '' : '',
    conditions: editing ? editing.conditions || '' : '',
    allergies: editing ? editing.allergies || '' : '',
    medications: editing ? editing.medications || '' : '',
    history: editing ? editing.history || '' : '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    if (name === 'name' && !/^[A-Za-z\s.'-]*$/.test(value)) {
      return;
    }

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

  const handleSubmit = (e) => {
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
        (patient) =>
          patient.contact === trimmedContact &&
          (!editing || patient.id !== editing.id)
      )
    ) {
      newErrors.contact = 'A patient with this mobile number already exists.';
    }

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.registrationDate) {
      newErrors.registrationDate = 'Registration date is required.';
    } else if (!editing && formData.registrationDate < today) {
      newErrors.registrationDate = 'Registration date cannot be in the past.';
    } else if (!editing && formData.registrationDate > today) {
      newErrors.registrationDate = 'Registration date cannot be in the future.';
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

    props.onSavePatient({
      name: trimmedName,
      dob: formData.dob,
      age: Number(formData.age),
      gender: formData.gender,
      contact: trimmedContact,
      email: trimmedEmail,
      address: trimmedAddress,
      registrationDate: formData.registrationDate,
      status: formData.status,
      bloodGroup: formData.bloodGroup,
      conditions: formData.conditions.trim(),
      allergies: formData.allergies.trim(),
      medications: formData.medications.trim(),
      history: formData.history.trim(),
    });
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onCancel();
    }
  };

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <form
        className='patient-form'
        onSubmit={handleSubmit}
        noValidate
        role='dialog'
        aria-modal='true'
      >
        <h3>{editing ? 'Edit Patient' : 'Add New Patient'}</h3>

        {props.saveError && (
          <p className='form-error' role='alert'>
            {props.saveError}
          </p>
        )}
        
        <div className='form-section'>
          <div className='wizard-header'>
            <h3>Personal Information</h3>
            <p>Fill in the patient&apos;s personal details below.</p>
          </div>
          <div className='wizard-grid'>
            <FormInput
              label='Full Name'
              name='name'
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              placeholder='e.g. Ritu Verma'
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
              placeholder='Auto-calculated'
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
              maxLength={10}
              value={formData.contact}
              onChange={handleChange}
              error={errors.contact}
              placeholder='e.g. 9876543210'
              required={true}
            />
            <FormInput
              label='Email Address'
              name='email'
              type='email'
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder='e.g. ritu@example.com'
              required={true}
            />
            <FormInput
              label='Registration Date'
              name='registrationDate'
              type='date'
              min={editing ? undefined : today}
              max={editing ? undefined : today}
              readOnly={Boolean(editing)}
              value={formData.registrationDate}
              onChange={handleChange}
              error={errors.registrationDate}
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
                placeholder='Enter full address'
                maxLength={200}
                required={true}
              />
            </div>
          </div>
        </div>

        <div className='form-section'>
          <div className='wizard-header'>
            <h3>Medical Information</h3>
            <p>Enter blood group and medical details.</p>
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
              placeholder='e.g. Diabetes, Asthma'
              maxLength={250}
            />
            <FormTextarea
              label='Allergies'
              name='allergies'
              value={formData.allergies}
              onChange={handleChange}
              placeholder='e.g. Penicillin, Peanuts'
              maxLength={250}
            />
            <FormTextarea
              label='Current Medications'
              name='medications'
              value={formData.medications}
              onChange={handleChange}
              placeholder='Current medications and dosage'
              maxLength={250}
            />
            <FormTextarea
              label='Medical History'
              name='history'
              value={formData.history}
              onChange={handleChange}
              placeholder='Past surgeries or hospitalizations'
              maxLength={250}
            />
          </div>
        </div>

        <div className='form-actions'>
          <button
            type='submit'
            className='btn-primary'
            disabled={props.isSaving}
          >
            {props.isSaving
              ? 'Saving...'
              : editing
                ? 'Save Changes'
                : 'Save Patient'}
          </button>
          <button
            type='button'
            className='btn-secondary'
            disabled={props.isSaving}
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
