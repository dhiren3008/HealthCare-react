const DeleteModal = (props) => {
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      props.onCancel();
    }
  };

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div className='delete-modal'>
        <h3>Delete Patient</h3>
        <p>
          Are you sure you want to delete <strong>{props.patient.name}</strong>{' '}
          (ID: {props.patient.id})?
        </p>
        <div className='form-actions'>
          <button
            type='button'
            className='btn-danger'
            onClick={props.onConfirm}
          >
            Delete
          </button>
          <button
            type='button'
            className='btn-secondary'
            onClick={props.onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
