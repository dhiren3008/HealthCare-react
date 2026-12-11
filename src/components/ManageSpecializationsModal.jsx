import { useState } from 'react';
import FormInput from './FormInput';
import SpecializationDoctors from './SpecializationDoctors';

const ManageSpecializationsModal = (props) => {
  const department = props.department;
  const [specName, setSpecName] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [assignDoctorBySpec, setAssignDoctorBySpec] = useState({});
  const [editingSpec, setEditingSpec] = useState(null);
  const [specError, setSpecError] = useState('');
  const [expandedSpecId, setExpandedSpecId] = useState(null);

  if (!department) {
    return null;
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !props.isSaving) {
      props.onClose();
    }
  };

  const isActive = department.status === 'Active';
  const specializations = department.specializations || [];
  const doctors = props.doctors || [];

  const handleToggleDoctors = (specId) => {
    setExpandedSpecId((prev) => (prev === specId ? null : specId));
  };

  const handleSpecSubmit = async (e) => {
    e.preventDefault();

    if (props.isSaving || !isActive) {
      return;
    }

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
      : await props.onAddSpecialization(
          department.id,
          trimmed,
          selectedDoctorId
        );

    if (saved) {
      setSpecName('');
      setSelectedDoctorId('');
      setEditingSpec(null);
      setSpecError('');
    }
  };

  const handleEditSpecClick = (spec) => {
    if (!isActive) {
      return;
    }
    setEditingSpec(spec);
    setSpecName(spec.name);
    setSelectedDoctorId('');
    setSpecError('');
  };

  const handleCancelSpecEdit = () => {
    setEditingSpec(null);
    setSpecName('');
    setSelectedDoctorId('');
    setSpecError('');
  };

  const handleAssignFromRow = async (spec) => {
    const doctorId = assignDoctorBySpec[spec.id] || '';
    if (!doctorId || !isActive || props.isSaving) {
      return;
    }

    const saved = await props.onAssignDoctor(doctorId, spec.name);
    if (saved) {
      setAssignDoctorBySpec((prev) => ({ ...prev, [spec.id]: '' }));
    }
  };

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div
        className='doctor-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='manage-specs-modal-title'
      >
        <div className='doctor-modal-header'>
          <div>
            <span className='doctor-id-tag'>{department.id}</span>
            <h3 id='manage-specs-modal-title'>
              Manage Specializations &mdash; {department.name}
            </h3>
          </div>
          <span
            className={`availability-badge ${
              isActive ? 'badge-available' : 'badge-leave'
            }`}
          >
            {department.status}
          </span>
        </div>

        <div className='submitted-section'>
          <h4>Specializations ({specializations.length})</h4>

          {!isActive && (
            <p className='inactive-notice' role='status'>
              This department is Inactive. Set it to Active before adding,
              editing, or assigning specializations.
            </p>
          )}

          {props.saveError && (
            <p className='form-error' role='alert'>
              {props.saveError}
            </p>
          )}

          {specializations.length === 0 ? (
            <p className='meta-value'>No specializations added yet.</p>
          ) : (
            <ul className='spec-list'>
              {specializations.map((spec) => {
                const matchingDoctors = props.getMatchingDoctors(spec.name);
                const count = matchingDoctors.length;
                const isExpanded = expandedSpecId === spec.id;
                const availableDoctors = doctors.filter(
                  (doc) =>
                    (doc.specialization || '').trim().toLowerCase() !==
                    spec.name.trim().toLowerCase()
                );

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
                      <div className='action-buttons'>
                        <button
                          type='button'
                          className='btn-edit'
                          disabled={!isActive || props.isSaving}
                          onClick={() => handleEditSpecClick(spec)}
                        >
                          Edit
                        </button>
                        <button
                          type='button'
                          className='btn-delete'
                          disabled={props.isSaving}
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
                    </div>

                    {isExpanded && (
                      <div className='spec-doctors'>
                        <SpecializationDoctors doctors={matchingDoctors} />

                        {isActive && (
                          <div className='assign-doctor-row'>
                            <select
                              className='filter-select assign-doctor-select'
                              aria-label={`Assign doctor to ${spec.name}`}
                              value={assignDoctorBySpec[spec.id] || ''}
                              disabled={props.isSaving}
                              onChange={(e) =>
                                setAssignDoctorBySpec((prev) => ({
                                  ...prev,
                                  [spec.id]: e.target.value,
                                }))
                              }
                            >
                              <option value=''>Assign a doctor...</option>
                              {availableDoctors.map((doc) => (
                                <option key={doc.id} value={doc.id}>
                                  {doc.name} ({doc.specialization})
                                </option>
                              ))}
                            </select>
                            <button
                              type='button'
                              className='btn-view'
                              disabled={
                                !assignDoctorBySpec[spec.id] || props.isSaving
                              }
                              onClick={() => handleAssignFromRow(spec)}
                            >
                              Assign
                            </button>
                          </div>
                        )}
                      </div>
                    )}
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
              placeholder='Enter specialization name...'
              value={specName}
              error={specError}
              disabled={!isActive || props.isSaving}
              onChange={(e) => {
                setSpecName(e.target.value);
                if (specError) {
                  setSpecError('');
                }
              }}
            />

            {!editingSpec && (
              <div className='form-group assign-doctor-field'>
                <label htmlFor='new-spec-doctor'>
                  Assign Doctor (Optional)
                </label>
                <select
                  id='new-spec-doctor'
                  value={selectedDoctorId}
                  disabled={!isActive || props.isSaving}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                >
                  <option value=''>No doctor assigned now</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.specialization})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className='action-buttons'>
              <button
                type='submit'
                className='btn-primary'
                disabled={!isActive || props.isSaving}
              >
                {props.isSaving
                  ? 'Saving...'
                  : editingSpec
                    ? 'Update Specialization'
                    : '+ Add Specialization'}
              </button>
              {editingSpec && (
                <button
                  type='button'
                  className='btn-secondary'
                  disabled={props.isSaving}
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
            disabled={props.isSaving}
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageSpecializationsModal;
