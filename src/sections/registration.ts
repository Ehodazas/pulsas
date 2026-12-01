import { coachById } from '../data/coaches';
import { spotsText, tx } from '../lib/i18n';
import { formatById } from '../data/formats';
import { firstVisit, firstVisitTerms, type Plan } from '../data/pricing';
import { levels, spotsLeft, type Session } from '../data/sessions';
import { studio } from '../data/studio';
import { isDemoMode, submitInquiry, type InquiryPayload, type SubmitResult } from '../lib/submit';
import { $, DAYS, endTime, esc } from '../lib/util';

export type RegContext =
  /** firstFree: opened from the free-first-visit page; the 0 € offer is attached to the inquiry automatically. */
  | { kind: 'session'; session: Session; firstFree?: boolean }
  | { kind: 'plan'; plan: Plan }
  | { kind: 'question' };

let dialog: HTMLDialogElement;
let current: RegContext | null = null;
let lastTrigger: HTMLElement | null = null;


const describe = (ctx: RegContext) => {
  if (ctx.kind === 'session') {
    const s = ctx.session;
    const f = formatById(s.format);
    const c = coachById(s.coach);
    const left = spotsLeft(s);
    const full = left === 0;
    const when = `${DAYS[s.day]}, ${s.start}–${endTime(s.start, s.duration)}`;
    if (ctx.firstFree && !full) {
      return {
        type: 'pirma nemokama treniruotė' as InquiryPayload['type'],
        title: tx("Nemokama pirma treniruotė", "Free first class"),
        label: `${f.name} · 0 €`,
        heading: s.focus ? `${f.name} · ${s.focus}` : f.name,
        meta: [when, `${tx('Treneris', 'Coach')}: ${c.name}`, levels.find((l) => l.id === s.level)?.label ?? '', tx("0 € – pirma treniruotė (demo pasiūlymas)", "€0 – first class (demo offer)")].filter(Boolean),
        note: tx(`Nemokamos pirmos treniruotės pasiūlymas pritaikytas automatiškai. ${firstVisitTerms} Tai užklausa: vieta patvirtinama, kai studija atsako el. laišku.`, `The free first class offer is applied automatically. ${firstVisitTerms} This is a request: your spot is confirmed when the studio replies by e-mail.`),
        subject: `${tx('Nemokama pirma treniruotė', 'Free first class')}: ${f.name}, ${when}`,
        details: `${tx('Pasiūlymas: pirma treniruotė nemokamai (0 €)', 'Offer: first class free (€0)')}\n${tx('Treniruotė', 'Class')}: ${f.name}${s.focus ? ` (${s.focus})` : ''}\n${tx('Laikas', 'Time')}: ${when}\n${tx('Treneris', 'Coach')}: ${c.name}`,
        commentHint: tx("Pvz., traumos, ankstesnė patirtis, ko norėtum pasiekti", "E.g. injuries, previous experience, what you would like to achieve"),
        submit: tx("Registruotis nemokamai", "Book for free"),
      };
    }
    return {
      type: (full ? 'laukiančiųjų sąrašas' : 'treniruotė') as InquiryPayload['type'],
      title: full ? tx("Laukiančiųjų sąrašas", "Waitlist") : tx("Registracijos užklausa", "Booking request"),
      label: f.name,
      heading: s.focus ? `${f.name} · ${s.focus}` : f.name,
      meta: [
        when,
        `${tx('Treneris', 'Coach')}: ${c.name}`,
        levels.find((l) => l.id === s.level)?.label ?? '',
        `${spotsText(left)} (demo)`,
        ...(firstVisit ? [tx(`Pirma treniruotė nemokamai, vėliau ${firstVisit.laterPrice} € (demo)`, `First class free, then €${firstVisit.laterPrice} (demo)`)] : []),
      ].filter(Boolean),
      note: full
        ? tx("Treniruotė pilna. Įrašysime tave į laukiančiųjų sąrašą. Jei kas nors atšauks registraciją, parašysime el. paštu – vieta tavo tik gavus tokį laišką.", "This class is full. We will put you on the waitlist. If someone cancels, we will e-mail you – the spot is yours only once you get that e-mail.")
        : tx(`Tai užklausa, ne rezervacija. Vieta patvirtinama tik tada, kai studija atsako el. laišku. Iki tol ji tau neužrezervuota. Pirma treniruotė nemokama: ${firstVisitTerms.charAt(0).toLowerCase()}${firstVisitTerms.slice(1)}`, `This is a request, not a booking. Your spot is confirmed only when the studio replies by e-mail; until then it is not reserved. The first class is free: ${firstVisitTerms.charAt(0).toLowerCase()}${firstVisitTerms.slice(1)}`),
      subject: `${full ? tx('Laukiančiųjų sąrašas', 'Waitlist') : tx('Registracija', 'Booking')}: ${f.name}, ${when}`,
      details: `${tx('Treniruotė', 'Class')}: ${f.name}${s.focus ? ` (${s.focus})` : ''}\n${tx('Laikas', 'Time')}: ${when}\n${tx('Treneris', 'Coach')}: ${c.name}`,
      commentHint: tx("Pvz., ar tai pirmoji tavo treniruotė, traumos, į ką atkreipti dėmesį", "E.g. whether this is your first class, injuries, anything to look out for"),
      submit: full ? tx("Įrašyti į sąrašą", "Join the waitlist") : tx("Siųsti užklausą", "Send request"),
    };
  }
  if (ctx.kind === 'plan') {
    const p = ctx.plan;
    return {
      type: 'narystė' as const,
      title: tx("Narystės užklausa", "Membership request"),
      label: tx("Narystė", "Membership"),
      heading: p.name,
      meta: [`${p.price} € · ${p.unit}`, tx("Demo kaina", "Demo price")],
      note: tx("Atsiųsime mokėjimo informaciją ir padėsime išsirinkti pirmąją treniruotę. Mokėjimas internetu nevykdomas.", "We will send payment details and help you choose your first class. There is no online payment."),
      subject: `${tx('Narystė', 'Membership')}: ${p.name}`,
      details: `${tx('Narystė', 'Membership')}: ${p.name} (${p.price} €, ${p.unit})`,
      commentHint: tx("Pvz., nuo kada norėtum pradėti, kokie formatai domina", "E.g. when you would like to start, which formats interest you"),
      submit: tx("Siųsti užklausą", "Send request"),
    };
  }
  return {
    type: 'klausimas' as const,
    title: tx("Klausimas studijai", "Question for the studio"),
    label: 'Klausimas',
    heading: tx("Parašyk — atsakysime", "Write to us – we will reply"),
    meta: [tx("Atsakome darbo dienomis", "We reply on working days")],
    note: tx("Paklausk apie treniruotes, narystes ar pirmą apsilankymą.", "Ask about classes, memberships or your first visit."),
    subject: tx("Klausimas studijai PULSAS", "Question for PULSAS studio"),
    details: tx("Bendras klausimas", "General question"),
    commentHint: tx("Tavo klausimas", "Your question"),
    submit: tx("Siųsti klausimą", "Send question"),
  };
};

