const STATUS_BADGE_CLASS = {
  Scheduled: 'badge-busy',
  Completed: 'badge-available',
  Cancelled: 'badge-leave',
};

const AppointmentDetailsModal = (props) => {
  const appointment = props.appointment;

  if (!appointment) {
    return null;
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onClose();
    }
  };

  const badgeClass = STATUS_BADGE_CLASS[appointment.status] || 'badge-busy';

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='doctor-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='appointment-modal-title'
      >
        <div className='doctor-modal-header'>
          <div>
            <span className='doctor-id-tag'>{appointment.id}</span>
            <h3 id='appointment-modal-title'>{appointment.patientName}</h3>
            <p className='doctor-modal-specialty'>
              With {appointment.doctorName}
              {appointment.doctorSpecialization
                ? ` (${appointment.doctorSpecialization})`
                : ''}
            </p>
          </div>
          <span className={`availability-badge ${badgeClass}`}>
            {appointment.status}
          </span>
        </div>

        <div className='doctor-modal-bio'>
          <strong>Reason for Visit:</strong> {appointment.reason}
        </div>

        <div className='doctor-detail-grid'>
          <div className='submitted-item'>
            <p>Date</p>
            <span>{appointment.date}</span>
          </div>
          <div className='submitted-item'>
            <p>Time Slot</p>
            <span>{appointment.time}</span>
          </div>
          <div className='submitted-item'>
            <p>Consultation Type</p>
            <span>{appointment.type}</span>
          </div>
          <div className='submitted-item'>
            <p>Status</p>
            <span>{appointment.status}</span>
          </div>
          <div className='submitted-item full-width'>
            <p>Notes</p>
            <span>{appointment.notes || 'No additional notes.'}</span>
          </div>
        </div>

        <div className='form-actions'>
          <button
            type='button'
            className='btn-primary'
            onClick={() => props.onEdit(appointment)}
          >
            Edit Appointment
          </button>
          <button
            type='button'
            className='btn-secondary'
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetailsModal;
