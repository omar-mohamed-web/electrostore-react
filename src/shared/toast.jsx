import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [state, setState] = useState({ text: "", error: false, show: false });
  const timer = useRef();
  const toast = useCallback((text, error = false) => {
    setState({ text, error, show: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState((s) => ({ ...s, show: false })), 2800);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={"es-toast" + (state.error ? " error" : "") + (state.show ? " show" : "")} role="status" aria-live="polite">
        {state.text}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
