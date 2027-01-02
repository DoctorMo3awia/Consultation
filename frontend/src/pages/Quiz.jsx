import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CalendarCheck, Shield, ExternalLink } from 'lucide-react';
import {
  QUESTIONS,
  TOTAL_STEPS,
  LINKS,
  LEAD_VALUE_AED,
  clarityEvent,
  scoreAnswers,
  labelFor,
  captureAttribution,
  getAttribution,
  track,
  buildCalendlyUrl,
  deliverLead,
  COUNTRIES,
  normalizePhone,
  takePrefill,
} from '../lib/funnel';
import '../styles/funnel.css';

// One shape for every lead the sheet receives, finished or not.
function buildLead(answers, result, extra) {
  return {
    name: '',
    phone: '',
    answers,
    summary: Object.fromEntries(QUESTIONS.map((q) => [q.id, labelFor(q.id, answers[q.id])])),
    score: result.score,
    qualified: result.qualified,
    hot: result.hot,
    flags: result.flags,
    attribution: getAttribution(),
    page: window.location.href,
    submittedAt: new Date().toISOString(),
    ...extra,
  };
}

const Quiz = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(() => takePrefill());
  const [step, setStep] = useState(() => (Object.keys(answers).length > 0 ? 1 : 0));
  const [contact, setContact] = useState({ name: '', phone: '', country: '971' });
  const [errors, setErrors] = useState({});
  const [lead, setLead] = useState(null);
  // Set when an answer ends the quiz early (investment = no): not a fit, no booking.
  const [notFit, setNotFit] = useState(false);
  const firedSteps = useRef(new Set());

  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
    captureAttribution();
    track('quiz_view');
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, lead, notFit]);

  // Clarity: one event per quiz screen shown (step_1 ... step_10, the contact form is step_10).
  // When the first answer came from the landing page, step_1 was seen there.
  useEffect(() => {
    if (lead || notFit) return;
    if (step === 1 && Object.keys(answers).length > 0 && !firedSteps.current.has(1)) {
      firedSteps.current.add(1);
      clarityEvent('step_1');
    }
    const n = step + 1;
    if (!firedSteps.current.has(n)) {
      firedSteps.current.add(n);
      clarityEvent(`step_${n}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, lead, notFit]);

  const question = QUESTIONS[step];
  const isContactStep = step === QUESTIONS.length;
  const done = Boolean(lead) || notFit;
  const progress = Math.round(((done ? TOTAL_STEPS : step) / TOTAL_STEPS) * 100);

  const goNext = () => {
    track('quiz_step', { step: step + 1, question: question ? question.id : 'contact' });
    setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step === 0) navigate('/');
    else setStep((s) => s - 1);
  };

  const pickSingle = (value) => {
    setAnswers((a) => ({ ...a, [question.id]: value }));
    const option = question.options.find((o) => o.value === value);
    if (option && option.exit) {
      track('quiz_complete', { qualified: false, reason: option.flag || question.id });
      track('Lead', { content_name: 'not_qualified', value: 0, currency: 'AED' });
      // No name or phone yet, but the answers still go to the sheet so drop-off reasons are visible.
      const exitAnswers = { ...answers, [question.id]: value };
      deliverLead(buildLead(exitAnswers, scoreAnswers(exitAnswers), { stage: `exit:${option.flag || question.id}` }));
      window.setTimeout(() => setNotFit(true), 220);
      return;
    }
    // Let the selected state paint before advancing.
    window.setTimeout(goNext, 220);
  };

  const toggleMulti = (value) => {
    setAnswers((a) => {
      const current = Array.isArray(a[question.id]) ? a[question.id] : [];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...a, [question.id]: next };
    });
  };

  const phonePreview = useMemo(
    () => (contact.phone.trim() ? normalizePhone(contact.phone, contact.country) : {}),
    [contact.phone, contact.country]
  );

  const multiSelected = useMemo(() => {
    if (!question || !question.multiple) return [];
    return Array.isArray(answers[question.id]) ? answers[question.id] : [];
  }, [answers, question]);

  const submitContact = (e) => {
    e.preventDefault();
    const errs = {};
    if (contact.name.trim().length < 2) errs.name = 'اكتب اسمك';
    const phone = normalizePhone(contact.phone, contact.country);
    if (phone.error) errs.phone = phone.error;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const result = scoreAnswers(answers);
    const newLead = buildLead(answers, result, {
      stage: 'completed',
      name: contact.name.trim(),
      phone: phone.e164,
    });
    setLead(newLead);
    clarityEvent('form_submitted');
    track('quiz_complete', { qualified: result.qualified, score: result.score });
    track('Lead', { content_name: result.qualified ? 'qualified' : 'not_qualified', value: result.qualified ? LEAD_VALUE_AED : 0, currency: 'AED' });
    deliverLead(newLead);
  };

  const openCalendly = () => {
    track('Schedule', { qualified: true });
    window.open(buildCalendlyUrl(lead), '_blank', 'noopener');
  };

  return (
    <div className="funnel f-quiz" data-testid="quiz-page">
      <div className="f-quiz-top">
        <div className="f-brand">دكتور معاوية</div>
        {!done && (
          <button type="button" className="f-quiz-back" onClick={goBack} aria-label="رجوع">
            <ArrowRight size={18} aria-hidden="true" />
            رجوع
          </button>
        )}
      </div>
      <div className="f-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="f-progress-label">
        {done ? 'اكتمل التقييم' : `السؤال ${Math.min(step + 1, TOTAL_STEPS)} من ${TOTAL_STEPS}`}
      </p>

      <div className="f-quiz-body">
        {notFit ? (
          <NotFit onHome={() => navigate('/')} />
        ) : lead && !lead.qualified ? (
          <NotFit onHome={() => navigate('/')} />
        ) : lead ? (
          <Result lead={lead} onCalendly={openCalendly} />
        ) : isContactStep ? (
          <form onSubmit={submitContact} noValidate>
            <h2 className="f-quiz-q">آخر خطوة: وين نرسل لك النتيجة؟</h2>
            <p className="f-quiz-hint">بتشوف النتيجة فوراً، ولو البرنامج مناسب ليك بتحجز مكالمة تعريفية مع د. معاوية مباشرة.</p>
            <div className="f-field">
              <label htmlFor="lead-name">اسمك</label>
              <input
                id="lead-name"
                type="text"
                autoComplete="name"
                value={contact.name}
                onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                data-testid="lead-name"
              />
              {errors.name && <span className="err" role="alert">{errors.name}</span>}
            </div>
            <div className="f-field">
              <label htmlFor="lead-phone">رقم الواتساب</label>
              <div className="f-phone">
                <select
                  id="lead-country"
                  aria-label="الدولة"
                  value={contact.country}
                  onChange={(e) => { const v = e.target.value; setContact((c) => ({ ...c, country: v })); setErrors((er) => ({ ...er, phone: undefined })); }}
                  data-testid="lead-country"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code || 'other'} value={c.code}>{c.name}{c.code ? ` +${c.code}` : ''}</option>
                  ))}
                </select>
                <input
                  id="lead-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  dir="ltr"
                  placeholder={contact.country === '971' || contact.country === '966' ? '5X XXX XXXX' : 'رقم الجوال'}
                  value={contact.phone}
                  onChange={(e) => { const v = e.target.value; setContact((c) => ({ ...c, phone: v })); setErrors((er) => ({ ...er, phone: undefined })); }}
                  data-testid="lead-phone"
                />
              </div>
              {phonePreview.e164 && !errors.phone && <small className="ok">بنتواصل معك على: <span dir="ltr">{phonePreview.display}</span></small>}
              {!phonePreview.e164 && !errors.phone && <small>{(COUNTRIES.find((c) => c.code === contact.country) || {}).hint}</small>}
              {errors.phone && <span className="err" role="alert">{errors.phone}</span>}
            </div>
            <button type="submit" className="f-btn f-btn-primary f-btn-block f-quiz-next" data-testid="lead-submit">
              شوف نتيجتي
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <p className="f-consent">بإرسال بياناتك بتوافق إننا نتواصل معك بخصوص البرنامج. ما بنشارك بياناتك مع أي طرف تالت.</p>
          </form>
        ) : (
          <div key={question.id}>
            <h2 className="f-quiz-q">{question.title}</h2>
            {question.hint && <p className="f-quiz-hint">{question.hint}</p>}
            <div className="f-options" role={question.multiple ? 'group' : 'radiogroup'} aria-label={question.title}>
              {question.options.map((opt) => {
                const selected = question.multiple ? multiSelected.includes(opt.value) : answers[question.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role={question.multiple ? 'checkbox' : 'radio'}
                    aria-checked={selected}
                    className={`f-option ${selected ? 'selected' : ''}`}
                    onClick={() => (question.multiple ? toggleMulti(opt.value) : pickSingle(opt.value))}
                    data-testid={`option-${question.id}-${opt.value}`}
                  >
                    <span>{opt.label}</span>
                    <span className="box" aria-hidden="true">{selected && <Check size={16} />}</span>
                  </button>
                );
              })}
            </div>
            {question.multiple && (
              <button type="button" className="f-btn f-btn-primary f-quiz-next" onClick={goNext} disabled={multiSelected.length === 0} data-testid="quiz-next">
                التالي
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Result = ({ lead, onCalendly }) => {
  const firstName = lead.name.split(' ')[0];
  // 'loading' until Calendly's frame posts a message saying it has drawn the calendar,
  // 'failed' when nothing arrives in time (the frame is blocked): then only the button stays.
  const [calendlyState, setCalendlyState] = useState('loading');
  const calendlyRef = useRef(null);

  // Clarity: the booking step (calendar + booking button) is on screen.
  useEffect(() => { clarityEvent('booking_opened'); }, []);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
      if (e.data.event.indexOf('calendly.') !== 0) return;
      if (e.data.event === 'calendly.page_height' && parseInt((e.data.payload || {}).height, 10) < 200) return;
      setCalendlyState('ready');
      if (e.data.event === 'calendly.event_scheduled') {
        track('Schedule', { source: 'embed' });
        track('calendly_booked');
      }
    };
    window.addEventListener('message', onMessage);
    // Calendly draws only once its frame is on screen, so the give-up timer starts when it becomes visible.
    let giveUp = null;
    const el = calendlyRef.current;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && giveUp == null) {
        giveUp = window.setTimeout(() => setCalendlyState((st) => (st === 'ready' ? st : 'failed')), 15000);
        seen.disconnect();
      }
    }, { threshold: 0.2 });
    if (el) seen.observe(el);
    return () => {
      window.removeEventListener('message', onMessage);
      if (giveUp != null) window.clearTimeout(giveUp);
      seen.disconnect();
    };
  }, []);

  return (
      <div className="f-result" data-testid="result-qualified">
        <h2 className="f-quiz-q">{firstName}، البرنامج مناسب ليك</h2>
        <p className="f-lead">
          إجاباتك بتطابق الحالات اللي بشتغل عليها وبنحقق فيها أفضل النتائج. أغلب اللي زيك بيكون السبب خلل هرموني أيضي بيبان في التحاليل لمن نقراها صح. {lead.hot ? 'وبما إنك جاهز تبدأ خلال أسبوع، بنقدر نحجز ليك مكان في الدفعة الجاية.' : 'الخطوة الجاية بسيطة: احجز مكالمة تعريفية قصيرة مع د. معاوية.'}
        </p>
        <div className="f-price-card" data-testid="result-stack">
          <p className="f-price-kicker">برنامج لمدة 90 يوم بإشراف دكتور معاوية، كل خطوة فيه مبنية على الأدلة العلمية</p>
          <ul className="f-stack">
            {['تحليل وظيفي لتحاليلك بالمدى الوظيفي', 'خطة تغذية علاجية مخصصة', 'بروتوكول نمط حياة ونوم', 'بروتوكول مكملات', 'متابعة طبية كل أسبوعين لمدة 90 يوم', 'متابعة واتساب طول البرنامج'].map((item) => (
              <li key={item}><Check size={18} aria-hidden="true" /><span>{item}</span></li>
            ))}
          </ul>
          <p className="f-price-note">التفاصيل والتكلفة بنشرحها ليك في المكالمة · ضمان استرجاع 30 يوم · عدد محدود من الأماكن</p>
        </div>
        <ul className="f-result-steps">
          <li><Check size={20} aria-hidden="true" /><span>اختار وقت يناسبك من التقويم تحت واحجز مكالمتك التعريفية مع د. معاوية.</span></li>
          <li><Check size={20} aria-hidden="true" /><span>في المكالمة بنراجع معك إجاباتك، بنجاوب أسئلتك، وبنحدد ليك البداية.</span></li>
          <li><Check size={20} aria-hidden="true" /><span>لمن تقرر تبدأ، بتعمل تحاليلك في أقرب مختبر وبنبدأ التحليل والخطة.</span></li>
        </ul>
        <button type="button" className="f-btn f-btn-primary f-btn-block" onClick={onCalendly} data-testid="result-calendly-btn">
          <CalendarCheck size={20} aria-hidden="true" />
          احجز مكالمتك التعريفية
          <ExternalLink size={16} aria-hidden="true" />
        </button>
        {calendlyState !== 'failed' && <p className="f-or">أو اختار وقتك مباشرة من هنا</p>}
        <div className={`f-calendly ${calendlyState}`} data-testid="result-calendly" ref={calendlyRef}>
          <iframe
            title="حجز مكالمة تعريفية مع د. معاوية"
            src={buildCalendlyUrl(lead, true)}
            onLoad={() => track('calendly_view')}
          />
          {calendlyState === 'loading' && <p className="note">جاري تحميل التقويم...</p>}
        </div>
        <p className="f-trust"><Shield size={13} aria-hidden="true" /><span>مكالمة قصيرة مع د. معاوية · بدون بيع مباشر · لو البرنامج مش مناسب ليك بنقولها بوضوح</span></p>
      </div>
    );
};

// Shown when the lead is not a fit: investment = no ends the quiz here, and the
// other disqualifiers (student / low score) land here after the contact step.
// No booking calendar on this screen.
const NotFit = ({ onHome }) => {
  useEffect(() => { clarityEvent('not_fit_shown'); }, []);
  return (
  <div className="f-result" data-testid="result-not-qualified">
    <h2 className="f-quiz-q">شكراً على صراحتك</h2>
    <p className="f-lead">البرنامج حالياً ما مناسب ليك، لكن تقدر تبدأ بخطوة أبسط:</p>
    <a className="f-btn f-btn-primary f-btn-block" href={LINKS.guide} target="_blank" rel="noopener noreferrer" data-testid="notfit-guide" onClick={() => track('guide_click')}>
      دليل التغذية
    </a>
    <a className="f-btn f-btn-secondary f-btn-block" href={LINKS.instagram} target="_blank" rel="noopener noreferrer" data-testid="notfit-instagram">
      تابعني على إنستغرام
    </a>
    <button type="button" className="f-quiz-back" onClick={onHome}>العودة للصفحة الرئيسية</button>
  </div>
  );
};

export default Quiz;
