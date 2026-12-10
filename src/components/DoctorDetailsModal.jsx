const AVAILABILITY_CLASS = {
  Available: 'badge-available',
  Busy: 'badge-busy',
  'On Leave': 'badge-leave',
};

const DoctorDetailsModal = ({ doctor, onClose }) => {
  if (!doctor) {
    return null;
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const badgeClass = AVAILABILITY_CLASS[doctor.availability] || 'badge-leave';

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='doctor-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='doctor-modal-title'
      >
        <div className='doctor-modal-header'>
          <div>
            <span className='doctor-id-tag'>{doctor.id}</span>
            <h3 id='doctor-modal-title'>{doctor.name}</h3>
            <p className='doctor-modal-specialty'>
              {doctor.specialization} &bull; {doctor.qualification}
            </p>
          </div>
          <span className={`availability-badge ${badgeClass}`}>
            {doctor.availability}
          </span>
        </div>

        <p className='doctor-modal-bio'>{doctor.bio}</p>

        <div className='doctor-detail-grid'>
          <div className='submitted-item'>
            <p>Experience</p>
            <span>
              {doctor.experience} {doctor.experience === 1 ? 'year' : 'years'}
            </span>
          </div>
          <div className='submitted-item'>
            <p>Consultation Fee</p>
            <span>&#8377;{doctor.consultationFee}</span>
          </div>
          <div className='submitted-item'>
            <p>Department / Room</p>
            <span>{doctor.department}</span>
          </div>
          <div className='submitted-item'>
            <p>Timings</p>
            <span>{doctor.timings}</span>
          </div>
          <div className='submitted-item'>
            <p>Phone</p>
            <span>{doctor.phone}</span>
          </div>
          <div className='submitted-item'>
            <p>Email</p>
            <span>{doctor.email}</span>
          </div>
          <div className='submitted-item'>
            <p>Languages</p>
            <span>{doctor.languages?.join(', ') || 'English'}</span>
          </div>
          <div className='submitted-item'>
            <p>Rating</p>
            <span>{doctor.rating} / 5.0</span>
          </div>
        </div>

        <div className='form-actions'>
          <button type='button' className='btn-primary' onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailsModal;
