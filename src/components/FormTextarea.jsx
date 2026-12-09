const FormTextarea = (props) => {
  return (
    <div className='form-group'>
      <label>
        {props.label}
        {props.required && <span>*</span>}
      </label>
      <textarea
        name={props.name}
        value={props.value}
        onChange={props.onChange}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
        rows={props.rows || 3}
        className={props.error ? 'input-error' : ''}
      />
      {props.error && <p className='field-error'>{props.error}</p>}
    </div>
  );
};

export default FormTextarea;
