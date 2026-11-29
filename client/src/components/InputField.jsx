// client/src/components/InputField.jsx
// A labelled input with an error message. Used by every form.

import './InputField.css';

function InputField({ label, id, error, hint, ...inputProps }) {
  const describedBy = error ? id + '-error' : hint ? id + '-hint' : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={error ? 'field__input field__input--error' : 'field__input'}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint && !error && (
        <small id={id + '-hint'} className="field__hint">
          {hint}
        </small>
      )}
      {error && (
        <small id={id + '-error'} className="field__error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

export default InputField;