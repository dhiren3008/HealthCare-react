import { useState } from 'react';
import FormInput from './FormInput';

const DepartmentDetails = (props) => {
  const department = props.department;
  const [specName, setSpecName] = useState('');
  const [editingSpec, setEditingSpec] = useState(null);
  const [specError, setSpecError] = useState('');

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
  const doctors = props.doctors || [];

  const getDoctorCount = (specializationName) => {
    const target = specializationName.trim().toLowerCase();
    return doctors.filter(
      (doc) => (doc.specialization || '').trim().toLowerCase() === target
    ).length;
  };

  const handleSpecSubmit = async (e) => {
    e.preventDefault();

    const trimmed = specName.trim();

    if (!trimmed) {
      setSpecError('Specialization name is required.');
      return;
    }

    if (trimmed.length < 2) {
      setSpecError('Specialization name must be at least 2 characters.');
      return;
    }

    const isDuplicate = specializations.some(
      (spec) =>
        spec.name.trim().toLowerCase() === trimmed.toLowerCase() &&
        (!editingSpec || spec.id !== editingSpec.id)
    );

    if (isDuplicate) {
      setSpecError('This specialization already exists in this department.');
      return;
    }

    const saved = editingSpec
      ? await props.onUpdateSpecialization(
          department.id,
          editingSpec.id,
          trimmed
        )
      : await props.onAddSpecialization(department.id, trimmed);

    if (saved) {
      setSpecName('');
      setEditingSpec(null);
      setSpecError('');
    }
  };

  const handleEditSpecClick = (spec) => {
    setEditingSpec(spec);
    setSpecName(spec.name);
    setSpecError('');
  };

  const handleCancelSpecEdit = () => {
    setEditingSpec(null);
    setSpecName('');
    setSpecError('');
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
                const count = getDoctorCount(spec.name);
                return (
                  <li key={spec.id} className='spec-item'>
                    <div className='spec-info'>
                      <span className='spec-name'>{spec.name}</span>
                      <span className='spec-count'>
                        {count} {count === 1 ? 'doctor' : 'doctors'}
                      </span>
                    </div>
                    <div className='action-buttons'>
                      <button
                        type='button'
                        className='btn-edit'
                        onClick={() => handleEditSpecClick(spec)}
                      >
                        Edit
                      </button>
                      <button
                        type='button'
                        className='btn-delete'
                        onClick={() => {
                          if (editingSpec && editingSpec.id === spec.id) {
                            handleCancelSpecEdit();
                          }
                          props.onRequestDeleteSpecialization(
                            department.id,
                            spec
                          );
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <form className='spec-form' onSubmit={handleSpecSubmit} noValidate>
            <FormInput
              label={
                editingSpec ? 'Edit Specialization' : 'Add Specialization'
              }
              name='specName'
              required={true}
              maxLength={60}
              placeholder='e.g. Pediatric Cardiology'
              value={specName}
              error={specError}
              onChange={(e) => {
                setSpecName(e.target.value);
                if (specError) {
                  setSpecError('');
                }
              }}
            />

            <div className='action-buttons'>
              <button type='submit' className='btn-primary'>
                {editingSpec ? 'Update Specialization' : '+ Add Specialization'}
              </button>
              {editingSpec && (
                <button
                  type='button'
                  className='btn-secondary'
                  onClick={handleCancelSpecEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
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
