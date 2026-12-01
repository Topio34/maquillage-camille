// Thème : seule préférence persistée, aucune donnée de formulaire.
const themeButton = document.querySelector('.theme-toggle');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  themeButton.title = theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème Rose taupe poudré';
}
applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('camille-guyon-theme', theme); } catch (_) { /* Préférence limitée à cette page. */ }
});

﻿// Navigation : amélioration progressive du menu visible sans JavaScript.
document.documentElement.classList.add('js');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const toggle = document.querySelector('.categories-toggle');
const categories = document.querySelector('#categories');
const desktopNavigation = matchMedia('(min-width:761px)');
function resetNavigation() {
  categories.hidden = desktopNavigation.matches;
  toggle.setAttribute('aria-expanded', 'false');
  setMenu(false);
}
resetNavigation();
desktopNavigation.addEventListener('change', resetNavigation);

function setMenu(open, restoreFocus = false) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('is-open', open);
  if (!open && restoreFocus) menu.focus();
}

function setCategories(open, restoreFocus = false) {
  toggle.setAttribute('aria-expanded', open);
  categories.hidden = desktopNavigation.matches ? !open : false;
  if (!open && restoreFocus) toggle.focus();
}

menu.addEventListener('click', () => {
  setMenu(menu.getAttribute('aria-expanded') !== 'true');
});
toggle.addEventListener('click', () => {
  setCategories(toggle.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (toggle.getAttribute('aria-expanded') === 'true') {
    setCategories(false, true);
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false, true);
  }
});
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    setMenu(false);
    setCategories(false);
  });
});

// Apparitions discrètes : contenu visible sans JS et mouvement réduit respecté.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  const targets = '.presentation,.section-heading,.card,.gallery,.contact,.editorial-row,.face-block,.portfolio-media,.event-story,.quiet-story';
  document.querySelectorAll(targets).forEach(element => {
    element.classList.add('reveal');
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add('pending');
      observer.observe(element);
    }
  });
}

// Contact : contrôle local uniquement ; aucun élément form, envoi ou stockage.
const validateButton = document.querySelector('#validate-contact');
if (validateButton) {
  const summary = document.querySelector('#validation-summary');
  const status = document.querySelector('#validation-status');
  const fields = [...document.querySelectorAll('.contact-form input,.contact-form select,.contact-form textarea')];
  validateButton.disabled = false;

  validateButton.addEventListener('click', () => {
    const errors = [];
    status.textContent = '';
    fields.forEach(field => {
      document.getElementById(field.id + '-error')?.remove();
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      let message = '';
      if (field.required && !field.value.trim()) {
        message = 'Renseignez ce champ obligatoire.';
      } else if (field.type === 'email' && field.value && !field.validity.valid) {
        message = 'Indiquez un courriel valide, par exemple nom@example.test.';
      } else if (field.validity.badInput) {
        message = 'Vérifiez la valeur saisie.';
      }
      if (message) {
        const error = document.createElement('p');
        error.className = 'field-error';
        error.id = field.id + '-error';
        error.textContent = message;
        field.after(error);
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', error.id);
        errors.push({ field, message });
      }
    });

    summary.replaceChildren();
    summary.hidden = !errors.length;
    if (errors.length) {
      const title = document.createElement('p');
      title.textContent = 'Vérifiez les champs suivants :';
      const list = document.createElement('ul');
      for (const { field, message } of errors) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + field.id;
        link.textContent = field.labels[0].textContent + ' : ' + message;
        link.addEventListener('click', () => field.focus());
        item.append(link);
        list.append(item);
      }
      summary.append(title, list);
      summary.focus();
    } else {
      status.textContent = 'Contrôle local terminé : les champs obligatoires sont valides. Aucun message n’a été envoyé ni enregistré.';
    }
  });

  fields.forEach(field => {
    field.addEventListener('input', () => { status.textContent = ''; });
  });
}

