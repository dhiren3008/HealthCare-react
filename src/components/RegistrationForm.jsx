import { useState } from 'react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import FormTextarea from './FormTextarea';

const initialFormData = {
  fullName: '',
  dob: '',
  age: '',
  gender: '',
  mobile: '',
  email: '',
  address: '',
  bloodGroup: '',
  conditions: '',
  allergies: '',
  medications: '',
  history: '',
  emergencyName: '',
  emergencyRelation: '',
  emergencyMobile: '',
};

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

const RegistrationForm = () => {
  const [formData, setFormData] = useState(initialFormData);

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    if (name === 'dob') {
      const calculatedAge = calculateAge(value);
      setFormData({
        ...formData,
        dob: value,
        age: calculatedAge,
      });
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  return (
    <div className='panel'>
      <h2>Registration & Medical Information</h2>

      <form noValidate>
        <div className='form-section'>
          <h3>Personal Information</h3>
          <div className='form-grid'>
            <FormInput
              label='Full Name'
              name='fullName'
              value={formData.fullName}
              onChange={handleChange}
              placeholder='e.g. Ritu Verma'
              required={true}
            />

            <FormInput
              label='Date of Birth'
              name='dob'
              type='date'
              value={formData.dob}
              onChange={handleChange}
              required={true}
            />

            <FormInput
              label='Age'
              name='age'
              value={formData.age}
              onChange={handleChange}
              placeholder='Auto-calculated'
              readOnly={true}
              required={true}
            />

            <FormSelect
              label='Gender'
              name='gender'
              value={formData.gender}
              onChange={handleChange}
              options={['Male', 'Female', 'Other']}
              placeholder='Select Gender'
              required={true}
            />

            <FormInput
              label='Mobile Number'
              name='mobile'
              type='tel'
              value={formData.mobile}
              onChange={handleChange}
              placeholder='e.g. 9876543210'
              required={true}
            />

            <FormInput
              label='Email Address'
              name='email'
              type='email'
              value={formData.email}
              onChange={handleChange}
              placeholder='e.g. ritu@example.com'
              required={true}
            />

            <FormTextarea
              label='Address'
              name='address'
              value={formData.address}
              onChange={handleChange}
              placeholder='Enter full address'
              required={true}
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default RegistrationForm;
