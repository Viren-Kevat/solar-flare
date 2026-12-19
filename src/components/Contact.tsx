import { FormEvent, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SectionTag, Btn, Sunburst } from './ui';
import { haptic } from '../hooks/haptic';

type Status = 'idle' | 'sending' | 'sent';

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [type, setType] = useState('Home');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact__horizon',
        { xPercent: -50, yPercent: 30, scale: 0.85 },
        { xPercent: -50, yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: true } },
      );
      gsap.fromTo(
        '.contact__title .sw__i',
        { yPercent: 115 },
        { yPercent: 0, stagger: 0.07, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 85%' } },
      );
      gsap.fromTo(
        '.contact__form',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.contact__form', start: 'top 85%' } },
      );
      gsap.to('.contact__burst', { rotate: 360, duration: 90, repeat: -1, ease: 'none' });
    }, root);
    return () => ctx.revert();
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setStatus('sending');
    // Demo only: no backend. Simulate a request.
    window.setTimeout(() => setStatus('sent'), 1200);
  };

  return (
    <section id="contact" className="contact" ref={root}>
      <div className="contact__sky" aria-hidden="true">
        <div className="contact__horizon">
          <Sunburst className="contact__burst" rays={48} />
          <span className="contact__sun" />
          <span className="contact__arc" />
        </div>
      </div>

      <div className="container contact__grid">
        <div className="contact__copy">
          <SectionTag index="08" light>
            Get started
          </SectionTag>
          <h2 className="contact__title display display--light">
            <span className="sw">
              <span className="sw__i">Let&apos;s put</span>
            </span>{' '}
            <span className="sw">
              <span className="sw__i">your roof</span>
            </span>{' '}
            <span className="sw">
              <span className="sw__i text-sun">to work.</span>
            </span>
          </h2>
          <p>
            Book a free site survey. An engineer will call within 24 hours to schedule a visit, then share a design, a fixed
            quote and your exact subsidy amount.
          </p>
          <ul className="contact__direct">
            <li>
              <span>Call</span>
              <a href="tel:+919999999999">+91 99999 99999</a>
            </li>
            <li>
              <span>Email</span>
              <a href="mailto:Lumaanova@gmail.com">Lumaanova@gmail.com</a>
            </li>
            <li>
              <span>Visit</span>
              <p>Ahmedabad, Gujarat, India</p>
            </li>
          </ul>
        </div>

        <form className={`contact__form ${status === 'sent' ? 'is-sent' : ''}`} onSubmit={submit} noValidate>
          {status === 'sent' ? (
            <div className="contact__success" role="status">
              <svg viewBox="0 0 52 52" className="contact__check" aria-hidden="true">
                <circle cx="26" cy="26" r="24" />
                <path d="M15 27l7 7 15-16" />
              </svg>
              <h3>You&apos;re on the list.</h3>
              <p>Our solar engineer will reach out within 24 hours. Meanwhile, keep an eye on the sky.</p>
              <Btn label="Send another request" variant="ghost" onClick={() => setStatus('idle')} />
            </div>
          ) : (
            <>
              <div className="chips" role="radiogroup" aria-label="Property type">
                {['Home', 'Business', 'Industry', 'Solar park'].map((t) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={type === t}
                    key={t}
                    className={`chip ${type === t ? 'is-active' : ''}`}
                    onClick={() => {
                      haptic();
                      setType(t);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="field">
                <input id="f-name" name="name" required placeholder=" " autoComplete="name" />
                <label htmlFor="f-name">Full name</label>
              </div>
              <div className="field-row">
                <div className="field">
                  <input id="f-phone" name="phone" type="tel" required pattern="[0-9+\s-]{10,}" placeholder=" " autoComplete="tel" />
                  <label htmlFor="f-phone">Phone</label>
                </div>
                <div className="field">
                  <input id="f-city" name="city" required placeholder=" " autoComplete="address-level2" />
                  <label htmlFor="f-city">City</label>
                </div>
              </div>
              <div className="field">
                <input id="f-bill" name="bill" type="number" min={0} placeholder=" " inputMode="numeric" />
                <label htmlFor="f-bill">Monthly bill (₹), optional</label>
              </div>
              <Btn
                type="submit"
                label={status === 'sending' ? 'Sending…' : 'Book my free survey'}
                block
                loading={status === 'sending'}
                disabled={status === 'sending'}
                className="contact__submit"
              />
              <p className="contact__fine">No spam. No obligation. Your details stay with Luma Nova.</p>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
