import React, {useEffect, useRef} from "react";

export default function Dialog({label, className, onClose, children}) {
  const ref = useRef(null);
  useEffect(()=>{
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  },[]);
  return <dialog ref={ref} aria-label={label} className={className} onCancel={onClose}
    onClick={e=>{
      if (e.target !== ref.current) return;
      const bounds = e.target.getBoundingClientRect();
      if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) onClose();
    }}>
    {children}
  </dialog>;
}
