import { useState } from 'react';
import SpecializationDoctors from './SpecializationDoctors';

const DepartmentDetails = (props) => {
  const department = props.department;
  const [expandedSpecId, setExpandedSpecId] = useState(null);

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

  const handleToggleDoctors = (specId) => {
    setExpandedSpecId((prev) => (prev === specId ? null : specId));
  };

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
            <ul className='spec-list'>
              {specializations.map((spec) => {
                const matchingDoctors = props.getMatchingDoctors(spec.name);
                const count = matchingDoctors.length;
                const isExpanded = expandedSpecId === spec.id;

                return (
                  <li key={spec.id} className='spec-item'>
                    <div className='spec-item-row'>
                      <div className='spec-info'>
                        <span className='spec-name'>{spec.name}</span>
                        <button
                          type='button'
                          className='spec-count-btn'
                          aria-expanded={isExpanded}
                          onClick={() => handleToggleDoctors(spec.id)}
                        >
                          {count} {count === 1 ? 'doctor' : 'doctors'}{' '}
                          {isExpanded ? '(Hide)' : '(View)'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className='spec-doctors'>
                        <SpecializationDoctors doctors={matchingDoctors} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className='form-actions'>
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

export default DepartmentDetails;
