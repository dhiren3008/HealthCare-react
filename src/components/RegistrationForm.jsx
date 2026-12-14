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

const RegistrationForm = (props) => {
  const today = new Date().toLocaleDateString('en-CA');
  const editing = props.editingRegistration;

  const [formData, setFormData] = useState(editing ? editing : initialFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    if (name === 'mobile' || name === 'emergencyMobile') {
      if (!/^\d{0,10}$/.test(value)) {
        return;
      }
    }

    if (name === 'fullName' || name === 'emergencyName') {
      if (value !== '' && !/^[A-Za-z\s.'-]+$/.test(value)) {
        return;
      }
    }

    if (name === 'dob') {
      const calculatedAge = calculateAge(value);
      setFormData({
        ...formData,
        dob: value,
        age: calculatedAge,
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

  const validate = (step) => {
    const newErrors = {};

    if (step === 1) {
      const trimmedName = formData.fullName.trim();
      const trimmedMobile = formData.mobile.trim();
      const trimmedEmail = formData.email.trim();
      const trimmedAddress = formData.address.trim();

      if (!trimmedName) {
        newErrors.fullName = 'Full name is required.';
      } else if (trimmedName.length < 2) {
        newErrors.fullName = 'Name must be at least 2 characters.';
      } else if (!/^[A-Za-z\s.'-]+$/.test(trimmedName)) {
        newErrors.fullName = "Name can only contain letters, spaces, ., ', and -.";
      } else if (!/[A-Za-z]/.test(trimmedName)) {
        newErrors.fullName = 'Name must contain at least one letter.';
      }

      if (!formData.dob) {
        newErrors.dob = 'Date of birth is required.';
      } else if (calculateAge(formData.dob) === '') {
        newErrors.dob = 'Date of birth cannot be in the future.';
      } else if (Number(formData.age) > 120) {
        newErrors.dob = 'Age must be 120 or less.';
      }

      if (!formData.gender) {
        newErrors.gender = 'Gender is required.';
      }

      if (!trimmedMobile) {
        newErrors.mobile = 'Mobile number is required.';
      } else if (!/^[6-9]\d{9}$/.test(trimmedMobile)) {
        newErrors.mobile = 'Mobile number must be 10 digits starting with 6-9.';
      }

      if (!trimmedEmail) {
        newErrors.email = 'Email address is required.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        newErrors.email = 'Please enter a valid email address.';
      }

      if (!trimmedAddress) {
        newErrors.address = 'Address is required.';
      } else if (trimmedAddress.length < 5) {
        newErrors.address = 'Please enter a complete address.';
      }
    }

    if (step === 2) {
      if (!formData.bloodGroup) {
        newErrors.bloodGroup = 'Blood group is required.';
      }
    }

    if (step === 3) {
      const trimmedEmergencyName = formData.emergencyName.trim();
      const trimmedEmergencyMobile = formData.emergencyMobile.trim();

      if (!trimmedEmergencyName) {
        newErrors.emergencyName = 'Contact person name is required.';
      } else if (trimmedEmergencyName.length < 2) {
        newErrors.emergencyName = 'Name must be at least 2 characters.';
      } else if (!/^[A-Za-z\s.'-]+$/.test(trimmedEmergencyName)) {
        newErrors.emergencyName =
          "Name can only contain letters, spaces, ., ', and -.";
      } else if (!/[A-Za-z]/.test(trimmedEmergencyName)) {
        newErrors.emergencyName = 'Name must contain at least one letter.';
      }

      if (!formData.emergencyRelation) {
        newErrors.emergencyRelation = 'Relationship is required.';
      }

      if (!trimmedEmergencyMobile) {
        newErrors.emergencyMobile = 'Emergency mobile number is required.';
      } else if (!/^[6-9]\d{9}$/.test(trimmedEmergencyMobile)) {
        newErrors.emergencyMobile =
          'Mobile number must be 10 digits starting with 6-9.';
      } else if (trimmedEmergencyMobile === formData.mobile.trim()) {
        newErrors.emergencyMobile =
          'Emergency mobile must be different from patient mobile.';
      }
    }

    return newErrors;
  };

  const handleNext = () => {
    const stepErrors = validate(currentStep);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setErrors({});
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setErrors({});
    setCurrentStep(1);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !props.isSaving && props.onClose) {
      props.onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const stepErrors = validate(3);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const result = await props.onSaveRegistration(formData);
    if (result && result.ok === false) {
      return;
    }

    setFormData(initialFormData);
    setErrors({});
    setCurrentStep(1);
  };

  let step1Class = 'step-circle';
  if (currentStep === 1) {
    step1Class = 'step-circle active';
  } else if (currentStep > 1) {
    step1Class = 'step-circle completed';
  }

  let step2Class = 'step-circle';
  if (currentStep === 2) {
    step2Class = 'step-circle active';
  } else if (currentStep > 2) {
    step2Class = 'step-circle completed';
  }

  let step3Class = 'step-circle';
  if (currentStep === 3) {
    step3Class = 'step-circle active';
  }

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='patient-form registration-modal'
        role='dialog'
        aria-modal='true'
      >
        <div className='registration-modal-header'>
          <h2>
            {editing ? 'Edit Registration' : 'Registration & Medical Information'}
          </h2>
          <button
            type='button'
            className='modal-close-btn'
            disabled={props.isSaving}
            onClick={props.onClose}
            aria-label='Close registration form'
          >
            &times;
          </button>
        </div>

        {props.saveError && (
          <p className='form-error' role='alert'>
            {props.saveError}
          </p>
        )}

      <div className='step-progress'>
        <div className='step-track'>
          <div className={step1Class}>1</div>
          <div className={currentStep > 1 ? 'step-line completed' : 'step-line'} />
          <div className={step2Class}>2</div>
          <div className={currentStep > 2 ? 'step-line completed' : 'step-line'} />
          <div className={step3Class}>3</div>
        </div>
        <p className='step-counter'>Step {currentStep}/3</p>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        {currentStep === 1 && (
          <div className='form-section'>
            <div className='wizard-header'>
              <h3>Personal Information</h3>
              <p>Please fill in the patient&apos;s personal details below.</p>
            </div>
            <div className='wizard-grid'>
              <FormInput
                label='Full Name'
                name='fullName'
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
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
                value={formData.age}
                onChange={handleChange}
                error={errors.age}
                placeholder='Auto-calculated'
                readOnly={true}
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
                name='mobile'
                type='tel'
                inputMode='numeric'
                value={formData.mobile}
                onChange={handleChange}
                error={errors.mobile}
                placeholder='e.g. 9876543210'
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
                placeholder='e.g. ritu@example.com'
                maxLength={100}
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
        )}

        {currentStep === 2 && (
          <div className='form-section'>
            <div className='wizard-header'>
              <h3>Medical Information</h3>
              <p>Enter blood group and any relevant medical details.</p>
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
                placeholder='e.g. Diabetes, Asthma (or None)'
                maxLength={250}
              />

              <FormTextarea
                label='Allergies'
                name='allergies'
                value={formData.allergies}
                onChange={handleChange}
                placeholder='e.g. Penicillin, Peanuts (or None)'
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
                placeholder='Past surgeries, hospitalizations, or family history'
                maxLength={250}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className='form-section'>
            <div className='wizard-header'>
              <h3>Emergency Contact</h3>
              <p>Who should we contact in case of an emergency?</p>
            </div>
            <div className='wizard-grid'>
              <FormInput
                label='Contact Person'
                name='emergencyName'
                value={formData.emergencyName}
                onChange={handleChange}
                error={errors.emergencyName}
                placeholder='e.g. Suresh Verma'
                maxLength={50}
                required={true}
              />

              <FormSelect
                label='Relationship'
                name='emergencyRelation'
                value={formData.emergencyRelation}
                onChange={handleChange}
                error={errors.emergencyRelation}
                options={['Parent', 'Spouse', 'Sibling', 'Child', 'Friend', 'Other']}
                placeholder='Select Relationship'
                required={true}
              />

              <div className='full-width'>
                <FormInput
                  label='Emergency Mobile'
                  name='emergencyMobile'
                  type='tel'
                  inputMode='numeric'
                  value={formData.emergencyMobile}
                  onChange={handleChange}
                  error={errors.emergencyMobile}
                  placeholder='e.g. 9876543210'
                  maxLength={10}
                  required={true}
                />
              </div>
            </div>
          </div>
        )}

        <div className='wizard-footer'>
          {currentStep > 1 ? (
            <button
              type='button'
              className='btn-secondary'
              onClick={handleBack}
            >
              ← Back
            </button>
          ) : (
            <div />
          )}

          <div className='wizard-actions'>
            <button
              type='button'
              className='btn-secondary'
              disabled={props.isSaving}
              onClick={handleReset}
            >
              Reset
            </button>

            {currentStep < 3 ? (
              <button
                key='next-btn'
                type='button'
                className='btn-primary'
                onClick={handleNext}
              >
                Next →
              </button>
            ) : (
              <button
                key='submit-btn'
                type='submit'
                className='btn-primary'
                disabled={props.isSaving}
              >
                {props.isSaving
                  ? 'Saving...'
                  : editing
                    ? 'Update'
                    : 'Submit'}
              </button>
            )}
          </div>
        </div>
      </form>
      </div>
    </div>
  );
};

export default RegistrationForm;
