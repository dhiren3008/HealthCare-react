import { useState } from 'react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TIME_OPTIONS = [
  '08:00 AM',
  '08:30 AM',
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
];

const AVAILABILITY_OPTIONS = ['Available', 'Busy', 'On Leave'];

const parseTimings = (timingsText) => {
  const defaults = {
    fromDay: 'Mon',
    toDay: 'Fri',
    startTime: '09:00 AM',
    endTime: '05:00 PM',
  };

  if (!timingsText || !timingsText.includes(', ')) {
    return defaults;
  }

  const parts = timingsText.split(', ');
  const dayParts = (parts[0] || '').split(' - ');
  const timeParts = (parts[1] || '').split(' - ');

  return {
    fromDay: DAYS.includes(dayParts[0]) ? dayParts[0] : defaults.fromDay,
    toDay: DAYS.includes(dayParts[1]) ? dayParts[1] : defaults.toDay,
    startTime: TIME_OPTIONS.includes(timeParts[0])
      ? timeParts[0]
      : defaults.startTime,
    endTime: TIME_OPTIONS.includes(timeParts[1])
      ? timeParts[1]
      : defaults.endTime,
  };
};

const DoctorForm = (props) => {
  const editing = props.editingDoctor;
  const initialTimings = parseTimings(editing ? editing.timings : '');

  const [name, setName] = useState(editing ? editing.name : '');
  const [specialization, setSpecialization] = useState(
    editing ? editing.specialization : ''
  );
  const [qualification, setQualification] = useState(
    editing ? editing.qualification : ''
  );
  const [experience, setExperience] = useState(
    editing ? String(editing.experience) : ''
  );
  const [availability, setAvailability] = useState(
    editing ? editing.availability : 'Available'
  );
  const [consultationFee, setConsultationFee] = useState(
    editing ? String(editing.consultationFee) : ''
  );
  const [phone, setPhone] = useState(editing ? editing.phone : '');
  const [email, setEmail] = useState(editing ? editing.email : '');

  const [fromDay, setFromDay] = useState(initialTimings.fromDay);
  const [toDay, setToDay] = useState(initialTimings.toDay);
  const [startTime, setStartTime] = useState(initialTimings.startTime);
  const [endTime, setEndTime] = useState(initialTimings.endTime);

  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (props.isSaving) {
      return;
    }

    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedSpec = specialization.trim();
    const trimmedQual = qualification.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const allDoctors = props.doctors || [];

    if (!trimmedName) {
      newErrors.name = 'Doctor name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    } else if (!/^[A-Za-z\s.'-]+$/.test(trimmedName) || !/[A-Za-z]/.test(trimmedName)) {
      newErrors.name = 'Name can only contain letters and basic punctuation.';
    }

    if (!trimmedSpec) {
      newErrors.specialization = 'Specialization is required.';
    } else if (trimmedSpec.length < 2) {
      newErrors.specialization = 'Specialization must be at least 2 characters.';
    } else if (!/^[A-Za-z\s&'-]+$/.test(trimmedSpec) || !/[A-Za-z]/.test(trimmedSpec)) {
      newErrors.specialization = 'Specialization must contain letters only.';
    }

    if (!trimmedQual) {
      newErrors.qualification = 'Qualification is required.';
    } else if (trimmedQual.length < 2) {
      newErrors.qualification = 'Qualification must be at least 2 characters.';
    } else if (!/^[A-Za-z\s.,()/'-]+$/.test(trimmedQual) || !/[A-Za-z]/.test(trimmedQual)) {
      newErrors.qualification = 'Qualification must contain letters, not numbers.';
    }

    if (experience === '') {
      newErrors.experience = 'Experience is required.';
    } else {
      const expNum = Number(experience);
      if (!Number.isInteger(expNum) || expNum < 0 || expNum > 60) {
        newErrors.experience = 'Experience must be a whole number between 0 and 60.';
      }
    }

    if (consultationFee === '') {
      newErrors.consultationFee = 'Consultation fee is required.';
    } else {
      const feeNum = Number(consultationFee);
      if (!Number.isInteger(feeNum) || feeNum < 1 || feeNum > 10000) {
        newErrors.consultationFee = 'Fee must be a whole number between 1 and 100000.';
      }
    }

    if (!availability) {
      newErrors.availability = 'Availability is required.';
    }

    if (!trimmedPhone) {
      newErrors.phone = 'Phone number is required.';
    } else if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
      newErrors.phone = 'Phone must be 10 digits starting with 6-9.';
    } else if (
      allDoctors.some(
        (doc) => doc.phone === trimmedPhone && (!editing || doc.id !== editing.id)
      )
    ) {
      newErrors.phone = 'A doctor with this phone number already exists.';
    }

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    } else if (
      allDoctors.some(
        (doc) =>
          String(doc.email || '').toLowerCase() === trimmedEmail.toLowerCase() &&
          (!editing || doc.id !== editing.id)
      )
    ) {
      newErrors.email = 'A doctor with this email already exists.';
    }

    if (TIME_OPTIONS.indexOf(endTime) <= TIME_OPTIONS.indexOf(startTime)) {
      newErrors.endTime = 'End time must be after start time.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const timings = `${fromDay} - ${toDay}, ${startTime} - ${endTime}`;

    props.onSaveDoctor({
      name: trimmedName,
      specialization: trimmedSpec,
      qualification: trimmedQual,
      experience: Number(experience),
      availability,
      consultationFee: Number(consultationFee),
      phone: trimmedPhone,
      email: trimmedEmail,
      timings,
      department: editing?.department || `${trimmedSpec} Department`,
      languages: editing?.languages || ['English'],
      rating: editing?.rating ?? 4.5,
      bio: editing?.bio || `${trimmedName} is a ${trimmedSpec} specialist.`,
    });
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !props.isSaving) {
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
        <h3>{editing ? 'Edit Doctor' : 'Add Doctor'}</h3>

        {props.saveError && (
          <p className='form-error' role='alert'>
            {props.saveError}
          </p>
        )}

        <div className='form-grid'>
          <FormInput
            label='Doctor Name'
            name='name'
            required={true}
            maxLength={60}
            placeholder='e.g. Dr. Priya Verma'
            value={name}
            error={errors.name}
            onChange={(e) => {
              const val = e.target.value;
              if (!/^[A-Za-z\s.'-]*$/.test(val)) {
                return;
              }
              setName(val);
              clearError('name');
            }}
          />

          <FormInput
            label='Specialization'
            name='specialization'
            required={true}
            maxLength={50}
            placeholder='e.g. Cardiology'
            value={specialization}
            error={errors.specialization}
            onChange={(e) => {
              const val = e.target.value;
              if (!/^[A-Za-z\s&'-]*$/.test(val)) {
                return;
              }
              setSpecialization(val);
              clearError('specialization');
            }}
          />

          <FormInput
            label='Qualification'
            name='qualification'
            required={true}
            maxLength={80}
            placeholder='e.g. MBBS, MD'
            value={qualification}
            error={errors.qualification}
            onChange={(e) => {
              const val = e.target.value;
              if (!/^[A-Za-z\s.,()/'-]*$/.test(val)) {
                return;
              }
              setQualification(val);
              clearError('qualification');
            }}
          />

          <FormInput
            label='Experience (Years)'
            name='experience'
            inputMode='numeric'
            maxLength={2}
            required={true}
            placeholder='e.g. 8'
            value={experience}
            error={errors.experience}
            onChange={(e) => {
              const val = e.target.value;
              if (val !== '' && (!/^\d+$/.test(val) || Number(val) > 60)) {
                return;
              }
              setExperience(val);
              clearError('experience');
            }}
          />

          <FormSelect
            label='Availability'
            name='availability'
            required={true}
            options={AVAILABILITY_OPTIONS}
            value={availability}
            error={errors.availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              clearError('availability');
            }}
          />

          <FormInput
            label='Consultation Fee'
            name='consultationFee'
            inputMode='numeric'
            maxLength={6}
            required={true}
            placeholder='e.g. 800'
            value={consultationFee}
            error={errors.consultationFee}
            onChange={(e) => {
              const val = e.target.value;
              if (val !== '' && (!/^\d+$/.test(val) || Number(val) > 100000)) {
                return;
              }
              setConsultationFee(val);
              clearError('consultationFee');
            }}
          />

          <FormInput
            label='Phone'
            name='phone'
            inputMode='numeric'
            maxLength={10}
            required={true}
            placeholder='10-digit number'
            value={phone}
            error={errors.phone}
            onChange={(e) => {
              const val = e.target.value;
              if (!/^\d{0,10}$/.test(val)) {
                return;
              }
              setPhone(val);
              clearError('phone');
            }}
          />

          <FormInput
            label='Email'
            name='email'
            type='email'
            required={true}
            placeholder='doctor@healthcare.org'
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
          />

          <FormSelect
            label='Working From Day'
            name='fromDay'
            required={true}
            options={DAYS}
            value={fromDay}
            onChange={(e) => setFromDay(e.target.value)}
          />

          <FormSelect
            label='Working To Day'
            name='toDay'
            required={true}
            options={DAYS}
            value={toDay}
            onChange={(e) => setToDay(e.target.value)}
          />

          <FormSelect
            label='Start Time'
            name='startTime'
            required={true}
            options={TIME_OPTIONS}
            value={startTime}
            onChange={(e) => {
              setStartTime(e.target.value);
              clearError('endTime');
            }}
          />

          <FormSelect
            label='End Time'
            name='endTime'
            required={true}
            options={TIME_OPTIONS}
            value={endTime}
            error={errors.endTime}
            onChange={(e) => {
              setEndTime(e.target.value);
              clearError('endTime');
            }}
          />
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
                ? 'Update Doctor'
                : 'Add Doctor'}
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

export default DoctorForm;
