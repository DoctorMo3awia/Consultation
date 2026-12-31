import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, FileText, TrendingUp, Clock, MessageSquare, Utensils, Moon, Pill, Stethoscope, ArrowLeft } from 'lucide-react';
import { TOTAL_STEPS, captureAttribution, track } from '../lib/funnel';
import '../styles/program.css';

const IMG = (name) => `${process.env.PUBLIC_URL}/img/${name}`;

const features = ['طاقة أعلى وتركيز أوضح', 'نوم أفضل وتحسن ملحوظ في شكل الجسم', 'خطة مخصصة لك تتناسب مع طبيعة عملك'];

// Each symptom is paired with the mechanism behind it and what the program does about it.
const symptoms = [
  { pain: 'تعاني من ضعف التركيز والطاقة رغم النوم الكافي', fix: 'غالباً السبب في الهرمونات أو الحديد أو مقاومة الإنسولين، وكلها حاجات التحاليل العادية بتقول عنها "طبيعية". بنقراها بالمدى الوظيفي ونلقى السبب.' },
  { pain: 'زيادة الوزن والدهون الحشوية رغم محاولات التمرين', fix: 'الدهون الحشوية مش مشكلة شكل بس، دي طريقها للكبد الدهني ومقاومة الإنسولين. بنعالج السبب الأيضي مش الأعراض.' },
  { pain: 'نوم متقطع أو غير مريح يؤثر على أدائك اليومي', fix: 'النوم هو المصنع اللي بيصنع هرموناتك. مصنع تعبان، منتج تعبان. بنضبط الـ Circadian Rhythm ونمط يومك بما يناسب شغلك.' },
  { pain: 'تشعر بالتوتر المستمر وتقلبات المزاج تؤثر على قراراتك', fix: 'الكورتيزول العالي وقلة النوم بيأثروا على التستوستيرون والمزاج والقرارات. بروتوكول نمط حياة مبني على الأدلة، وبنتابع الأثر.' },
  { pain: 'قلق حول صحتك ولا تعرف أي فحوصات مهمة أو كيف تحسنها', fix: 'بنحدد ليك التحاليل اللازمة بالضبط، مش بس السكر الصايم والكلسترول، وبنقراها بالمدى الوظيفي والتقليدي جنب بعض.' },
  { pain: 'تريد خطة صحية بسيطة تعمل رغم ضغوط طبيعة عملك', fix: 'الخطة مبنية على يومك: اجتماعات، سفر، مطاعم، ومجالس. مش حرمان، هندسة أكل.' },
];

const steps = [
  { icon: FileText, when: 'الأسبوع الأول', title: 'تحاليلك', text: 'بنحدد ليك قائمة التحاليل المناسبة لحالتك، وبتعملها في أي مختبر قريب منك.' },
  { icon: TrendingUp, when: 'بعد التحاليل', title: 'التحليل الوظيفي والخطة', text: 'بقرا تحاليلك بالمدى الوظيفي والتقليدي جنب بعض، بنلقى السبب الجذري، وبنبني خطة تغذية علاجية وبروتوكول نمط حياة ونوم ومكملات، كلها مبنية على الأدلة.' },
  { icon: Clock, when: 'طوال 90 يوم', title: 'المتابعة الطبية', text: 'متابعة طبية كل أسبوعين بنعدّل فيها الخطة حسب استجابة جسمك، ومتابعة واتساب بينهم لأي سؤال.' },
];

const deliverables = [
  { icon: FileText, title: 'تحليل وظيفي لتحاليلك', text: 'قراءة تحاليلك بالمدى الوظيفي جنب المدى التقليدي، عشان نلقى الخلل قبل ما يبقى مرض.' },
  { icon: Utensils, title: 'خطة تغذية علاجية مخصصة', text: 'أكل بيناسب شغلك وسفرك ومطاعمك، مبني على تحاليلك مش على قالب جاهز.' },
  { icon: Moon, title: 'بروتوكول نمط حياة ونوم', text: 'نوم، كافيين، حركة، وإدارة التوتر بما يناسب يومك الفعلي.' },
  { icon: Pill, title: 'بروتوكول مكملات', text: 'بس اللي تحاليلك بتقول إنك محتاجه، وبالجرعة الصح. مش قائمة مكملات عشوائية.' },
  { icon: Stethoscope, title: 'متابعة طبية كل أسبوعين', text: 'بنراجع التقدم وبنعدّل الخطة حسب استجابة جسمك طول الـ 90 يوم.' },
  { icon: MessageSquare, title: 'متابعة واتساب طول البرنامج', text: 'أي سؤال أو عقبة بين المتابعات، بجاوبك وبوجهك.' },
];

