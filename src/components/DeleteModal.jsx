const DeleteModal = (props) => {
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !props.isDeleting) {
      props.onCancel();
    }
  };

  const title = props.title || 'Delete Patient';

  return (
    <div className='modal-overlay' onClick={handleOverlayClick}>
      <div className='delete-modal' role='dialog' aria-modal='true'>
        <h3>{title}</h3>

        {props.message ? (
          <p>{props.message}</p>
        ) : (
          props.patient && (
            <p>
              Are you sure you want to delete{' '}
              <strong>{props.patient.name}</strong> (ID: {props.patient.id})?
            </p>
          )
        )}

        {props.warning && <p className='delete-warning'>{props.warning}</p>}

        {props.error && (
          <p className='form-error' role='alert'>
            {props.error}
          </p>
        )}

        <div className='form-actions'>
          <button
            type='button'
            className='btn-danger'
            disabled={props.isDeleting}
            onClick={props.onConfirm}
          >
            {props.isDeleting ? 'Deleting...' : 'Delete'}
          </button>
          <button
            type='button'
            className='btn-secondary'
            disabled={props.isDeleting}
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