const formTemplate = (ctx: RegContext): string => {
  const d = describe(ctx);
  const commentRequired = ctx.kind === 'question';
  const canClaimFirst = ctx.kind === 'session' && !ctx.firstFree && spotsLeft(ctx.session) > 0 && !!firstVisit;
  return `
  <div class="reg__panel">
    <header class="reg__head">
      <p class="eyebrow">${esc(d.label)}</p>
      <h2 class="reg__title" id="reg-title">${esc(d.title)}</h2>
      <button class="reg__close" type="button" data-reg-close aria-label="${tx('Uždaryti', 'Close')}">✕</button>
    </header>
    <div class="reg__summary">
      <p class="reg__summary-title">${esc(d.heading)}</p>
      <ul class="reg__meta">${d.meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
    </div>
    <p class="reg__note">${esc(d.note)}</p>
    ${isDemoMode() ? `<p class="reg__demo" role="note">${tx('<strong>Demo režimas.</strong> Ši forma niekur nesiunčia duomenų. Paspaudus mygtuką pamatysi, kas įvyko, ir galėsi atsidaryti paruoštą laišką savo el. pašto programoje.', '<strong>Demo mode.</strong> This form does not send data anywhere. After you press the button you will see what happened and can open a prepared e-mail in your mail app.')}</p>` : ''}
    <form class="reg__form" novalidate data-reg-form>
      <div class="field">
        <label for="reg-name">${tx('Vardas ir pavardė', 'Full name')} <span aria-hidden="true">*</span></label>
        <input id="reg-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="80" aria-describedby="reg-name-err" />
        <p class="field__error" id="reg-name-err" aria-live="polite"></p>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="reg-email">${tx('El. paštas', 'E-mail')} <span aria-hidden="true">*</span></label>
          <input id="reg-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="120" aria-describedby="reg-email-err" />
          <p class="field__error" id="reg-email-err" aria-live="polite"></p>
        </div>
        <div class="field">
          <label for="reg-phone">${tx('Telefonas', 'Phone')} <span class="field__opt">${tx('neprivaloma', 'optional')}</span></label>
          <input id="reg-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="+370" aria-describedby="reg-phone-err" />
          <p class="field__error" id="reg-phone-err" aria-live="polite"></p>
        </div>
      </div>
      <div class="field">
        <label for="reg-comment">${commentRequired ? `${tx('Klausimas', 'Question')} <span aria-hidden="true">*</span>` : `${tx('Komentaras', 'Comment')} <span class="field__opt">${tx('neprivaloma', 'optional')}</span>`}</label>
        <textarea id="reg-comment" name="comment" rows="3" maxlength="600" ${commentRequired ? 'required' : ''} placeholder="${esc(d.commentHint)}" aria-describedby="reg-comment-err"></textarea>
        <p class="field__error" id="reg-comment-err" aria-live="polite"></p>
      </div>
      <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" />
      ${canClaimFirst ? `<div class="field field--check field--offer">
        <input id="reg-first" name="first" type="checkbox" value="1" />
        <label for="reg-first">${tx('Tai mano pirmas apsilankymas – noriu nemokamos pirmos treniruotės', 'This is my first visit – I would like the free first class')} <span class="field__opt">${tx('demo pasiūlymas', 'demo offer')}</span></label>
      </div>` : ''}
      <div class="field field--check">
        <input id="reg-consent" name="consent" type="checkbox" required aria-describedby="reg-consent-err reg-privacy" />
        <label for="reg-consent">${tx('Sutinku, kad mano duomenys būtų naudojami tik atsakyti į šią užklausą.', 'I agree that my details are used only to reply to this request.')}</label>
        <p class="field__error" id="reg-consent-err" aria-live="polite"></p>
      </div>
      <p class="reg__privacy" id="reg-privacy">${tx('Duomenų neperduodame trečiosioms šalims, išskyrus formos pristatymo paslaugą, ir nenaudojame rinkodarai. <em>Pavyzdinis privatumo tekstas — prieš paleidžiant pakeiskite tikru.</em>', 'We do not share your data with third parties, except the form delivery service, and do not use it for marketing. <em>Sample privacy text – replace it with the real one before launch.</em>')}</p>
      <div class="reg__actions">
        <button class="btn btn--ink" type="submit" data-reg-submit>${esc(d.submit)}</button>
        <button class="btn btn--text" type="button" data-reg-close>${tx('Atšaukti', 'Cancel')}</button>
      </div>
    </form>
  </div>`;
};

