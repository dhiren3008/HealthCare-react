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
  const [currentStep, setCurrentStep] = useState(1);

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

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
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
    <div className='panel'>
      <h2>Registration & Medical Information</h2>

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

      <form noValidate>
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

              <div className='full-width'>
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
              />

              <FormTextarea
                label='Allergies'
                name='allergies'
                value={formData.allergies}
                onChange={handleChange}
                placeholder='e.g. Penicillin, Peanuts (or None)'
              />

              <FormTextarea
                label='Current Medications'
                name='medications'
                value={formData.medications}
                onChange={handleChange}
                placeholder='Current medications and dosage'
              />

              <FormTextarea
                label='Medical History'
                name='history'
                value={formData.history}
                onChange={handleChange}
                placeholder='Past surgeries, hospitalizations, or family history'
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
                placeholder='e.g. Suresh Verma'
                required={true}
              />

              <FormSelect
                label='Relationship'
                name='emergencyRelation'
                value={formData.emergencyRelation}
                onChange={handleChange}
                options={['Parent', 'Spouse', 'Sibling', 'Child', 'Friend', 'Other']}
                placeholder='Select Relationship'
                required={true}
              />

              <div className='full-width'>
                <FormInput
                  label='Emergency Mobile'
                  name='emergencyMobile'
                  type='tel'
                  value={formData.emergencyMobile}
                  onChange={handleChange}
                  placeholder='e.g. 9876543210'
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
            {currentStep < 3 ? (
              <button
                type='button'
                className='btn-primary'
                onClick={handleNext}
              >
                Next →
              </button>
            ) : (
              <button type='submit' className='btn-primary'>
                Submit
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default RegistrationForm;
