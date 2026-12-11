import { useState } from 'react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import FormTextarea from './FormTextarea';

const DepartmentForm = (props) => {
  const editing = props.editingDepartment;

  const [name, setName] = useState(editing ? editing.name : '');
  const [status, setStatus] = useState(editing ? editing.status : 'Active');
  const [description, setDescription] = useState(
    editing ? editing.description || '' : ''
  );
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
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      newErrors.name = 'Department name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Department name must be at least 2 characters.';
    } else if (
      (props.departments || []).some(
        (dept) =>
          dept.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
          (!editing || dept.id !== editing.id)
      )
    ) {
      newErrors.name = 'A department with this name already exists.';
    }

    if (!status) {
      newErrors.status = 'Status is required.';
    }

    if (trimmedDescription.length > 200) {
      newErrors.description = 'Description must be 200 characters or less.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    props.onSaveDepartment({
      name: trimmedName,
      status: status,
      description: trimmedDescription,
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
        <h3>{editing ? 'Edit Department' : 'Add New Department'}</h3>

        {props.saveError && (
          <p className='form-error' role='alert'>
            {props.saveError}
          </p>
        )}

        <div className='form-grid'>
          <FormInput
            label='Department Name'
            name='name'
            required={true}
            maxLength={60}
            placeholder='e.g. Cardiology'
            value={name}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
          />

          <FormSelect
            label='Status'
            name='status'
            required={true}
            options={['Active', 'Inactive']}
            value={status}
            error={errors.status}
            onChange={(e) => {
              setStatus(e.target.value);
              clearError('status');
            }}
          />
        </div>

        <FormTextarea
          label='Description'
          name='description'
          maxLength={200}
          rows={3}
          placeholder='Short summary of what this department treats...'
          value={description}
          error={errors.description}
          onChange={(e) => {
            setDescription(e.target.value);
            clearError('description');
          }}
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
                ? 'Update Department'
                : 'Save Department'}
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

export default DepartmentForm;