const testimonials = [
  { name: 'عبدالرحمن', place: 'الإمارات', text: 'الحمد الله أنا وصلت لأفضل مستوى لياقة وصحة من ايام المدرسة بفضل اللّٰه ثم مختبر العقل الي كان مو بس نظام غذائي وتمرين بس, غير أسلوب حياتي كامل للأفضل الحمدالله مشكورين يادكتور ومستمرين ان شاءالله', result: 'النتيجة: أفضل مستوى لياقة في حياته خلال 8 أسابيع' },
  { name: 'ماجد', place: 'الإمارات', text: 'بخصوص فحوصات الدم والضغط الحمدلله صارت طبيعية والكلسترول حتى نزل اكثر من ما الدكاترة توقعوا وصارت الفحوصات كلها ممتازة و استغنيت عن فكرة اني ابدا باي حبوب ضغط وكلسترول شكرا لك يادكتور', result: 'النتيجة: الضغط والكلسترول رجعوا للمعدل الطبيعي في التحاليل' },
  { name: 'عمر', place: 'السعودية', text: 'شكرا يادكتور معاوية يااخي، بكرة ان شاء الله اخر يوم تنشيف. الفضل ليك ياكوتش اجتهدت معانا ووصلنا للشكل الخرافي دا. اكتر شي تعلمته انه مهما كانت ظروفك صعبة بتقدر تحقق اهدافك تعلمت منك الكثير يادكتورماقصرت', result: 'النتيجة: تغير شكل الجسم بالكامل رغم جدول العمل الضاغط' },
  { name: 'راشد', place: 'الإمارات', text: 'اليوم كملت سنة كاملة مع الدكتور معاوية، والنتيجة ما كانت بس في الجسم، الي الناس ما يتكلمون عنه هو الصلابة الذهنية والنفسية بعد. تفصيل على كيفك، متابعة من القلب، والعقل السليم في الجسم السليم.', result: 'النتيجة: تغيير جذري في الجسم والعقلية خلال سنة كاملة' },
];

const doctorFacts = [
  { big: 'باطنية', small: 'طبيب باطنية مقيم بيمارس الطب الوظيفي' },
  { big: '1:1', small: 'الطبيب نفسه بيتابعك، مش فريق' },
  { big: '90 يوم', small: 'متابعة كل أسبوعين، مش جلسة واحدة' },
  { big: 'أونلاين', small: 'من أي مكان في الإمارات والخليج' },
];

const fitYes = [
  'رجل بين 28 و 48 سنة في الإمارات أو الخليج',
  'عندك شغل أو مسؤوليات ضاغطة وما عندك وقت للتجارب',
  'جربت دايت أو جيم أو مدربين وما استمرت النتيجة',
  'جاهز تلتزم 90 يوم بخطة واضحة وتعديل مستمر',
];
const fitNo = [
  'بتدور على حبة سحرية أو نتيجة بدون التزام',
  'عندك حالة طبية طارئة محتاجة علاج مباشر',
  'مش قادر تستثمر وقت وفلوس في صحتك هسي',
];

