import { useEffect, useState } from 'react';
import { onToast } from '../context/CartContext.jsx';

export default function Toast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    let t;
    onToast((m) => {
      setMsg(m);
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2400);
    });
    return () => clearTimeout(t);
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}