const resultTemplate = (r: SubmitResult): string => {
  if (r.status === 'sent') {
    return `
    <div class="reg__panel reg__result" role="status">
      <p class="reg__result-mark" aria-hidden="true">✓</p>
      <h2 class="reg__title" id="reg-title" tabindex="-1">${tx('Užklausa išsiųsta', 'Request sent')}</h2>
      <p>${tx('Ačiū! Gavome tavo užklausą. Atsakysime el. paštu — iki tol vieta nėra galutinai patvirtinta.', 'Thank you! We have your request. We will reply by e-mail – until then your spot is not confirmed.')}</p>
      <div class="reg__actions"><button class="btn btn--ink" type="button" data-reg-close>${tx('Gerai', 'OK')}</button></div>
    </div>`;
  }
  if (r.status === 'demo') {
    return `
    <div class="reg__panel reg__result" role="status">
      <p class="reg__result-mark reg__result-mark--demo" aria-hidden="true">i</p>
      <h2 class="reg__title" id="reg-title" tabindex="-1">${tx('Užklausa neišsiųsta — demo režimas', 'Request not sent – demo mode')}</h2>
      <p>${tx('Formos siuntimo paslauga neprijungta: studija tavo užklausos negavo, vieta nerezervuota ir patvirtinimo laiško nebus.', 'No form delivery service is connected: the studio did not receive your request, no spot is reserved and no confirmation e-mail will come.')}</p>
      <p>${tx(`Gali atidaryti paruoštą laišką savo el. pašto programoje. Jis bus tik juodraštis – niekas neišsiunčiama, kol pats nepaspausi „Siųsti“. Adresas <strong>${esc(studio.email)}</strong> yra pavyzdinis, todėl net išsiųstas laiškas niekam nebus pristatytas.`, `You can open a prepared e-mail in your mail app. It is only a draft – nothing is sent until you press Send yourself. The address <strong>${esc(studio.email)}</strong> is a placeholder, so even a sent e-mail would not reach anyone.`)}</p>
      <p class="reg__mail-status" aria-live="polite" data-mail-status></p>
      <div class="reg__actions">
        <a class="btn btn--ink" href="${esc(r.mailto)}" data-mail-open>${tx('Atidaryti el. laišką', 'Open the e-mail')}</a>
        <button class="btn btn--text" type="button" data-reg-close>${tx('Uždaryti', 'Close')}</button>
      </div>
    </div>`;
  }
  return `
    <div class="reg__panel reg__result" role="alert">
      <p class="reg__result-mark reg__result-mark--err" aria-hidden="true">!</p>
      <h2 class="reg__title" id="reg-title" tabindex="-1">${tx('Nepavyko išsiųsti', 'Could not send')}</h2>
      <p>${esc(r.message)}</p>
      <div class="reg__actions">
        <button class="btn btn--ink" type="button" data-reg-retry>${tx('Bandyti dar kartą', 'Try again')}</button>
        <a class="btn btn--text" href="${esc(r.mailto)}">${tx('Rašyti el. paštu', 'Write by e-mail')}</a>
      </div>
    </div>`;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{6,20}$/;

function validate(form: HTMLFormElement, focus = true): boolean {
  const get = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const checks: [HTMLInputElement, string][] = [];
  const name = get('name');
  const email = get('email');
  const phone = get('phone');
  const comment = get('comment');
  const consent = get('consent');

  const v = (s: string) => s.trim();
  checks.push([name, v(name.value).length < 2 ? tx("Įrašyk vardą (bent 2 simboliai).", "Enter your name (at least 2 characters).") : '']);
  checks.push([email, !v(email.value) ? tx("Įrašyk el. pašto adresą.", "Enter your e-mail address.") : !EMAIL_RE.test(v(email.value)) ? tx("Patikrink el. pašto adresą, pvz., vardas@pastas.lt.", "Check your e-mail address, e.g. name@example.com.") : '']);
  checks.push([phone, v(phone.value) && !PHONE_RE.test(v(phone.value)) ? tx("Telefono numeris atrodo neteisingas.", "The phone number does not look right.") : '']);
  checks.push([comment, comment.required && v(comment.value).length < 3 ? tx("Parašyk savo klausimą.", "Write your question.") : '']);
  checks.push([consent, !consent.checked ? tx("Be sutikimo negalėsime atsakyti į užklausą.", "Without your consent we cannot reply to the request.") : '']);

  let firstInvalid: HTMLInputElement | null = null;
  for (const [el, msg] of checks) {
    const err = form.querySelector<HTMLElement>(`#${el.id}-err`);
    if (err) err.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    if (msg && !firstInvalid) firstInvalid = el;
  }
  if (focus) firstInvalid?.focus();
  return !firstInvalid;
}

function render(ctx: RegContext) {
  dialog.innerHTML = formTemplate(ctx);
  const form = $<HTMLFormElement>('[data-reg-form]', dialog);

  // Re-validate a field as soon as the user fixes it
  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.getAttribute('aria-invalid') === 'true') validate(form, false);
  });
  form.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.type === 'checkbox' && el.getAttribute('aria-invalid') === 'true') validate(form, false);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    const data = new FormData(form);
    if (String(data.get('_gotcha') ?? '')) return; // bot honeypot
    const d = describe(ctx);
    // "Tai mano pirmas apsilankymas" turns a regular registration into the same free-first-visit inquiry
    // as the Išbandyk nemokamai page, so the studio receives one consistent type whatever the entry point.
    const first = data.get('first') === '1';
    const payload: InquiryPayload = {
      type: first ? 'pirma nemokama treniruotė' : d.type,
      subject: first ? `${tx('Nemokama pirma treniruotė', 'Free first class')}: ${d.subject.replace(/^(Registracija|Booking): /, '')}` : d.subject,
      details: first ? `${tx('Pasiūlymas: pirma treniruotė nemokamai (0 €)', 'Offer: first class free (€0)')}\n${d.details}` : d.details,
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      phone: String(data.get('phone') ?? '').trim() || undefined,
      comment: String(data.get('comment') ?? '').trim() || undefined,
    };
    const btn = $<HTMLButtonElement>('[data-reg-submit]', form);
    btn.disabled = true;
    btn.textContent = tx("Siunčiama…", "Sending…");
    const result = await submitInquiry(payload);
    dialog.innerHTML = resultTemplate(result);
    dialog.querySelector<HTMLElement>('#reg-title')?.focus();
    dialog.querySelector('[data-reg-retry]')?.addEventListener('click', () => render(ctx));
    dialog.querySelector('[data-mail-open]')?.addEventListener('click', () => {
      const status = dialog.querySelector('[data-mail-status]');
      if (status) status.textContent = tx("Bandėme atidaryti el. pašto programą su paruoštu laišku. Jei ji neatsidarė, tavo įrenginyje gali nebūti nustatytos el. pašto programos. Svetainė nieko neišsiuntė.", "We tried to open your mail app with a prepared e-mail. If nothing opened, your device may not have a mail app set up. The website sent nothing.");
    });
  });

  // The form may already be replaced by a result view (fast submit), so look the field up defensively.
  requestAnimationFrame(() => dialog.querySelector<HTMLInputElement>('#reg-name')?.focus());
}

export function openRegistration(ctx: RegContext, trigger?: HTMLElement | null) {
  current = ctx;
  lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
  render(ctx);
  if (!dialog.open) dialog.showModal();
  document.documentElement.classList.add('is-locked');
}

export function initRegistration() {
  dialog = $<HTMLDialogElement>('[data-register]');
  dialog.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    // Close via button or by clicking the backdrop (the dialog element itself)
    if (t.closest('[data-reg-close]') || t === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    current = null;
    lastTrigger?.focus({ preventScroll: true });
  });
}

export const isRegistrationOpen = () => current !== null;