const faqs = [
  { q: 'ماذا أتوقع من البرنامج؟', a: 'برنامج متابعة 1:1 مع طبيب باطنية مقيم لمدة 90 يوم. بنبدأ بتحاليلك، بقراها بالمدى الوظيفي ونلقى السبب الجذري، وبنبني خطة تغذية علاجية وبروتوكول نمط حياة ونوم ومكملات، كلها مبنية على الأدلة. بعدها متابعة طبية كل أسبوعين ومتابعة واتساب طول البرنامج.' },
  { q: 'هل أحتاج تحاليل مخبرية؟', a: 'أيوة. البرنامج كله مبني على تحاليلك. بنحدد ليك القائمة المناسبة لحالتك وبتعملها في أي مختبر قريب منك، ولو عندك تحاليل حديثة بنبدأ منها.' },
  { q: 'تحاليلي "طبيعية"، ليش محتاج البرنامج؟', a: '"طبيعي" في المختبر معناه إنك مش مريض هسي، مش إنك في أفضل حال. المدى الوظيفي أضيق، وبيبين الخلل قبل ما يبقى مرض. دي الحالة اللي بشوفها كتير: تحاليل "طبيعية" وشخص تعبان.' },
  { q: 'هل هذا تشخيص طبي؟', a: 'هذه خدمة تعليم صحي وتوجيه وتفسير للتحاليل، وليست بديلاً عن التشخيص أو العلاج الطبي المباشر. ما بنطلب من أي حد يوقف أو يقلل علاج موصوف ليه. إذا كان لديك أعراض خطيرة (ألم صدر، ضيق تنفس شديد، إغماء)، يجب عليك مراجعة طبيب فوراً.' },
  { q: 'كم تكلفة البرنامج وكيف يتم الدفع؟', a: 'بنوضح الاستثمار في المكالمة بعد ما نفهم حالتك ونتأكد إن البرنامج مناسب ليك. والبرنامج معاه ضمان استرجاع 30 يوم.' },
  { q: 'ما هو ضمان استرداد الأموال؟', a: 'ضمان استرجاع 30 يوم. لو التزمت بالبرنامج وما حسيت بفايدة خلال أول 30 يوم، بنرجع ليك المبلغ.' },
];

// The guarantee gets its own block, so it leaves the question list.
const GUARANTEE_Q = 'ما هو ضمان استرداد الأموال؟';
const guarantee = faqs.find((f) => f.q === GUARANTEE_Q);
const callFaq = { q: 'كيف تتم المكالمة المجانية؟', a: 'مدتها عشرين دقيقة، بنتعرف أكثر على وضعك ونوجهك للخطة الأنسب لك.' };
const faqList = [...faqs.filter((f) => f.q !== GUARANTEE_Q), callFaq];

const CTA_LABEL = 'احجز مكالمتك الآن';
const CTA_SUB = 'قدم طلبك للبرنامج عن طريق ملء النموذج واحجز مكالمة تأهيلية مجانية مع د. معاوية';

// The folders in the hero: each one is a chapter of the page and carries its colour.
const folders = [
  { id: 'fit', label: 'لمن البرنامج', tone: 'paper' },
  { id: 'problem', label: 'المشكلة', tone: 'royal' },
  { id: 'included', label: 'المشمول', tone: 'blue' },
];

// The lab-report range: the wide lab "normal" band with the narrower functional band inside it.
const RangeBar = ({ marker = true }) => (
  <figure className="pg-range" aria-label="المدى الطبيعي في المختبر أوسع من المدى الوظيفي">
    <div className="pg-range-track">
      <span className="pg-range-band" />
      {marker && <span className="pg-range-dot" />}
    </div>
    <figcaption className="pg-range-legend">
      <span><i className="k-lab" />المدى الطبيعي في المختبر</span>
      <span><i className="k-fn" />المدى الوظيفي</span>
      {marker && <span><i className="k-you" />تحاليلك: «طبيعية»</span>}
    </figcaption>
  </figure>
);

