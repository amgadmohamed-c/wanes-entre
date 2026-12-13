import React, { useEffect } from 'react';
import { useApp } from '../store';
import { TOUR_STEPS } from '../data';
import { Icon } from './art';
import { useEscape } from '../hooks';

export default function Tour() {
  const { user, tour, tourNext, tourPrev, tourClose, go } = useApp();
  const step = tour == null ? null : TOUR_STEPS[tour];

  useEscape(tour != null, tourClose);

  /* Move the portal to the page each step explains. */
  useEffect(() => {
    if (step) go(step.route);
  }, [step, go]);

  if (!step || user?.role !== 'patient') return null;

  const last = tour === TOUR_STEPS.length - 1;

  return (
    <aside className="tour" role="dialog" aria-label="Guided patient demo" aria-live="polite">
      <div className="tour-head">
        <span className="tour-kicker"><i /> Guided demo · {tour + 1} / {TOUR_STEPS.length}</span>
        <button type="button" className="tour-skip" onClick={tourClose}>Skip</button>
      </div>

      <div className="tour-title">
        <span className="tour-icon"><Icon name={step.icon} size={22} /></span>
        <h3 className="serif">{step.title}</h3>
      </div>
      <p>{step.text}</p>
      <ul>
        {step.points.map((point) => (
          <li key={point}><Icon name="check" size={14} /> {point}</li>
        ))}
      </ul>

      <div className="tour-foot">
        <div className="tour-dots" aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <i key={s.title} className={i === tour ? 'on' : i < tour ? 'd' : ''} />
          ))}
        </div>
        <div className="tour-actions">
          <button type="button" className="ob" onClick={tourPrev} disabled={tour === 0}>Back</button>
          <button type="button" className="btn b-vi" onClick={last ? tourClose : tourNext}>
            {last ? 'Finish' : 'Next'} <Icon name={last ? 'check' : 'arrow'} size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
