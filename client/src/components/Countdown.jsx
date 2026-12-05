import { useEffect, useState } from 'react';

const untilMidnight = () => {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end - now) / 1000));
};

export default function Countdown() {
  const [s, setS] = useState(untilMidnight);
  useEffect(() => {
    const t = setInterval(() => setS(untilMidnight()), 1000);
    return () => clearInterval(t);
  }, []);
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0'));
  const labels = ['hrs', 'min', 'sec'];
  return (
    <div className="countdown" aria-label={`Ends in ${parts[0]} hours ${parts[1]} minutes`}>
      {parts.map((p, i) => (
        <div key={i} className="cd-box">
          <span key={p} className="cd-num">{p}</span>
          <small>{labels[i]}</small>
        </div>
      ))}
    </div>
  );
}
