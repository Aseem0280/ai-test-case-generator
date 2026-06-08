// Content Script - AI Test Case Generator
// Scrapes page elements and captures selected text

(function () {
  let lastSelectedText = '';

  document.addEventListener('mouseup', () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim()) lastSelectedText = sel.toString().trim();
  });

  function scrapePage() {
    const data = {
      url: window.location.href,
      title: document.title,
      pageType: detectPageType(),
      headings: [],
      inputs: [],
      buttons: [],
      links: [],
      labels: [],
      errorMessages: [],
      forms: [],
    };

    // Headings
    document.querySelectorAll('h1, h2, h3').forEach(el => {
      const text = el.innerText?.trim();
      if (text && text.length < 200) data.headings.push(text);
    });

    // Forms
    document.querySelectorAll('form').forEach((form, i) => {
      const formData = {
        id: form.id || form.name || `form-${i}`,
        action: form.action || '',
        method: form.method || 'get',
        fields: []
      };
      form.querySelectorAll('input, select, textarea').forEach(field => {
        if (['hidden', 'submit'].includes(field.type)) return;
        formData.fields.push({
          type: field.type || field.tagName.toLowerCase(),
          name: field.name || field.id || '',
          placeholder: field.placeholder || '',
          label: getLabel(field),
          required: field.required,
          pattern: field.pattern || '',
          minLength: field.minLength > 0 ? field.minLength : null,
          maxLength: field.maxLength > 0 ? field.maxLength : null,
        });
      });
      if (formData.fields.length > 0) data.forms.push(formData);
    });

    // All inputs
    document.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach(el => {
      const entry = {
        type: el.type || el.tagName.toLowerCase(),
        name: el.name || el.id || el.placeholder || '',
        placeholder: el.placeholder || '',
        label: getLabel(el),
        required: el.required,
        pattern: el.pattern || '',
        minLength: el.minLength > 0 ? el.minLength : null,
        maxLength: el.maxLength > 0 ? el.maxLength : null,
        ariaLabel: el.getAttribute('aria-label') || '',
      };
      if (entry.name || entry.placeholder || entry.label) data.inputs.push(entry);
    });

    // Buttons
    document.querySelectorAll('button, input[type="submit"], input[type="button"], [role="button"]').forEach(el => {
      const text = el.innerText?.trim() || el.value?.trim() || el.getAttribute('aria-label') || '';
      if (text && text.length < 100) data.buttons.push(text);
    });

    // Labels
    document.querySelectorAll('label').forEach(el => {
      const text = el.innerText?.trim();
      if (text && text.length < 100) data.labels.push(text);
    });

    // Links
    document.querySelectorAll('a[href]').forEach(el => {
      const text = el.innerText?.trim();
      if (text && text.length < 80 && text.length > 2) data.links.push(text);
    });

    // Error / validation messages
    document.querySelectorAll('[class*="error"], [class*="invalid"], [class*="validation"], [role="alert"]').forEach(el => {
      const text = el.innerText?.trim();
      if (text && text.length < 200) data.errorMessages.push(text);
    });

    // Deduplicate & limit
    data.headings = [...new Set(data.headings)].slice(0, 10);
    data.buttons = [...new Set(data.buttons)].slice(0, 15);
    data.labels = [...new Set(data.labels)].slice(0, 20);
    data.links = [...new Set(data.links)].slice(0, 15);
    data.errorMessages = [...new Set(data.errorMessages)].slice(0, 5);
    data.inputs = data.inputs.slice(0, 20);

    return data;
  }

  function getLabel(field) {
    if (field.id) {
      const label = document.querySelector(`label[for="${field.id}"]`);
      if (label) return label.innerText?.trim() || '';
    }
    const parent = field.closest('label');
    if (parent) return parent.innerText?.trim() || '';
    return field.getAttribute('aria-label') || field.getAttribute('aria-labelledby') || '';
  }

  function detectPageType() {
    const url = window.location.href.toLowerCase();
    const title = document.title.toLowerCase();
    if (url.includes('login') || url.includes('signin') || title.includes('login') || title.includes('sign in')) return 'Login Page';
    if (url.includes('register') || url.includes('signup') || title.includes('register') || title.includes('sign up')) return 'Registration Page';
    if (url.includes('checkout') || url.includes('payment')) return 'Checkout / Payment Page';
    if (url.includes('profile') || url.includes('account')) return 'Profile / Account Page';
    if (url.includes('search') || title.includes('search')) return 'Search Page';
    if (url.includes('dashboard')) return 'Dashboard';
    if (url.includes('admin')) return 'Admin Page';
    if (url.includes('contact') || title.includes('contact')) return 'Contact Form';
    if (document.querySelectorAll('form').length > 0) return 'Form Page';
    return 'Web Page';
  }

  function buildRequirementFromPage(pageData) {
    let req = `Page Type: ${pageData.pageType}\nURL: ${pageData.url}\nTitle: ${pageData.title}\n\n`;

    if (pageData.headings.length) {
      req += `Page Headings: ${pageData.headings.join(' | ')}\n\n`;
    }

    if (pageData.forms.length) {
      req += `Forms detected:\n`;
      pageData.forms.forEach(form => {
        req += `  Form "${form.id}" (${form.method.toUpperCase()}):\n`;
        form.fields.forEach(f => {
          const name = f.label || f.placeholder || f.name;
          req += `    - ${name} (type: ${f.type}${f.required ? ', required' : ''}${f.minLength ? `, min: ${f.minLength}` : ''}${f.maxLength ? `, max: ${f.maxLength}` : ''}${f.pattern ? `, pattern: ${f.pattern}` : ''})\n`;
        });
      });
      req += '\n';
    }

    if (pageData.inputs.length) {
      req += `Input fields found:\n`;
      pageData.inputs.forEach(i => {
        const name = i.label || i.placeholder || i.name || i.ariaLabel;
        if (name) req += `  - ${name} (${i.type}${i.required ? ', required' : ''})\n`;
      });
      req += '\n';
    }

    if (pageData.buttons.length) {
      req += `Buttons / Actions: ${pageData.buttons.join(', ')}\n\n`;
    }

    if (pageData.links.length) {
      req += `Navigation links: ${pageData.links.slice(0, 8).join(', ')}\n\n`;
    }

    if (pageData.errorMessages.length) {
      req += `Validation messages found: ${pageData.errorMessages.join(', ')}\n\n`;
    }

    req += `Generate comprehensive test cases covering all UI elements, form validations, user interactions, error handling, and edge cases for this page.`;
    return req;
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_PAGE_CONTEXT') {
      sendResponse({
        selectedText: lastSelectedText || window.getSelection()?.toString()?.trim() || '',
        url: window.location.href,
        title: document.title,
      });
      return true;
    }

    if (message.type === 'SCRAPE_PAGE') {
      try {
        const pageData = scrapePage();
        const requirement = buildRequirementFromPage(pageData);
        sendResponse({ success: true, pageData, requirement });
      } catch (e) {
        sendResponse({ success: false, error: e.message });
      }
      return true;
    }
  });
})();
