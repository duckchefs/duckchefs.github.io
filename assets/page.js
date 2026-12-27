/* Общий скрипт отдельных страниц (политика, условия, поддержка): язык, тема, почта и даты.
   Сайт ничего не собирает и никуда не отправляет: выбор языка и темы хранится только в браузере человека. */

/* Настройки. Почта и даты вписаны и в сами страницы (их видно, даже если этот файл не загрузился) — менять вместе */
const CONFIG = {
  email: "duckchefs.support@gmail.com",  /* почта поддержки */
  policyDate: "2026-12-27",              /* дата вступления в силу политики (ГГГГ-ММ-ДД): поставить день публикации */
  termsDate: "2026-12-26"                /* дата вступления в силу условий использования */
};

/* Подписи шапки и подвала. Новый язык = ещё один блок здесь и ещё один <article lang="…"> на странице */
const UI = {
  en: { home: "DuckChefs — home page", back: "← Home", privacy: "Privacy Policy", terms: "Terms of Use", support: "Support", skip: "Skip to content", lang: "Language", theme: "Theme", light: "Light theme", dark: "Dark theme", locale: "en-US" },
  ru: { home: "DuckChefs — главная страница", back: "← На главную", privacy: "Политика конфиденциальности", terms: "Условия использования", support: "Поддержка", skip: "Перейти к содержимому", lang: "Язык", theme: "Тема", light: "Светлая тема", dark: "Тёмная тема", locale: "ru-RU" },
  tr: { home: "DuckChefs — ana sayfa", back: "← Ana sayfa", privacy: "Gizlilik Politikası", terms: "Kullanım Koşulları", support: "Destek", skip: "İçeriğe geç", lang: "Dil", theme: "Tema", light: "Açık tema", dark: "Koyu tema", locale: "tr-TR" }
};

const $$ = sel => [...document.querySelectorAll(sel)];
const root = document.documentElement;
const langs = $$("article[lang]").map(a => a.lang);  /* языки, на которых есть эта страница */

/* Язык: ?lang=… в адресе (так может открывать приложение) → выбранный на сайте → язык браузера → английский */
const asked = new URLSearchParams(location.search).get("lang");
function startLang() {
  let saved = null;
  try { saved = localStorage.getItem("dc-lang"); } catch (e) {}
  const browser = (navigator.language || "").slice(0, 2).toLowerCase();
  return [asked, saved, browser].find(l => langs.includes(l)) || "en";
}
function setLang(lang, remember) {
  const t = UI[lang];
  root.lang = lang;
  $$("article[lang]").forEach(a => { a.hidden = a.lang !== lang; });
  document.title = document.querySelector(`article[lang="${lang}"]`).dataset.title;
  $$("[data-ui]").forEach(e => { e.textContent = t[e.dataset.ui]; });
  $$("[data-ui-aria]").forEach(e => { e.setAttribute("aria-label", t[e.dataset.uiAria]); });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  $$("[data-date]").forEach(d => {
    d.dateTime = CONFIG[d.dataset.date];
    d.textContent = new Intl.DateTimeFormat(t.locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(CONFIG[d.dataset.date]));
  });
  if (remember) { try { localStorage.setItem("dc-lang", lang); } catch (e) {} }
}
/* Почта: ссылка mailto; если адрес не помещается в строку, он переносится только после «@» */
const [mailUser, mailDomain] = CONFIG.email.split("@");
$$("[data-email]").forEach(a => {
  a.href = "mailto:" + CONFIG.email;
  if (!a.classList.contains("btn")) a.replaceChildren(mailUser + "@", document.createElement("wbr"), mailDomain);
});
$$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang, true)));
setLang(startLang(), langs.includes(asked));  /* язык из ссылки запоминаем, чтобы и следующие страницы открылись на нём */

/* Тема: по умолчанию как в системе; выбор человека запоминается только в его браузере */
const systemDark = matchMedia("(prefers-color-scheme: dark)");
function shownTheme() { return root.dataset.theme || (systemDark.matches ? "dark" : "light"); }
function paintTheme() {
  $$("[data-theme-set]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeSet === shownTheme())));
}
$$("[data-theme-set]").forEach(b => b.addEventListener("click", () => {
  root.dataset.theme = b.dataset.themeSet;
  try { localStorage.setItem("dc-theme", b.dataset.themeSet); } catch (e) {}
  paintTheme();
}));
systemDark.addEventListener("change", paintTheme);
paintTheme();
