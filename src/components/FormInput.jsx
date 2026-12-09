const FormInput = (props) => {
  return (
    <div className='form-group'>
      <label>
        {props.label}
        {props.required && <span>*</span>}
      </label>
      <input
        type={props.type || 'text'}
        name={props.name}
        value={props.value}
        onChange={props.onChange}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
        max={props.max}
        inputMode={props.inputMode}
        readOnly={props.readOnly}
        className={props.error ? 'input-error' : ''}
      />
      {props.error && <p className='field-error'>{props.error}</p>}
    </div>
  );
};

export default FormInput;
