import React, { useEffect } from 'react';
import { useApp } from '../store';
import { TOUR_STEPS } from '../data';
import { Icon } from './art';
import { useEscape } from '../hooks';

/* Guided patient demo, written as a note stuck to the fridge door.
   Same steps and controls as before; restyled to the WANES fridge world
   (no step counter or progress dots: the taste rules ban indicators). */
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
    <aside className="tour-note" role="dialog" aria-label="Guided patient demo" aria-live="polite">
      <span className="fr-magnet" aria-hidden="true" />
      <div className="tour-head">
        <span className="tour-icon"><Icon name={step.icon} size={20} /></span>
        <h3 className="tour-title">{step.title}</h3>
        <button type="button" className="tour-skip" onClick={tourClose}>Skip</button>
      </div>
      <p className="tour-text">{step.text}</p>
      <ul className="tour-points">
        {step.points.map((point) => (
          <li key={point}><Icon name="check" size={14} /> {point}</li>
        ))}
      </ul>
      <div className="tour-foot">
        <button type="button" className="wl-plain" onClick={tourPrev} disabled={tour === 0}>Back</button>
        <button type="button" className="wl-btn is-small" onClick={last ? tourClose : tourNext}>
          {last ? 'Finish' : 'Next'} <Icon name={last ? 'check' : 'arrow'} size={15} />
        </button>
      </div>
    </aside>
  );
}
