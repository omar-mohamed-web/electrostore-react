import { useEffect } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icons.jsx";

export function Modal({ children, onClose, locked = false }) {
  useEffect(() => {
    document.body.classList.add("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, []);
  return (
    <div className="modal" onMouseDown={(e) => { if (e.target === e.currentTarget && !locked) onClose(); }}>
      <div className="modal-box">
        {!locked && <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>}
        {children}
      </div>
    </div>
  );
}

// One labelled input with its error message underneath.
export function Field({ label, name, error, textarea = false, hint, ...rest }) {
  const Tag = textarea ? "textarea" : "input";
  return (
    <div className="field">
      {label && <label htmlFor={name}>{label}</label>}
      <Tag id={name} name={name} className={error ? "invalid" : ""} {...rest} />
      {hint && <small className="hint">{hint}</small>}
      {error && <small className="error">{error}</small>}
    </div>
  );
}

export function PageHead({ sub, title, text, children }) {
  return (
    <div className="page-head">
      <div className="container">
        {sub && <p className="eyebrow">{sub}</p>}
        <h1>{title}</h1>
        {text && <p className="page-head-text">{text}</p>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, to, btn }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={34} /></div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {to && <Link to={to} className="btn btn-primary">{btn}</Link>}
    </div>
  );
}