const Landing = () => {
  const navigate = useNavigate();
  const [stickyVisible, setStickyVisible] = useState(false);
  const [symptom, setSymptom] = useState(0);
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
    const targets = document.querySelectorAll('.rv');
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            reveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => reveal.observe(el));
    const fallback = window.setTimeout(() => targets.forEach((el) => el.classList.add('in')), 3000);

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
    <div className="pg-cta">
      <button type="button" className="pg-btn" onClick={() => startQuiz(source)} data-testid={`cta-${source}`}>
        <span>{CTA_LABEL}</span>
        <ArrowLeft size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
      {sub && <p className="pg-cta-sub">{CTA_SUB}</p>}
    </div>
  );

  const trustLine = (
    <p className="pg-trust">
      <Lock size={15} aria-hidden="true" />
      <span>سري تماماً · بدون التزام</span>
    </p>
  );

  const current = symptoms[symptom];

  return (
    <div className="pg" data-testid="landing-page">
      <header className="pg-bar">
        <span className="pg-mark">دكتور معاوية</span>
        <button type="button" className="pg-bar-link" onClick={() => startQuiz('header')}>{CTA_LABEL}</button>
      </header>

      <main>
        {/* 1. Hero: who it is for and the result, then the file of folders */}
        <section className="pg-hero" ref={heroRef} data-testid="hero-section">
          <div className="pg-hero-text rv">
            <h1 className="pg-display">استعد طاقتك، صفاء ذهنك، وشكل جسمك</h1>
            <p className="pg-lede">
              خلال 90 يوم بخطة طبية مدروسة. برنامج طبي 1:1 لمدة 90 يوم بإشراف دكتور معاوية، مبني على تحاليلك، لرجال الأعمال والمشغولين في الإمارات والخليج.
            </p>
            {cta('hero')}
          </div>

          <div className="pg-folders">
            {folders.map((f, i) => (
              <a key={f.id} href={`#${f.id}`} className={`pg-folder f${i} t-${f.tone}`}
                onClick={(e) => { e.preventDefault(); document.getElementById(f.id)?.scrollIntoView({ behavior: 'smooth' }); }}>
                <span className="pg-tab">{f.label}</span>
              </a>
            ))}
            <div className="pg-folder pg-folder-open t-gold">
              <span className="pg-tab">المكالمة التأهيلية</span>
              <div className="pg-open">
                <div className="pg-open-text">
                  <p className="pg-open-lead">جاوب على {TOTAL_STEPS} أسئلة قصيرة وبقول ليك بصراحة البرنامج مناسب ليك ولا لا.</p>
                  <p className="pg-trust">
                    <Lock size={15} aria-hidden="true" />
                    <span>سري تماماً · بدون التزام · معدل رضا 4.9/5 من العشرات من العملاء</span>
                  </p>
                </div>
                <figure className="pg-open-photo">
                  <img src={IMG('phone-call.jpg')} alt="د. معاوية في مكالمة مع مريض" width="900" height="1252" fetchpriority="high" decoding="async" data-testid="doctor-image" />
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* Who it's for, and the result they want */}
        <section id="fit" className="pg-ch c-paper" data-testid="target-audience-section">
          <div className="pg-wrap">
            <div className="pg-fit-head rv">
              <h2 className="pg-h2">البرنامج مش لكل حد</h2>
              <p className="pg-statement">بقبل عدد محدود كل شهر حسب جدولي في المستشفى، عشان أقدر أتابع كل مشترك بنفسي. التقييم بيحدد لو كنت مناسب، ولو مش مناسب بقولها ليك بوضوح.</p>
            </div>
            <div className="pg-fit rv">
              <div className="pg-fit-yes">
                <h3 className="pg-h3">البرنامج ليك لو</h3>
                <ul>{fitYes.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
              <div className="pg-fit-want">
                <h3 className="pg-h3">والنتيجة اللي بتشتغل عليها</h3>
                <ul>{features.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
              <div className="pg-fit-no">
                <h3 className="pg-h3">مش ليك لو</h3>
                <ul>{fitNo.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        {/* 2. The problem: "normal" labs, still tired */}
        <section id="problem" className="pg-ch c-royal" data-testid="pain-points-section">
          <div className="pg-wrap">
            <div className="rv">
              <h2 className="pg-h2 pg-h2-xl">تحاليلك «طبيعية»، وانت لسه تعبان</h2>
              <p className="pg-statement">مشكلتك مش في الالتزام لكن في غياب تشخيص صحيح لحالتك وبرنامج مبني خصيصاً لك.</p>
            </div>
            <div className="pg-problem rv">
              <div className="pg-problem-range">
                <RangeBar />
                <p className="pg-body">"طبيعي" في المختبر معناه إنك مش مريض هسي، مش إنك في أفضل حال. المدى الوظيفي أضيق، وبيبين الخلل قبل ما يبقى مرض.</p>
              </div>
              <div className="pg-picker">
                <p className="pg-body pg-strong">لو بتحس بواحدة من دي، دا بالضبط اللي بشتغل عليه، ودا اللي بيحصل في جسمك:</p>
                <div className="pg-chips" role="tablist" aria-label="الأعراض">
                  {symptoms.map((s, i) => (
                    <button key={s.pain} type="button" role="tab" id={`sym-${i}`} aria-selected={symptom === i} aria-controls="sym-panel"
                      className={`pg-chip ${symptom === i ? 'on' : ''}`} onClick={() => setSymptom(i)}>
                      {s.pain}
                    </button>
                  ))}
                </div>
                <div className="pg-answer" id="sym-panel" role="tabpanel" aria-labelledby={`sym-${symptom}`} key={symptom}>
                  <p className="pg-answer-q">{current.pain}</p>
                  <p className="pg-answer-a">{current.fix}</p>
                </div>
              </div>
            </div>
            <div className="rv">{cta('pain')}</div>
          </div>
        </section>

        {/* 3. How the 90 days work */}
        <section id="how" className="pg-ch c-paper" data-testid="program-details-section">
          <div className="pg-wrap">
            <div className="pg-how-head rv">
              <h2 className="pg-h2">كيف بيشتغل البرنامج</h2>
              <p className="pg-body">تلات مراحل لمدة 90 يوم، كلها بإشراف دكتور معاوية من أول يوم لآخر يوم.</p>
            </div>
            <ol className="pg-grow rv">
              {steps.map((s, i) => (
                <li key={s.title} className={`pg-stage s${i}`}>
                  <div className="pg-tile"><span>{s.when}</span></div>
                  <h3 className="pg-h3">{s.title}</h3>
                  <p className="pg-body">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="pg-statement pg-how-close rv">
              أغلب مشاكلك ليها أسباب ممكن نفهمها ونشتغل عليها، بعد 5 سنين بيبقى الموضوع أصعب بكثير وقد تصل إلى أمراض مزمنة لا سمح الله. من خلال البرنامج بتكون فاهم جسمك وعندك خطة مخصصة لجسمك انت تسترجع بها صحتك وعافيتك بإذن الله.
            </p>
          </div>
        </section>

        {/* 4. What's included */}
        <section id="included" className="pg-ch c-blue" data-testid="deliverables-section">
          <div className="pg-wrap pg-pin">
            <div className="pg-pin-head">
              <h2 className="pg-h2">برنامج صحة صمم خصيصاً لك</h2>
              <p className="pg-body">كل خطوة فيه مبنية على الأدلة العلمية، وعلى تحاليلك انت.</p>
            </div>
            <ul className="pg-rows">
              {deliverables.map((d) => (
                <li key={d.title} className="rv">
                  <h3 className="pg-h3">{d.title}</h3>
                  <p className="pg-body">{d.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. Why me */}
        <section id="doctor" className="pg-ch c-paper pg-ch-tight" data-testid="doctor-section">
          <div className="pg-panel">
            <h2 className="pg-h2 pg-panel-h rv">تعرّف على طبيبك</h2>
            <div className="pg-panel-b rv">
              <p className="pg-body">
                أنا د. محمد معاوية، طبيب باطنية مقيم بمارس الطب الوظيفي أونلاين. بقرا تحاليلك بالمدى الوظيفي، بدوّر على السبب الجذري، وببني ليك خطة بتناسب شغلك وحياتك عشان تشتغل على تقليل عوامل الخطر للأمراض المزمنة.
              </p>
              <p className="pg-body">
                بدأت من إصابة رباط صليبي وأنا بلعب لفريق الجامعة، وبعدها وصلت 105 كيلو تحت ضغط المناوبات والدراسة. تعلمت العلم وطبقته على نفسي، واشتغلت طبيب لفريق Alpha Athlete. وحالياً أثناء عملي في المستشفى بشوف كل أسبوع رجال ناجحين خسروا صحتهم وهم بيبنوا شغلهم. عشان كدا بنيت البرنامج دا.
              </p>
              <p className="pg-body pg-strong">
                أساعدك تفهم جسمك من تحاليلك وتبني خطة تناسب حياتك، حتى تحصل على طاقة وتركيز يدعمان نجاحك.
              </p>
              <ul className="pg-facts">
                {doctorFacts.map((f) => <li key={f.small}><strong>{f.big}</strong><span>{f.small}</span></li>)}
              </ul>
              <figure className="pg-lecture">
                <img src={IMG('lecture.jpg')} alt="د. معاوية يقدم محاضرة عن البروتين" width="465" height="295" loading="lazy" decoding="async" />
              </figure>
              {cta('doctor', { sub: false })}
            </div>
              <figure className="pg-arch rv">
                <img src={IMG('portrait-ward.jpg')} alt="دكتور معاوية في المستشفى" width="1000" height="1165" loading="lazy" decoding="async" />
              </figure>
          </div>
        </section>

        {/* 6. Client results (already on the page) */}
        <section id="results" className="pg-ch c-gold" data-testid="testimonials-section">
          <div className="pg-wrap">
            <div className="pg-res-head rv">
              <h2 className="pg-h2 pg-h2-xl">آراء العملاء</h2>
              <p className="pg-body">رجال أعمال وموظفين أصحاب مسؤوليات عالية حولوا صحتهم وأدائهم</p>
              <p className="pg-body pg-strong">معدل رضا 4.9/5 من العشرات من العملاء</p>
            </div>
            <div className="pg-quotes">
              {testimonials.map((t) => (
                <figure key={t.name} className="pg-quote rv">
                  <blockquote className="pg-body">«{t.text}»</blockquote>
                  <p className="pg-quote-result">{t.result}</p>
                  <figcaption>{t.name}، {t.place}</figcaption>
                </figure>
              ))}
            </div>
            <div className="rv">{cta('testimonials')}</div>
          </div>
        </section>

        {/* 7. Guarantee and common questions */}
        <section id="faq" className="pg-ch c-navy" data-testid="faq-section">
          <div className="pg-wrap">
            <div className="pg-guarantee rv">
              <h2 className="pg-h2 pg-h2-xl">ضمان استرجاع 30 يوم</h2>
              <p className="pg-statement">{guarantee ? guarantee.a.replace('ضمان استرجاع 30 يوم. ', '') : ''}</p>
            </div>
            <div className="pg-faq">
              <h2 className="pg-h2 pg-faq-h rv">الأسئلة الشائعة</h2>
              <div className="pg-faq-list">
                {faqList.map((f) => (
                  <details key={f.q} name="faq" className="pg-qa rv">
                    <summary><span>{f.q}</span><i aria-hidden="true" /></summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. Apply for the free call */}
        <section id="apply" className="pg-ch c-paper pg-apply" data-testid="final-cta-section">
          <div className="pg-wrap">
            <h2 className="pg-display rv">جاهز للخطوة التالية؟</h2>
            <div className="pg-apply-row rv">
              <div>
                <p className="pg-statement">
                  تقييم قصير بياخد دقيقة. لو البرنامج مناسب ليك بتحجز مكالمة تعريفية قصيرة مع د. معاوية وبنشرح ليك التفاصيل والخطوة الجاية. ولو مش مناسب، بقولها ليك بصراحة وبوجهك للبديل الأنسب.
                </p>
                <p className="pg-body pg-strong">مدة المكالمة عشرين دقيقة، بنتعرف أكثر على وضعك ونوجهك للخطة الأنسب لك.</p>
              </div>
              <div>
                {cta('final')}
                {trustLine}
                <p className="pg-body">ضمان استرجاع 30 يوم</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="pg-foot">
        <p className="pg-foot-mark">دكتور معاوية</p>
        <p className="pg-small">
          هذه خدمة تعليم صحي وتوجيه وتفسير للتحاليل، وليست بديلاً عن التشخيص أو العلاج الطبي المباشر. لا توقف أو تقلل أي علاج موصوف لك دون مراجعة طبيبك.
        </p>
        <p className="pg-small"><Link to="/privacy">سياسة الخصوصية</Link> · © {new Date().getFullYear()} دكتور معاوية. جميع الحقوق محفوظة.</p>
      </footer>

      <div className={`pg-sticky ${stickyVisible ? 'show' : ''}`} aria-hidden={!stickyVisible}>
        <button type="button" className="pg-btn" onClick={() => startQuiz('sticky')} tabIndex={stickyVisible ? 0 : -1}>
          <span>{CTA_LABEL}</span>
          <ArrowLeft size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Landing;
