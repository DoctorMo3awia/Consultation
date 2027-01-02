import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import { CheckCircle2, XCircle, Star, Shield, Lock, FileText, TrendingUp, Clock, MessageSquare, Utensils, Moon, Pill, Stethoscope, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { captureAttribution, track } from '../lib/funnel';
import '../styles/funnel.css';

const DOCTOR_IMG = `${process.env.PUBLIC_URL}/doctor.jpg`;

// Each symptom is paired with the mechanism behind it and what the program does about it.
const symptoms = [
  { pain: 'تعاني من ضعف التركيز والطاقة رغم النوم الكافي', fix: 'غالباً يكون السبب في الهرمونات أو الحديد أو مقاومة الإنسولين، وهي أمور قد تظهر "طبيعية" في التحاليل العادية. نقرؤها بالمدى الوظيفي لنصل إلى السبب.' },
  { pain: 'زيادة الوزن والدهون الحشوية رغم محاولات التمرين', fix: 'الدهون الحشوية ليست مشكلة شكل فقط، بل هي طريق إلى الكبد الدهني ومقاومة الإنسولين. نعالج السبب الأيضي لا الأعراض.' },
  { pain: 'نوم متقطع أو غير مريح يؤثر على أدائك اليومي', fix: 'النوم هو المصنع الذي يصنع هرموناتك. نضبط ساعتك البيولوجية ونمط يومك بما يناسب عملك.' },
  { pain: 'تشعر بالتوتر المستمر وتقلبات المزاج تؤثر على قراراتك', fix: 'ارتفاع الكورتيزول وقلة النوم يؤثران في التستوستيرون والمزاج والقرارات. نضع بروتوكول نمط حياة مبنياً على الأدلة ونتابع أثره.' },
  { pain: 'قلق حول صحتك ولا تعرف أي فحوصات مهمة أو كيف تحسنها', fix: 'نحدد لك التحاليل اللازمة بدقة، لا السكر الصائم والكوليسترول فقط، ونقرؤها بالمدى الوظيفي والتقليدي معاً.' },
  { pain: 'تريد خطة صحية بسيطة تعمل رغم ضغوط طبيعة عملك', fix: 'الخطة مبنية على يومك: اجتماعات وسفر ومطاعم ومجالس. لا حرمان، بل تنظيم ذكي للأكل.' },
];

const steps = [
  { icon: FileText, when: 'الأسبوع الأول', title: 'تحاليلك', text: 'نحدد التحاليل المناسبة، وتجريها في أي مختبر قريب منك.' },
  { icon: TrendingUp, when: 'بعد التحاليل', title: 'التحليل الوظيفي والخطة', text: 'أقرأ تحاليلك بالمدى الوظيفي، ونحدد السبب الجذري، ثم أبني خطتك.' },
  { icon: Clock, when: 'طوال 90 يوماً', title: 'المتابعة الطبية', text: 'متابعة كل أسبوعين، وتواصل عبر واتساب بينها لأي سؤال.' },
];

const deliverables = [
  { icon: FileText, title: 'تحليل وظيفي لتحاليلك', text: 'قراءة تحاليلك بالمدى الوظيفي إلى جانب المدى التقليدي، لاكتشاف الخلل قبل أن يصبح مرضاً.' },
  { icon: Utensils, title: 'خطة تغذية علاجية مخصصة', text: 'أكل يناسب عملك وسفرك ومطاعمك، مبني على تحاليلك لا على قالب جاهز.' },
  { icon: Moon, title: 'بروتوكول نمط حياة ونوم', text: 'نوم، كافيين، حركة، وإدارة التوتر بما يناسب يومك الفعلي.' },
  { icon: Pill, title: 'بروتوكول مكملات', text: 'فقط ما تحتاجه بحسب تحاليلك، وبالجرعة الصحيحة.' },
  { icon: Stethoscope, title: 'متابعة طبية كل أسبوعين', text: 'نراجع التقدم ونعدّل الخطة حسب استجابة جسمك طوال 90 يوماً.' },
  { icon: MessageSquare, title: 'متابعة عبر واتساب طوال البرنامج', text: 'أجيب عن أي سؤال أو عقبة بين المتابعات.' },
];

const testimonials = [
  { name: 'عبدالرحمن', place: 'الإمارات', text: 'الحمد الله أنا وصلت لأفضل مستوى لياقة وصحة من ايام المدرسة بفضل اللّٰه ثم مختبر العقل الي كان مو بس نظام غذائي وتمرين بس, غير أسلوب حياتي كامل للأفضل الحمدالله مشكورين يادكتور ومستمرين ان شاءالله', result: 'النتيجة: أفضل مستوى لياقة في حياته خلال 8 أسابيع' },
  { name: 'ماجد', place: 'الإمارات', text: 'بخصوص فحوصات الدم والضغط الحمدلله صارت طبيعية والكلسترول حتى نزل اكثر من ما الدكاترة توقعوا وصارت الفحوصات كلها ممتازة و استغنيت عن فكرة اني ابدا باي حبوب ضغط وكلسترول شكرا لك يادكتور', result: 'النتيجة: الضغط والكلسترول رجعوا للمعدل الطبيعي في التحاليل' },
  { name: 'عمر', place: 'السعودية', text: 'شكرا يادكتور معاوية يااخي، بكرة ان شاء الله اخر يوم تنشيف. الفضل ليك ياكوتش اجتهدت معانا ووصلنا للشكل الخرافي دا. اكتر شي تعلمته انه مهما كانت ظروفك صعبة بتقدر تحقق اهدافك تعلمت منك الكثير يادكتورماقصرت', result: 'النتيجة: تغير شكل الجسم بالكامل رغم جدول العمل الضاغط' },
  { name: 'هيثم', place: 'الإمارات', text: 'كنت أجرب أشياء كثيرة بدون خطة واضحة. اللي فرق معي في برنامجك إنه ما كان مجرد جدول تدريب أو نظام غذائي. كان فيه فهم لهدفي، وتنظيم لحياتي، وتعديل مستمر حسب تقدمي.' },
  { name: 'راشد', place: 'الإمارات', text: 'اليوم كملت سنة كاملة مع الدكتور معاوية، والنتيجة ما كانت بس في الجسم، الي الناس ما يتكلمون عنه هو الصلابة الذهنية والنفسية بعد. تفصيل على كيفك، متابعة من القلب، والعقل السليم في الجسم السليم.', result: 'النتيجة: تغيير جذري في الجسم والعقلية خلال سنة كاملة' },
];

const doctorFacts = [
  { big: 'باطنية', small: 'طبيب باطنية مقيم يمارس الطب الوظيفي' },
  { big: '1:1', small: 'الطبيب نفسه يتابعك، لا فريق' },
  { big: '90 يوماً', small: 'متابعة كل أسبوعين، لا جلسة واحدة' },
  { big: 'أونلاين', small: 'من أي مكان في الإمارات والخليج' },
];

const fitYes = [
  'رجل بين 28 و 48 سنة في الإمارات أو الخليج',
  'لديك عمل أو مسؤوليات ضاغطة ولا وقت لديك للتجارب',
  'جربت الحميات أو النادي أو المدربين ولم تستمر النتيجة',
  'مستعد للالتزام 90 يوماً بخطة واضحة وتعديل مستمر',
];
const fitNo = [
  'تبحث عن حبة سحرية أو نتيجة بلا التزام',
  'لديك حالة طبية طارئة تحتاج إلى علاج مباشر',
  'لست مستعداً لاستثمار الوقت والمال في صحتك الآن',
];

const faqs = [
  { q: 'هل أحتاج تحاليل مخبرية؟', a: 'نعم. البرنامج كله مبني على تحاليلك. نحدد لك القائمة المناسبة لحالتك وتجريها في أي مختبر قريب منك، وإن كانت لديك تحاليل حديثة نبدأ منها.' },
  { q: 'تحاليلي "طبيعية"، فلماذا أحتاج البرنامج؟', a: '"طبيعي" في المختبر يعني أنك لست مريضاً الآن، لا أنك في أفضل حال. المدى الوظيفي أضيق، ويكشف الخلل قبل أن يصبح مرضاً. وهذه حالة أراها كثيراً: تحاليل "طبيعية" وشخص متعب.' },
  { q: 'هل هذا تشخيص طبي؟', a: 'هذه خدمة تعليم صحي وتوجيه وتفسير للتحاليل، وليست بديلاً عن التشخيص أو العلاج الطبي المباشر. لا نطلب من أحد إيقاف أو تقليل علاج موصوف له. إذا كان لديك أعراض خطيرة (ألم صدر، ضيق تنفس شديد، إغماء)، يجب عليك مراجعة طبيب فوراً.' },
  { q: 'كم تكلفة البرنامج وكيف يتم الدفع؟', a: 'نوضح التكلفة في المكالمة بعد أن نفهم حالتك ونتأكد أن البرنامج مناسب لك. ويشمل البرنامج ضمان استرداد لمدة 30 يوماً.' },
  { q: 'ما هو ضمان استرداد الأموال؟', a: 'ضمان استرداد لمدة 30 يوماً. إذا التزمت بالبرنامج ولم تشعر بفائدة خلال أول 30 يوماً، نعيد لك المبلغ.' },
];

// The guarantee gets its own block above the questions.
const GUARANTEE_Q = 'ما هو ضمان استرداد الأموال؟';
const guarantee = faqs.find((f) => f.q === GUARANTEE_Q);
const callFaq = { q: 'كيف تتم المكالمة المجانية؟', a: 'مدتها عشرون دقيقة، نتعرف فيها على وضعك ونوجهك إلى الخطة الأنسب لك.' };
const faqList = [...faqs.filter((f) => f.q !== GUARANTEE_Q), callFaq];

const CTA_LABEL = 'احجز مكالمتك الآن';
const CTA_SUB = 'قدّم طلبك للبرنامج بملء النموذج، واحجز مكالمة تأهيلية مجانية مع د. معاوية';

const Landing = () => {
  const navigate = useNavigate();
  const [stickyVisible, setStickyVisible] = useState(false);
  const [review, setReview] = useState(0);
  const touchX = useRef(null);
  const nextReview = () => setReview((i) => (i + 1) % testimonials.length);
  const prevReview = () => setReview((i) => (i - 1 + testimonials.length) % testimonials.length);
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    // RTL: swiping right brings the next review, swiping left goes back
    if (dx > 0) nextReview(); else prevReview();
  };
  const heroRef = useRef(null);

  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
    document.documentElement.classList.add('js');
    captureAttribution();
    track('ViewContent', { content_name: 'landing' });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll('.f-reveal');
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            reveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    targets.forEach((el) => reveal.observe(el));
    const fallback = window.setTimeout(() => targets.forEach((el) => el.classList.add('in')), 2500);

    const hero = heroRef.current;
    const sticky = new IntersectionObserver(([entry]) => setStickyVisible(!entry.isIntersecting), { threshold: 0 });
    if (hero) sticky.observe(hero);

    return () => {
      window.clearTimeout(fallback);
      reveal.disconnect();
      sticky.disconnect();
    };
  }, []);

  const startQuiz = (source) => {
    track('quiz_start', { source });
    navigate('/start');
  };

  const cta = (source, { sub = true } = {}) => (
    <div className="f-cta">
      <button type="button" className="f-btn f-btn-primary" onClick={() => startQuiz(source)} data-testid={`cta-${source}`}>
        {CTA_LABEL}
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
      {sub && <p className="f-cta-sub">{CTA_SUB}</p>}
    </div>
  );

  const trustLine = (
    <p className="f-trust">
      <Lock size={13} aria-hidden="true" />
      <span>سري تماماً · بدون التزام</span>
    </p>
  );

  const sectionHead = (title, sub) => (
    <div className="f-section-head">
      <div className="f-divider" />
      <h2 className="heading-1">{title}</h2>
      {sub && <p className="body-large">{sub}</p>}
    </div>
  );

  return (
    <div className="funnel" data-testid="landing-page">
      <header className="header-nav">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>دكتور معاوية</div>
        </div>
      </header>

      <main>
        <section className="hero-section" ref={heroRef} data-testid="hero-section">
          <div className="f-hero">
            <figure className="f-hero-photo">
              <img src={DOCTOR_IMG} alt="دكتور معاوية، طبيب باطنية مقيم" width="900" height="900" fetchpriority="high" decoding="async" data-testid="doctor-image" />
              <figcaption><strong>د. محمد معاوية</strong><span>طبيب باطنية مقيم · طب وظيفي</span></figcaption>
            </figure>
            <div className="f-hero-text">
            <h1 className="heading-hero f-hero-title">
              استعد طاقتك وصفاء ذهنك وشكل جسمك خلال 90 يوماً بخطة طبية مدروسة
            </h1>

            <div className="f-hero-cta">
              {cta('hero')}
              {trustLine}
            </div>

            <p className="body-large f-hero-lede">
              برنامج طبي فردي لمدة 90 يوماً مع د. معاوية، مبني على تحاليلك.
            </p>

            <div className="f-rating" aria-label="تقييم 4.9 من 5">
              <span className="stars" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} fill="currentColor" />)}</span>
              <span>معدل رضا 4.9/5 من عشرات العملاء</span>
            </div>
            </div>
          </div>
        </section>

        <section className="f-section lighter f-reveal" data-testid="target-audience-section">
          <div className="f-wrap">
            {sectionHead('البرنامج ليس للجميع', 'أقبل عدداً محدوداً كل شهر لأتابع كل مشترك بنفسي.')}
            <div className="f-grid-2">
              <div className="f-card top f-fit-col yes">
                <h3>البرنامج مناسب لك إذا كنت</h3>
                <ul>{fitYes.map((i) => <li key={i}><CheckCircle2 size={20} aria-hidden="true" /><span>{i}</span></li>)}</ul>
              </div>
              <div className="f-card f-fit-col no">
                <h3>غير مناسب لك إذا كنت</h3>
                <ul>{fitNo.map((i) => <li key={i}><XCircle size={20} aria-hidden="true" /><span>{i}</span></li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section className="f-section deeper f-reveal" data-testid="pain-points-section">
          <div className="f-wrap">
            {sectionHead('تحاليلك «طبيعية»، وما زلت متعباً', 'مشكلتك ليست في الالتزام، بل في غياب تشخيص صحيح وخطة مبنية لك.')}
            <ul className="f-rules">
              {symptoms.map((s) => (
                <li key={s.pain} className="f-pair">
                  <p className="pain"><CheckCircle2 size={22} aria-hidden="true" /><span>{s.pain}</span></p>
                </li>
              ))}
            </ul>
            <div className="f-center" style={{ marginTop: '3rem' }}>
              {cta('pain')}
            </div>
          </div>
        </section>

        <section className="f-section lighter f-reveal" data-testid="program-details-section">
          <div className="f-wrap">
            {sectionHead('كيف يعمل البرنامج', null)}
            <ol className="f-timeline">
              {steps.map((s) => (
                <li key={s.title}>
                  <span className="dot" aria-hidden="true"><s.icon size={20} /></span>
                  <p className="when">{s.when}</p>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="body-large f-center" style={{ color: 'rgba(255,255,255,0.75)', marginTop: '2.5rem' }}>
              لأغلب مشاكلك أسباب يمكن فهمها والعمل عليها.
            </p>
          </div>
        </section>

        <section className="f-section deeper f-reveal" data-testid="deliverables-section">
          <div className="f-wrap">
            {sectionHead('برنامج صحة صمم خصيصاً لك', null)}
            <ul className="f-checks">
              {deliverables.map((d) => (
                <li key={d.title}>
                  <d.icon size={22} aria-hidden="true" />
                  <span>{d.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="f-section lighter f-reveal" data-testid="doctor-section">
          <div className="f-wrap f-doctor">
            <div>
              <h2 className="heading-1">تعرّف على طبيبك</h2>
              <p className="body-large">
                أنا د. محمد معاوية، طبيب باطنية مقيم أمارس الطب الوظيفي عن بُعد.
              </p>
              <p className="body-large" style={{ marginTop: '1rem' }}>
                وصل وزني إلى 105 كيلو تحت ضغط المناوبات، فطبّقت العلم على نفسي، وعملت طبيباً لفريق Alpha Athlete. وفي المستشفى أرى كل أسبوع رجالاً ناجحين خسروا صحتهم وهم يبنون أعمالهم، ولهذا بنيت هذا البرنامج.
              </p>
              <ul className="f-facts">
                {doctorFacts.map((f) => <li key={f.small}><strong>{f.big}</strong><span>{f.small}</span></li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="f-section deeper f-reveal" data-testid="testimonials-section">
          <div className="f-wrap">
            {sectionHead('آراء العملاء', null)}
            <div className="f-review" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onKeyDown={(e) => { if (e.key === 'ArrowLeft') nextReview(); if (e.key === 'ArrowRight') prevReview(); }} aria-roledescription="carousel" aria-label="آراء العملاء">
              {(() => {
                const t = testimonials[review];
                return (
                  <article key={t.name} className="f-card top f-quote" aria-live="polite">
                    <span className="stars" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} fill="currentColor" />)}</span>
                    <blockquote>"{t.text}"</blockquote>
                    <footer><strong>{t.name}</strong><span>{t.place}</span></footer>
                  </article>
                );
              })()}
              <div className="f-review-nav">
                <button type="button" className="f-review-btn" onClick={prevReview} aria-label="الرأي السابق"><ChevronRight size={22} /></button>
                <span className="f-review-dots" aria-hidden="true">
                  {testimonials.map((t, i) => <span key={t.name} className={i === review ? 'on' : ''} />)}
                </span>
                <span className="sr-only">{review + 1} من {testimonials.length}</span>
                <button type="button" className="f-review-btn" onClick={nextReview} aria-label="الرأي التالي"><ChevronLeft size={22} /></button>
              </div>
            </div>
            <div className="f-center" style={{ marginTop: '3rem' }}>
              {cta('testimonials')}
            </div>
          </div>
        </section>

        <section className="f-section lighter f-reveal" data-testid="faq-section">
          <div className="f-wrap">
            {guarantee && (
              <div className="f-card top f-guarantee-card">
                <div className="f-icon"><Shield size={26} /></div>
                <h2 className="heading-1">ضمان استرداد لمدة 30 يوماً</h2>
                <p className="body-large">{guarantee.a.replace('ضمان استرداد لمدة 30 يوماً. ', '')}</p>
              </div>
            )}
            {sectionHead('الأسئلة الشائعة')}
            <div className="f-faq">
              <Accordion type="single" collapsible className="w-full">
                {faqList.map((f, idx) => (
                  <AccordionItem key={f.q} value={`item-${idx}`} style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                    <AccordionTrigger className="trigger">{f.q}</AccordionTrigger>
                    <AccordionContent className="content">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        <section className="hero-section f-reveal" style={{ minHeight: '60vh' }} data-testid="final-cta-section">
          <div className="hero-content">
            <h2 className="heading-hero" style={{ color: 'white', marginBottom: '1rem' }}>جاهز للخطوة التالية؟</h2>
            <p className="body-large f-call-note">مدة المكالمة عشرون دقيقة، نتعرف فيها على وضعك ونوجهك إلى الخطة الأنسب لك.</p>
            {cta('final')}
            <div>{trustLine}</div>
            <p className="f-guarantee">
              <Shield size={16} aria-hidden="true" />
              <span>ضمان استرداد لمدة 30 يوماً</span>
            </p>
          </div>
        </section>
      </main>

      <footer className="footer-executive">
        <div className="container">
          <p className="body-small" style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '1rem' }}>
            هذه خدمة تعليم صحي وتوجيه وتفسير للتحاليل، وليست بديلاً عن التشخيص أو العلاج الطبي المباشر. لا توقف أو تقلل أي علاج موصوف لك دون مراجعة طبيبك.
          </p>
          <p className="caption" style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '0.5rem' }}>
            <Link to="/privacy" style={{ color: 'rgba(255,255,255,0.85)' }}>سياسة الخصوصية</Link>
          </p>
          <p className="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>© {new Date().getFullYear()} دكتور معاوية. جميع الحقوق محفوظة.</p>
        </div>
      </footer>

      <div className={`f-sticky ${stickyVisible ? 'show' : ''}`} aria-hidden={!stickyVisible}>
        <button type="button" className="f-btn f-btn-primary" onClick={() => startQuiz('sticky')} tabIndex={stickyVisible ? 0 : -1}>
          {CTA_LABEL}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Landing;
