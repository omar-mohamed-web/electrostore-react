import { useState } from "react";

// Keeps a form's values and its per-field error keys. Editing a field clears its error.
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: "" } : e));
  };
  const bind = (name) => ({ name, value: values[name], onChange: (e) => set(name, e.target.value) });
  return { values, errors, setErrors, set, bind, reset: () => { setValues(initial); setErrors({}); } };
}
