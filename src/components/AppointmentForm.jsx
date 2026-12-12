import { useState } from 'react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import FormTextarea from './FormTextarea';

const TIME_SLOTS = [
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

const APPOINTMENT_TYPES = ['In-Person', 'Follow-up', 'Checkup', 'Emergency'];
const APPOINTMENT_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

const AppointmentForm = (props) => {
  const editing = props.editingAppointment;
  const today = new Date().toLocaleDateString('en-CA');

  const [patientId, setPatientId] = useState(editing ? editing.patientId : '');
  const [doctorId, setDoctorId] = useState(editing ? editing.doctorId : '');
  const [date, setDate] = useState(editing ? editing.date : today);
  const [time, setTime] = useState(editing ? editing.time : '');
  const [type, setType] = useState(editing ? editing.type : 'In-Person');
  const [status, setStatus] = useState(editing ? editing.status : 'Scheduled');
  const [reason, setReason] = useState(editing ? editing.reason : '');
  const [notes, setNotes] = useState(editing ? editing.notes || '' : '');
  const [errors, setErrors] = useState({});

  const patients = props.patients || [];
  const doctors = props.doctors || [];
  const appointments = props.appointments || [];

  const selectedDoctor = doctors.find((doc) => doc.id === doctorId);

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      return { ...prev, [field]: '' };
    });
  };

  // Check if the chosen doctor already has a non-cancelled booking at this date and slot
  const isSlotBooked = (slot) => {
    if (!doctorId || !date) {
      return false;
    }

    return appointments.some(
      (appt) =>
        appt.doctorId === doctorId &&
        appt.date === date &&
        appt.time === slot &&
        appt.status !== 'Cancelled' &&
        (!editing || appt.id !== editing.id)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (props.isSaving) {
      return;
    }

    const newErrors = {};
    const trimmedReason = reason.trim();
    const trimmedNotes = notes.trim();

    if (!patientId) {
      newErrors.patientId = 'Please select a patient.';
    }

    if (!doctorId) {
      newErrors.doctorId = 'Please select a doctor.';
    } else if (
      selectedDoctor &&
      selectedDoctor.availability === 'On Leave' &&
      (!editing || editing.doctorId !== doctorId)
    ) {
      newErrors.doctorId = 'Selected doctor is currently On Leave.';
    }

    if (!date) {
      newErrors.date = 'Appointment date is required.';
    } else if (!editing && date < today) {
      newErrors.date = 'Appointment date cannot be in the past.';
    }

    if (!time) {
      newErrors.time = 'Please select a time slot.';
    } else if (status !== 'Cancelled' && isSlotBooked(time)) {
      newErrors.time = 'This slot is already booked for the selected doctor.';
    }

    if (!type) {
      newErrors.type = 'Appointment type is required.';
    }

    if (!trimmedReason) {
      newErrors.reason = 'Reason for visit is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    props.onSaveAppointment({
      patientId,
      doctorId,
      date,
      time,
      type,
      status,
      reason: trimmedReason,
      notes: trimmedNotes,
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
        <h3>{editing ? 'Edit Appointment' : 'Book Appointment'}</h3>

        {props.saveError && (
          <p className='form-error' role='alert'>
            {props.saveError}
          </p>
        )}

        {selectedDoctor && selectedDoctor.availability === 'Busy' && (
          <p className='inactive-notice'>
            Note: {selectedDoctor.name} is currently marked as Busy.
          </p>
        )}

        <div className='form-grid'>
          <div className='form-group'>
            <label>
              Patient<span>*</span>
            </label>
            <select
              name='patientId'
              value={patientId}
              className={errors.patientId ? 'input-error' : ''}
              onChange={(e) => {
                setPatientId(e.target.value);
                clearError('patientId');
              }}
            >
              <option value=''>Select Patient...</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} ({patient.id})
                </option>
              ))}
            </select>
            {errors.patientId && (
              <p className='field-error'>{errors.patientId}</p>
            )}
          </div>

          <div className='form-group'>
            <label>
              Doctor<span>*</span>
            </label>
            <select
              name='doctorId'
              value={doctorId}
              className={errors.doctorId ? 'input-error' : ''}
              onChange={(e) => {
                setDoctorId(e.target.value);
                clearError('doctorId');
                clearError('time');
              }}
            >
              <option value=''>Select Doctor...</option>
              {doctors.map((doctor) => {
                const isOnLeave =
                  doctor.availability === 'On Leave' &&
                  (!editing || editing.doctorId !== doctor.id);

                return (
                  <option
                    key={doctor.id}
                    value={doctor.id}
                    disabled={isOnLeave}
                  >
                    {doctor.name} - {doctor.specialization} (
                    {doctor.availability})
                  </option>
                );
              })}
            </select>
            {errors.doctorId && (
              <p className='field-error'>{errors.doctorId}</p>
            )}
          </div>

          <div className='form-group'>
            <label>
              Date<span>*</span>
            </label>
            <input
              type='date'
              name='date'
              min={!editing ? today : undefined}
              value={date}
              className={errors.date ? 'input-error' : ''}
              onChange={(e) => {
                setDate(e.target.value);
                clearError('date');
                clearError('time');
              }}
            />
            {errors.date && <p className='field-error'>{errors.date}</p>}
          </div>

          <div className='form-group'>
            <label>
              Time Slot<span>*</span>
            </label>
            <select
              name='time'
              value={time}
              className={errors.time ? 'input-error' : ''}
              onChange={(e) => {
                setTime(e.target.value);
                clearError('time');
              }}
            >
              <option value=''>Select Time Slot...</option>
              {TIME_SLOTS.map((slot) => {
                const booked = isSlotBooked(slot);
                return (
                  <option key={slot} value={slot} disabled={booked}>
                    {booked ? `${slot} (Booked)` : slot}
                  </option>
                );
              })}
            </select>
            {errors.time && <p className='field-error'>{errors.time}</p>}
          </div>

          <FormSelect
            label='Consultation Type'
            name='type'
            required={true}
            options={APPOINTMENT_TYPES}
            value={type}
            error={errors.type}
            onChange={(e) => {
              setType(e.target.value);
              clearError('type');
            }}
          />

          {editing && (
            <FormSelect
              label='Status'
              name='status'
              required={true}
              options={APPOINTMENT_STATUSES}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            />
          )}
        </div>

        <FormInput
          label='Reason for Visit'
          name='reason'
          required={true}
          maxLength={100}
          placeholder='e.g. Blood pressure checkup'
          value={reason}
          error={errors.reason}
          onChange={(e) => {
            setReason(e.target.value);
            clearError('reason');
          }}
        />

        <FormTextarea
          label='Notes'
          name='notes'
          maxLength={200}
          rows={2}
          placeholder='Optional instructions or notes...'
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className='form-actions'>
          <button
            type='submit'
            className='btn-primary'
            disabled={props.isSaving}
          >
            {props.isSaving
              ? 'Saving...'
              : editing
                ? 'Update Appointment'
                : 'Book Appointment'}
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

export default AppointmentForm;
