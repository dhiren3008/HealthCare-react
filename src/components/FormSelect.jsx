const FormSelect = (props) => {
  return (
    <div className='form-group'>
      <label>
        {props.label}
        {props.required && <span>*</span>}
      </label>
      <select
        name={props.name}
        value={props.value}
        onChange={props.onChange}
        className={props.error ? 'input-error' : ''}
      >
        <option value=''>{props.placeholder || 'Select...'}</option>
        {(props.options || []).map((option) => {
          return (
            <option key={option} value={option}>
              {option}
            </option>
          );
        })}
      </select>
      {props.error && <p className='field-error'>{props.error}</p>}
    </div>
  );
};

export default FormSelect;
