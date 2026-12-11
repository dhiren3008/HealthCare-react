const DepartmentDetails = (props) => {
  const department = props.department;

  if (!department) {
    return null;
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onClose();
    }
  };

  const isActive = department.status === 'Active';
  const specializations = department.specializations || [];

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='doctor-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='department-modal-title'
      >
        <div className='doctor-modal-header'>
          <div>
            <span className='doctor-id-tag'>{department.id}</span>
            <h3 id='department-modal-title'>{department.name}</h3>
          </div>
          <span
            className={`availability-badge ${
              isActive ? 'badge-available' : 'badge-leave'
            }`}
          >
            {department.status}
          </span>
        </div>

        <p className='doctor-modal-bio'>
          {department.description || 'No description added yet.'}
        </p>

        <div className='submitted-section'>
          <h4>Specializations ({specializations.length})</h4>
          {specializations.length === 0 ? (
            <p className='meta-value'>No specializations added yet.</p>
          ) : (
            <ul>
              {specializations.map((spec) => (
                <li key={spec.id}>{spec.name}</li>
              ))}
            </ul>
          )}
        </div>

        <div className='form-actions'>
          <button
            type='button'
            className='btn-primary'
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetails;
