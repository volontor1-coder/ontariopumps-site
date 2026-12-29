// Ontario Pumps (ontariopumps.ca) — Interactive Catalog, Drawer & Service Request
document.addEventListener('DOMContentLoaded', () => {
  // Brand finder on the products page
  const brandPills = Array.from(document.querySelectorAll('.brand-filter-pill'));
  const brandCards = Array.from(document.querySelectorAll('.brand-card'));
  brandPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.brandFilter || 'all';
      brandPills.forEach((p) => p.classList.toggle('active', p === pill));
      brandCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.brandCategory === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  document.querySelectorAll('[data-brand-request]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const brand = link.getAttribute('data-brand-request') || '';
      const pump = link.getAttribute('data-select-pump') || '';
      const select = document.getElementById('pumpType');
      const details = document.getElementById('reqDetails');
      if (select && pump) select.value = pump;
      if (details && brand) details.value = brand;
      const card = document.getElementById('request-service') || document.getElementById('pumpServiceForm');
      if (card) {
        e.preventDefault();
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 1. Mobile drawer toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    const toggleDrawer = (forceClose = false) => {
      const open = forceClose ? false : !drawer.classList.contains('open');
      drawer.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', () => toggleDrawer());
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => toggleDrawer(true));
    });
  }


  // Services dropdown (desktop) + mobile Services submenu
  const servicesDrop = document.getElementById('servicesDropdown');
  const servicesBtn = document.getElementById('servicesBtn');
  if (servicesDrop && servicesBtn) {
    const setOpen = (open) => {
      servicesDrop.classList.toggle('open', open);
      servicesBtn.setAttribute('aria-expanded', String(open));
    };
    servicesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!servicesDrop.classList.contains('open'));
    });
    servicesDrop.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => {
      if (!servicesDrop.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
    // close services dropdown on scroll so it does not hang over page content
    window.addEventListener('scroll', () => setOpen(false), { passive: true });
  }

  const mobileServicesBtn = document.getElementById('mobileServicesBtn');
  const mobileServicesList = document.getElementById('mobileServicesList');
  if (mobileServicesBtn && mobileServicesList) {
    mobileServicesBtn.addEventListener('click', () => {
      const open = mobileServicesList.hasAttribute('hidden');
      if (open) mobileServicesList.removeAttribute('hidden');
      else mobileServicesList.setAttribute('hidden', '');
      mobileServicesBtn.setAttribute('aria-expanded', String(open));
      const caret = mobileServicesBtn.querySelector('.mobile-services-caret');
      if (caret) caret.textContent = open ? '−' : '+';
    });
  }

  // 2. Interactive Pump Catalog filter pills + live brand/size search
  const pills = Array.from(document.querySelectorAll('.filter-pill'));
  const cards = Array.from(document.querySelectorAll('.pump-card'));
  const searchInput = document.getElementById('catalogSearch');
  const countEl = document.getElementById('catalogCount');
  let activeCategory = 'all';

  const applyCatalogFilter = () => {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const cat = card.dataset.category || '';
      const text = card.textContent.toLowerCase();
      const matchCat = activeCategory === 'all' || cat === activeCategory;
      const matchQuery = !q || text.includes(q);
      const show = matchCat && matchQuery;
      card.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });
    if (countEl) {
      countEl.textContent = `Showing ${visible} of ${cards.length} pump systems`;
    }
  };

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeCategory = pill.dataset.filter || 'all';
      pills.forEach((p) => p.classList.toggle('active', p === pill));
      applyCatalogFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyCatalogFilter);
  }

  // 3. Pre-select pump category in service form when clicking card CTA
  const pumpSelect = document.getElementById('pumpType');
  document.querySelectorAll('[data-select-pump]').forEach((link) => {
    link.addEventListener('click', () => {
      const val = link.getAttribute('data-select-pump');
      if (pumpSelect && val) {
        pumpSelect.value = val;
      }
      // Ensure all cards are visible if user jumped from a filtered view
    });
  });

  // 4. Service request form handler -> FormSubmit (static hosting)
  const form = document.getElementById('pumpServiceForm');
  const statusEl = document.getElementById('formStatus');
  if (form && statusEl) {
    const submitBtn = form.querySelector('[type="submit"]');
    const originalBtn = submitBtn ? submitBtn.textContent : '';

    const setStatus = (kind, message) => {
      statusEl.className = 'form-status ' + kind;
      statusEl.replaceChildren();
      const text = document.createElement('span');
      text.textContent = message;
      statusEl.appendChild(text);
    };

    const addMailtoFallback = (subject, body) => {
      statusEl.appendChild(document.createTextNode(' '));
      const link = document.createElement('a');
      link.href = 'mailto:info@ontariopumps.ca?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      link.textContent = 'Email info@ontariopumps.ca';
      link.style.textDecoration = 'underline';
      statusEl.appendChild(link);
      statusEl.appendChild(document.createTextNode(' or call 647-474-1490.'));
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (form.elements.namedItem('name')?.value || '').trim();
      const phone = (form.elements.namedItem('phone')?.value || '').trim();
      const city = (form.elements.namedItem('city')?.value || '').trim();
      const pumpType = (form.elements.namedItem('pumpType')?.value || '').trim();
      const details = (form.elements.namedItem('details')?.value || '').trim();
      const email = (form.elements.namedItem('email')?.value || '').trim();
      const honeypot = (form.elements.namedItem('company_website')?.value || '').trim();

      if (!name || !phone || !city || !pumpType) {
        setStatus('error', 'Please complete your name, phone number, Ontario city, and pump category.');
        return;
      }

      const subject = '[Volontor Pump Services] Service Request — ' + pumpType + ' (' + city + ')';
      const body =
        'Source: Volontor Pump Services (ontariopumps.ca)\n' +
        'Contact Name: ' + name + '\n' +
        'Phone: ' + phone + '\n' +
        'Email: ' + (email || 'Not provided') + '\n' +
        'City: ' + city + ', Ontario\n' +
        'Pump Category: ' + pumpType + '\n' +
        'Details: ' + (details || 'Not specified') + '\n';

      const data = {
        name: name,
        phone: phone,
        city: city,
        pumpType: pumpType,
        details: details,
        email: email,
        _subject: 'New Volontor Pump Services Request',
        _captcha: 'false',
        _template: 'table',
        _honey: honeypot,
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending request...';
      }
      setStatus('', 'Sending your request...');

      try {
        const res = await fetch('https://formsubmit.co/ajax/info@ontariopumps.ca', {
          method: 'POST',
          body: JSON.stringify(data),
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });
        let payload = null;
        try {
          payload = await res.json();
        } catch (parseErr) {
          payload = null;
        }
        const sent = payload && (payload.success === true || payload.success === 'true');
        if (res.ok && sent) {
          setStatus('success', 'Your service request was sent to Volontor Pump Services. We will follow up to book the visit. For immediate help, call 647-474-1490.');
          try {
            document.dispatchEvent(new CustomEvent('ontariopumps:lead-success'));
          } catch (analyticsError) {}
          form.reset();
        } else {
          setStatus('error', 'We could not send the request from this page.');
          addMailtoFallback(subject, body);
        }
      } catch (err) {
        setStatus('error', 'We could not send the request from this page.');
        addMailtoFallback(subject, body);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtn;
        }
      }
    });
  }
});
