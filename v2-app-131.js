(() => {
  'use strict';
  if (['#index', '#weather', '#feed'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  // Display mode is independent of the current category or project route.
  window.PORTFOLIO_DISPLAY_MODE = location.hash === '#feed' ? 'feed' : 'weather';
  function syncHomeLinks() {
    document.querySelectorAll('a[data-home-link]').forEach(link => { link.href = location.pathname + location.search; });
  }
  window.setPortfolioDisplayMode = next => {
    if (!['feed', 'weather'].includes(next)) return;
    window.PORTFOLIO_DISPLAY_MODE = next;
    syncHomeLinks();
    if (['', '#feed', '#weather'].includes(location.hash) && location.hash !== '#' + next) location.hash = next;
    window.dispatchEvent(new CustomEvent('displaymodechange', {detail: {mode: next}}));
  };
  window.addEventListener('hashchange', () => {
    const next = location.hash === '#feed' ? 'feed' : location.hash === '#weather' ? 'weather' : null;
    if (next && next !== window.PORTFOLIO_DISPLAY_MODE) {
      window.PORTFOLIO_DISPLAY_MODE = next;
      window.dispatchEvent(new CustomEvent('displaymodechange', {detail: {mode: next}}));
    }
    syncHomeLinks();
  });
  syncHomeLinks();
  const data = window.PORTFOLIO;
  const siteName = 'TOMGALLE.COM';
  const navigation = document.querySelector('#navigation');
  const content = document.querySelector('#content');
  const main = document.querySelector('main');
  const menuToggle = document.querySelector('#menu-toggle');
  const menuClose = document.querySelector('#menu-close');
  const sidebar = document.querySelector('#sidebar');
  const mobile = matchMedia('(max-width: 600px)');
  let stopFeedScroll = () => {};
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const mobileCategoryTitle = element('h1', 'mobile-category-title');
  const mobileProjectBack = element('a', 'mobile-project-back', 'Back ←');
  mobileProjectBack.setAttribute('aria-label', 'Back to category');
  mobileProjectBack.hidden = true;
  mobileProjectBack.addEventListener('click', event => {
    if (mobile.matches && document.querySelector('.mobile-header').classList.contains('has-info')) {
      event.preventDefault(); setMenu(true);
    }
  });
  document.querySelector('.mobile-header').append(mobileCategoryTitle, mobileProjectBack);
  function projectLabel(tag, className, project) {
    const node = element(tag, className);
    const commissioned = data.categories.find(category => category.id === 'commissioned-work')?.projects.some(item => item.id === project.id);
    const parts = commissioned && project.title.match(/^(.+?)\s*[•~]\s*(.+)$/);
    if (parts) node.append(element('strong', 'commissioned-brand', parts[1]), element('span', 'commissioned-title-rest', ' • ' + parts[2]));
    else node.textContent = project.title;
    return node;
  }
  const feedLink = element('a', 'feed-link');
  feedLink.href = '#feed';
  feedLink.setAttribute('aria-label', 'Feed');
  const feedBadge = element('img', 'feed-badge');
  feedBadge.src = 'assets/branding/feed-green-blue-purple-v9.gif';
  feedBadge.alt = 'Feed';
  feedBadge.width = 320;
  feedBadge.height = 160;
  const feedPicture = element('picture');
  const feedStill = element('source');
  feedStill.media = '(prefers-reduced-motion: reduce)';
  feedStill.srcset = 'assets/branding/feed-star-purple-sharpened-v6.png';
  feedPicture.append(feedStill, feedBadge);
  feedLink.append(feedPicture);
  const feedTools = element('div', 'feed-tools');
  const yinYang = element('img', 'yin-yang-icon');
  yinYang.src = 'assets/icons/yin-yang-original.gif';
  yinYang.alt = '';
  yinYang.setAttribute('aria-hidden', 'true');
  yinYang.width = 500;
  yinYang.height = 500;
  feedTools.append(feedLink, yinYang);
  navigation.append(feedTools);
  const returnToFeed = event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (mobile.matches && event.currentTarget.closest('.mobile-header') && ['#weather','#feed'].includes(location.hash)) { setMenu(true); return; }
    const home = '#index';
    if (!location.hash || location.hash === home) render();
    else location.hash = home.slice(1);
  };
  feedLink.addEventListener('click', returnToFeed);
  document.querySelectorAll('a[data-home-link]')
    .forEach(link => link.addEventListener('click', returnToFeed));
  const spinningIcons = [...document.querySelectorAll('.brand-yin-yang')];
  const spinningLettering = [...document.querySelectorAll('.brand-circle text, .brand-circle .brand-lettering')];
  const reducedLogoMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let requestedLogoPause = null;
  let spinDirection = 1;
  let spinAngle = 0;
  let spinLastTime = null;
  let spinFrame = null;
  function animateLogo(time) {
    const elapsed = spinLastTime === null ? 0 : Math.min(time - spinLastTime, 100);
    spinLastTime = time;
    if (!document.hidden) {
      spinAngle = (spinAngle + elapsed * 360 / 45000 * spinDirection) % 360;
      spinningIcons.forEach(icon => icon.setAttribute('transform', `rotate(${spinAngle} 150 150)`));
      spinningLettering.forEach(text => text.setAttribute('transform', `rotate(${-spinAngle} 150 150)`));
    }
    spinFrame = requestAnimationFrame(animateLogo);
  }
  function updateLogoMotion() {
    if (spinFrame !== null) cancelAnimationFrame(spinFrame);
    spinFrame = null;
    spinLastTime = null;
    if (!(requestedLogoPause ?? reducedLogoMotion.matches)) spinFrame = requestAnimationFrame(animateLogo);
  }
  reducedLogoMotion.addEventListener('change', () => { requestedLogoPause = null; updateLogoMotion(); });
  window.addEventListener('portfolio-motionchange', event => {
    if (typeof event.detail?.paused !== 'boolean') return;
    requestedLogoPause = event.detail.paused;
    updateLogoMotion();
  });
  updateLogoMotion();
  document.querySelectorAll('a[data-home-link]')
    .forEach(link => link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      spinDirection *= -1;
    }));
  const groups = new Map();
  const menuSections = new Map();
  data.categories.filter(category => category.id !== 'feed').forEach(category => {
    const section = element('section', 'nav-group');
    const categoryNames = {'objects-sculptures':'Objects & Sculptures','website-apps':'Digital Work','visual-work':'Visual Work','performance':'Performance','client-work':'Client Work','commissioned-work':'Commissioned Work'};
    const toggle = element('h2', 'category-toggle', (categoryNames[category.id] || category.title) + ' ↓');
    toggle.style.setProperty('text-decoration', 'none', 'important');
    toggle.style.setProperty('transition', 'none', 'important');
    const list = element('ul', 'project-list');
    list.id = `list-${category.id}`;
    list.hidden = false;
    category.projects.filter(project => !project.hidden).forEach(project => {
      const item = element('li');
      const link = projectLabel('a', '', project);
      link.href = `#${category.id}/${project.id}`;
      const label = element('span', 'index-project-copy');
      const title = element('span', 'index-project-title');
      title.append(...link.childNodes);
      if (project.id === 'what-if-we-kissed-at-the-intersection-of-art-technology') {
        title.replaceChildren(document.createTextNode('What if we kissed at the '),document.createElement('br'),document.createTextNode('intersection of Art & Technology?'));
      }
      if (["corp-gear", "crucified-fidget-spinner", "iphone-geta", "drake-weather", "sad-tweets", "punch-a-monet", "mood-chat", "call-trump", "twofourtysixpm", "organic-iphone-cases", "seen", "vr-hug", "desktops", "charging-shoe-laces", "hotline-bling-turrell-remix", "body-tech", "touch-interfaces", "macbook-selfie-stick", "netflix-chill-airbnb-room", "tinder-vr", "oil-water-do-not-mix", "iq-font", "let-it-ring", "talking-tree", "car-dance-party", "gift-a-stranger", "pc-liquid-cooled-nike-deluxe-og", "goodbye-unfollower", "maily-app"].includes(project.id)) {
        const badge=element('img','index-viral-badge');badge.src='media/icons/viral-hit.svg';badge.alt='Viral hit';badge.width=64;badge.height=20;title.append(document.createTextNode(' '),badge);
      }
      label.append(title, element('span', 'index-project-description', window.V2_SUMMARIES?.[project.id] || ''));
      const arrow = element('span', 'index-project-arrow'); arrow.setAttribute('aria-hidden', 'true');
      link.append(label, arrow);

      const cover = project.cover || project.images?.[0];
      if (cover) {
        const thumb = element('img', 'index-thumbnail');
        thumb.src = cover.src; thumb.alt = ''; thumb.width = cover.width; thumb.height = cover.height;
        thumb.loading = 'lazy'; thumb.decoding = 'async';
        link.append(thumb);
      }
      item.append(link);
      list.append(item);
    });
    section.append(toggle, list);
    menuSections.set(category.id, section);
    groups.set(category.id, {toggle, list});
  });
  const defaultMenuOrder = [...menuSections.keys(), 'bio', 'press'];
  const menuOrder = [...new Set([...(data.menuOrder || []), ...defaultMenuOrder])];
  let infoMenu = null;
  menuOrder.forEach(id => {
    if ((data.hiddenMenuItems || []).includes(id)) return;
    if (menuSections.has(id)) {
      navigation.append(menuSections.get(id));
      infoMenu = null;
    } else if (['bio', 'press'].includes(id)) {
      if (!infoMenu) {
        infoMenu = element('div', 'info-menu');
        const separator = element('div', 'menu-separator', '~');
        separator.setAttribute('aria-hidden', 'true');
        infoMenu.append(separator); navigation.append(infoMenu);
      }
      const link = element('a', 'info-link', id === 'bio' ? 'Info' : 'Press');
      link.href = `#${id}`; infoMenu.append(link);
    }
  });
  const v2InfoMenu = navigation.querySelector('.info-menu');
  if (v2InfoMenu) navigation.prepend(v2InfoMenu);
  const photoDetailFilters = element('div');
  photoDetailFilters.setAttribute('aria-hidden', 'true');
  photoDetailFilters.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  photoDetailFilters.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;pointer-events:none"><defs><filter id="photo-detail-1430386" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" kernelMatrix="0 -0.07 0 -0.07 1.28 -0.07 0 -0.07 0" divisor="1" edgeMode="duplicate" preserveAlpha="true"/></filter></defs></svg>';
  document.body.append(photoDetailFilters);
  function giphyMessageExamples(stickers) {
    const examples = element('div', 'giphy-message-examples');
    examples.setAttribute('aria-label', 'Illustrative iMessage conversations using the original animated stickers');
    const conversations = [
      {name: 'Sam', kind: 'seen', index: 0, label: 'Seen', messages: [
        ['in', 'You around?'], ['out', 'Are you still coming tonight?'], ['out', 'Hello?']
      ]},
      {name: 'Jules', kind: 'fomo', index: 3, label: 'Thank you for the FOMO', messages: [
        ['out', 'How was your night?'], ['in', 'So good. Everyone came over.'], ['out', 'Everyone?']
      ]},
      {name: 'Alex', kind: 'rip', index: 19, label: 'RIP this convo', messages: [
        ['in', 'Hey, how are you?'], ['out', 'Good, you?'], ['in', 'good']
      ]},
      {name: 'Morgan', kind: 'screenshotted', index: 2, label: 'Screenshotted', messages: [
        ['in', 'Can I tell you a secret?'], ['out', 'Of course.'], ['in', 'Don’t screenshot this.']
      ]},
      {name: 'Jamie', kind: 'pray', index: 1, label: 'Pray for Reply', messages: [
        ['out', 'Hey, how was your day?'], ['out', 'Want to get dinner this week?'], ['out', 'Friday?']
      ]},
      {name: 'Taylor', kind: 'depressed', index: 24, label: 'Depressed Message', messages: [
        ['out', 'Want to hang out tonight?'], ['in', 'Can’t. Maybe next week?'], ['out', 'Yeah, sure.']
      ]}
    ];
    conversations.forEach(conversation => {
      const source = stickers[conversation.index]?.querySelector('img');
      if (!source) return;
      const card = element('figure', 'giphy-chat-example giphy-chat-' + conversation.kind);
      card.setAttribute('aria-label', conversation.label + ': example conversation');
      const app = element('div', 'giphy-chat-app');
      const toolbar = element('div', 'giphy-chat-toolbar');
      const back = element('span', 'giphy-chat-back', '‹');
      back.setAttribute('aria-hidden', 'true');
      const info = element('span', 'giphy-chat-info', 'i');
      info.setAttribute('aria-hidden', 'true');
      toolbar.append(back, element('span', 'giphy-chat-contact', conversation.name), info);
      const transcript = element('div', 'giphy-chat-transcript');
      transcript.append(element('p', 'giphy-chat-time', 'Today 9:41 AM'));
      let sticker;
      conversation.messages.forEach(([direction, message], index) => {
        const row = element('div', 'giphy-chat-row giphy-chat-' + direction);
        const attachment = element('div', 'giphy-chat-attachment');
        attachment.append(element('p', 'giphy-chat-bubble', message));
        if (index === conversation.messages.length - 1) {
          sticker = element('img', 'giphy-chat-sticker');
          sticker.src = source.getAttribute('src');
          sticker.width = 480; sticker.height = 480;
          sticker.alt = conversation.label + ' animated sticker attached to this message';
          sticker.decoding = 'async';
          attachment.append(sticker);
        }
        row.append(attachment); transcript.append(row);
      });
      const composer = element('div', 'giphy-chat-composer');
      composer.setAttribute('aria-hidden', 'true');
      composer.append(element('span', 'giphy-chat-camera'), element('span', 'giphy-chat-app-icon', 'Ⓐ'), element('span', 'giphy-chat-input', 'iMessage'));
      app.append(toolbar, transcript, composer);
      const caption = element('figcaption', 'giphy-chat-caption');
      const replay = element('button', 'giphy-chat-replay', 'Replay');
      replay.type = 'button';
      replay.setAttribute('aria-label', 'Replay ' + conversation.label + ' sticker placement');
      replay.addEventListener('click', () => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        sticker.getAnimations().forEach(animation => animation.cancel());
        sticker.animate([
          {transform: 'translateY(95px) scale(.45) rotate(0deg)', opacity: .25},
          {transform: getComputedStyle(sticker).transform, opacity: 1}
        ], {duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)'});
      });
      caption.append(replay);
      card.append(app, caption); examples.append(card);
    });
    return examples;
  }

  function image(asset, index, alt = '', thumbnail = false) {
    const figure = element('figure');
    const img = element('img', 'artwork');
    img.src = asset.src;
    if (asset.src.includes('7615513e2629548c-')) { img.style.filter = 'url(#photo-detail-1430386)'; img.dataset.photoEnhancement = 'light-sharpen'; }
    if (asset.src.includes('abf813a49ec07d5f-')) { img.style.filter = 'contrast(1.10) saturate(1.03) url(#photo-detail-1430386)'; img.dataset.photoEnhancement = 'tunica-contrast-sharpen'; }
    if (asset.srcset) {
      img.srcset = asset.srcset;
      img.sizes = thumbnail
        ? '(max-width: 520px) calc(100vw - 36px), (max-width: 760px) calc((100vw - 60px) / 2), (max-width: 1050px) calc((100vw - 337px) / 2), (max-width: 1448px) calc((100vw - 372px) / 2), 538px'
        : '(max-width: 760px) calc(100vw - 36px), (max-width: 1050px) calc(100vw - 313px), (max-width: 1448px) calc(100vw - 348px), 1100px';
    }
    img.width = asset.width;
    img.height = asset.height;
    img.alt = alt;
    img.decoding = 'async';
    img.loading = index < 2 ? 'eager' : 'lazy';
    if (index === 0) img.fetchPriority = 'high';
    figure.append(img);
    return figure;
  }
  function staticPressCoverage(body, {allFeatured = false, featuredCount = 3} = {}) {
    const sources = [...body.querySelectorAll('a')];
    const featureCount = allFeatured ? sources.length : featuredCount;
    const featured = element('div', 'press-featured-list');
    const secondary = element('div', 'press-outlets press-coverage-secondary');
    secondary.setAttribute('aria-label', 'More press coverage');
    const logos = window.PRESS_LOGOS || {};
    function articleLink(className, source, text) {
      const info = window.PRESS_ARCHIVE?.[source.getAttribute('href')] || window.PRESS_ARCHIVE?.[source.href];
      if ((info?.projectAudit || (allFeatured && info?.personalAudit)) && !info.originalAvailable && !info.archiveVerified) return element('span', className, text);
      const a = element('a', className, text);
      a.href = info?.main || source.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      return a;
    }
    function archiveLinks(info) {
      const links = element('span', 'press-preserved-links');
      if (info.projectAudit || (allFeatured && info.personalAudit)) {
        const entries = [{label:'Original', url:info.originalAvailable ? info.original : null}, ...(info.archiveVerified ? [{label:'Web archive',url:info.archive}] : []), ...(info.pdf ? [{label:info.pdfLabel || 'PDF',url:info.pdf}] : [])];
        entries.forEach(({label,url},index) => {
          if (index) { const separator=element('span','press-source-separator','/'); separator.setAttribute('aria-hidden','true'); links.append(separator); }
          if (!url) { const unavailable=element('del','press-source-unavailable',label); unavailable.title='Original unavailable'; links.append(unavailable); }
          else { const link=element('a','',label); link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; links.append(link); }
        });
        return links;
      }
      [[info.originalIsPublication ? 'Publication' : 'Original', info.original], ['PDF', info.pdf]].filter(([, url]) => Boolean(url)).forEach(([label, url], index) => {
        if (index) { const separator = element('span', 'press-source-separator', '/'); separator.setAttribute('aria-hidden', 'true'); links.append(separator); }
        const a = element('a', '', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; links.append(a);
      });
      return links;
    }
    sources.forEach((source, index) => {
      const preservation = window.PRESS_ARCHIVE?.[source.getAttribute('href')] || window.PRESS_ARCHIVE?.[source.href];
      const host = new URL(preservation?.original || source.href).hostname.replace(/^www\./, '');
      const previous = source.previousElementSibling;
      const labelText = source.textContent.replace(/\s+/g, ' ').trim();
      const prefix = labelText.match(/^(.{2,40}?)\s+[-–—:]\s+(.+)$/);
      const redirectedHost = window.PRESS_REDIRECTS?.[source.href] ? new URL(window.PRESS_REDIRECTS[source.href]).hostname.replace(/^www\./, '') : host;
      const outletLabel = previous?.tagName === 'STRONG' ? previous.textContent.replace(/\s*[-–—·]\s*$/, '').trim() : prefix?.[1];
      const labelBrand = outletLabel ? logos['label:' + outletLabel.toLowerCase().replace(/[^a-z0-9]/g, '')] : null;
      const brand = (allFeatured && labelBrand) || logos[redirectedHost] || labelBrand;
      const outlet = previous?.tagName === 'STRONG'
        ? previous.textContent.replace(/\s*[-–—·]\s*$/, '').trim() : (brand?.name || prefix?.[1] || host);
      const headline = preservation?.previewHeadline || (previous?.tagName !== 'STRONG' && prefix ? prefix[2] : labelText);
      const headlineText = preservation?.previewIsDescription ? headline : '“' + headline + '”';
      const entry = element(index < featureCount ? 'article' : 'div', index < featureCount ? 'press-feature' : 'press-outlet press-logo-only');
      const mark = articleLink('press-wordmark-link', source);
      mark.setAttribute('aria-label', outlet + ' · ' + headline);
      if (brand) {
        const img = document.createElement('img');
        img.className = 'press-wordmark' + (brand.white ? ' press-white-original' : '');
        img.src = 'assets/icons/press/wordmarks/' + brand.file;
        img.alt = outlet; img.loading = 'eager';
        img.style.setProperty('--wordmark-width', (brand.width || 112) + 'px');
        if (allFeatured) {
          const fitMark = () => {
            if (!img.naturalWidth || !img.naturalHeight) return;
            const scale=Math.min(Math.min(brand.width || 112,140)/img.naturalWidth,36/img.naturalHeight);
            img.style.width=`${img.naturalWidth*scale}px`;
            img.style.height=`${img.naturalHeight*scale}px`;
          };
          img.addEventListener('load',fitMark);
          if (img.complete) fitMark();
        }
        mark.append(img);
      } else mark.textContent = outlet;
      entry.append(mark);
      if (index < featureCount) {
        const headlineLink = articleLink('press-feature-headline', source, headlineText);
        if (preservation) {
          const copy = element('div', 'press-feature-copy');
          copy.append(headlineLink, archiveLinks(preservation));
          entry.append(copy);
        } else entry.append(headlineLink);
        featured.append(entry);
      } else {
        const popup = element('div', 'press-outlet-popup');
        popup.id = 'corp-press-headline-' + index;
        popup.setAttribute('role', 'tooltip'); popup.setAttribute('aria-label', outlet);
        popup.append(element('span', 'press-outlet-headline', headlineText));
        if (preservation) popup.append(archiveLinks(preservation));
        mark.setAttribute('aria-describedby', popup.id);
        mark.setAttribute('aria-expanded', 'false');
        if (mark.tagName !== 'A') {
          mark.tabIndex = 0; mark.setAttribute('role', 'button');
          mark.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); positionPopup(); entry.classList.toggle('is-open'); mark.setAttribute('aria-expanded', String(entry.classList.contains('is-open'))); }
          });
        }
        mark.addEventListener('click', event => {
          if (innerWidth <= 760 || matchMedia('(hover: none)').matches) {
            if (entry.classList.contains('is-open')) {
              if (mark.tagName !== 'A') { entry.classList.remove('is-open'); mark.setAttribute('aria-expanded', 'false'); }
              return;
            }
            event.preventDefault();
            const show = true;
            secondary.querySelectorAll('.is-open').forEach(item => {
              item.classList.remove('is-open'); item.querySelector('.press-wordmark-link')?.setAttribute('aria-expanded', 'false');
            });
            entry.classList.toggle('is-open', show); mark.setAttribute('aria-expanded', String(show));
          }
        });
        const positionPopup = () => {
          const r = entry.getBoundingClientRect(); const width = Math.min(320, innerWidth - 32);
          const left = Math.max(16, Math.min(r.left + r.width / 2 - width / 2, innerWidth - width - 16));
          popup.style.width = width + 'px'; popup.style.left = (left - r.left) + 'px';
          popup.style.setProperty('--balloon-tail', (r.left + r.width / 2 - left) + 'px');
        };
        entry.addEventListener('mouseenter', positionPopup); entry.addEventListener('focusin', positionPopup); entry.addEventListener('touchstart', positionPopup, {passive: true});
        entry.append(popup); secondary.append(entry);
      }
    });
    body.replaceChildren(featured, ...(allFeatured ? [] : [secondary]));
    body.classList.add('press-outlet-body', 'press-coverage');
  }
  function compactAwards(body, showDetails = true) {
    const original = body.cloneNode(true);
    const source = body.innerHTML.replace(/<br\s*\/?\s*>/gi, '\n').replace(/<\/p>/gi, '\n');
    const decoded = document.createElement('div'); decoded.innerHTML = source;
    const groups = new Map();
    for (const raw of decoded.textContent.split('\n').map(s => s.trim()).filter(Boolean)) {
      const year = raw.match(/\b(?:19|20)\d{2}\b/)?.[0] || '';
      let name = raw.split(/\s*\/\s*|\s+[-~]\s+/)[0].replace(/\b(?:19|20)\d{2}\b/g, '').trim();
      if (/webby/i.test(raw)) name = 'Webby Awards';
      if (/lovie/i.test(raw)) name = 'Lovie Awards';
      if (/^clio/i.test(name)) name = 'Clio Awards';
      if (/Featured in.*Game Changers/i.test(raw)) {
        const bookLink = [...original.querySelectorAll('a')].find(link => /Game Changers/.test(link.textContent));
        groups.set(name.toLowerCase() + year, {name, year, bookLink, book: true});
        continue;
      }
      const match = raw.match(/Grand Prix|Wood Pencil|Graphite Pencil|Yellow Pencil|Black Pencil|White Pencil|Gold|Silver|Bronze|Shortlist|Finalist|Merit|Honoree|Nominee|In\s*book|In\s*Book|Webby Winner|Epica Award/i);
      if (!match) continue;
      let rank = match[0].toLowerCase();
      rank = rank === 'webby winner' || rank === 'epica award' ? 'Winner' : /^in\s*book$/.test(rank) ? 'In Book' : rank.replace(/\b\w/g, c => c.toUpperCase());
      const key = name.toLowerCase() + year;
      if (!groups.has(key)) groups.set(key, {name, year, ranks: new Map(), links: []});
      const g = groups.get(key); g.ranks.set(rank, (g.ranks.get(rank) || 0) + 1);
    }
    if (!groups.size) return;
    const list = element('div', 'compact-awards');
    const rankOrder = ['Grand Prix', 'Winner', 'Gold', 'Silver', 'Bronze', 'Black Pencil', 'Yellow Pencil', 'White Pencil', 'Graphite Pencil', 'Wood Pencil', 'Honoree', 'Nominee', 'In Book', 'Merit', 'Finalist', 'Shortlist'];
    for (const g of groups.values()) {
      const row = element('div', 'award-summary-row');
      const label = element('span', 'award-body-year', g.name + (g.year ? ' ' + g.year : ''));
      row.append(label);
      const results = element('span', 'award-results');
      if (g.book) {
        const recognition = g.bookLink ? g.bookLink.cloneNode(true) : element('span', '', 'Game Changers');
        recognition.textContent = 'Game Changers · Taschen';
        results.append(recognition); row.append(results); list.append(row);
        continue;
      }
      [...g.ranks].sort((a,b) => rankOrder.indexOf(a[0]) - rankOrder.indexOf(b[0])).forEach(([rank,count]) => {
        const result = element('span', 'award-result');
        const icon = element('span', 'award-medal award-medal-' + rank.toLowerCase().replace(/\s+/g,'-'));
        icon.setAttribute('aria-hidden', 'true'); icon.textContent = rank === 'Grand Prix' || rank === 'Winner' ? '★' : '●';
        result.append(icon, document.createTextNode((count > 1 ? count + ' ' : '') + rank)); results.append(result);
      });
      row.append(results); list.append(row);
    }
    const details = element('details', 'award-details');
    details.append(element('summary', '', 'Full award details'), original);
    body.replaceChildren(list, ...(showDetails ? [details] : [])); body.classList.add('compact-awards-body');
  }

  function pressOutletPrototype(body, useIcons = false) {
    if (useIcons) return staticPressCoverage(body);
    const links = [...body.querySelectorAll('a')];
    if (!links.length) return;
    const row = element('div', 'press-outlets');
    const iconRow = element('div', 'press-outlets press-icon-row');
    const iconSources = [
      ['vice.com', 'vice.png'], ['konbini.com', 'konbini.png'],
      ['exame.com', 'exame.svg'], ['monopol-magazin.de', 'monopol.png'],
      ['boredpanda.com', 'boredpanda.png']
    ];
    links.forEach((source, index) => {
      const previous = source.previousElementSibling;
      const outlet = previous?.tagName === 'STRONG'
        ? previous.textContent.replace(/\s*[-–—·]\s*$/, '').trim()
        : (source.textContent.match(/^(.+?)\s+[-–—:]\s+/)?.[1] || new URL(source.href).hostname.replace(/^www\./, ''));
      const iconSource = useIcons && iconSources.find(([host]) => new URL(source.href).hostname.replace(/^www\./, '') === host);
      const entry = element('div', 'press-outlet');
      const mark = element('a', 'press-outlet-mark', outlet);
      if (iconSource) {
        entry.classList.add('press-outlet-icon');
        mark.classList.add('press-icon-link');
        mark.replaceChildren();
        const icon = document.createElement('img');
        icon.src = 'assets/icons/press/' + iconSource[1];
        icon.alt = outlet; icon.width = 64; icon.height = 64;
        icon.className = 'press-logo'; icon.loading = 'eager';
        icon.style.animationDelay = (-index * 2.7) + 's';
        mark.append(icon);
      }
      mark.href = source.href; mark.target = '_blank'; mark.rel = 'noopener noreferrer';
      mark.setAttribute('aria-label', outlet + ' · ' + headline);
      const popup = element('div', 'press-outlet-popup');
      popup.id = 'press-outlet-' + index;
      const headline = element('span', 'press-outlet-headline', source.textContent);
      const open = element('a', 'press-outlet-open', 'Open article ↗');
      open.href = source.href; open.target = '_blank'; open.rel = 'noopener noreferrer';
      popup.append(headline, open); mark.setAttribute('aria-describedby', popup.id);
      mark.addEventListener('click', event => {
        if (innerWidth <= 760 || matchMedia('(hover: none)').matches) {
          event.preventDefault();
          const show = !entry.classList.contains('is-open');
          row.querySelectorAll('.is-open').forEach(item => item.classList.remove('is-open'));
          entry.classList.toggle('is-open', show);
        }
      });
      entry.append(mark, popup);
      if (!iconSource && index < links.length - 1) {
        const separator = element('span', 'press-outlet-separator', '~');
        separator.setAttribute('aria-hidden', 'true'); entry.append(separator);
      }
      (iconSource ? iconRow : row).append(entry);
    });
    row.querySelector('.press-outlet:last-child .press-outlet-separator')?.remove();
    body.replaceChildren(...(iconRow.children.length ? [iconRow, row] : [row])); body.classList.add('press-outlet-body');
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.press-outlets')) document.querySelectorAll('.press-outlet.is-open').forEach(entry => entry.classList.remove('is-open'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') document.querySelectorAll('.press-outlet.is-open').forEach(entry => entry.classList.remove('is-open'));
  });
  const textColumnSources = new WeakMap();
  const pressMarkInkBounds = new Map();
  function equalizeProjectSectionSpacing() {
    const header = content.querySelector('.project-positioned-text');
    const media = content.querySelector('.project-media');
    if (!header || !media) return;
    header.querySelectorAll('[data-section-tail]').forEach(node => {
      node.removeAttribute('data-section-tail');
      node.style.removeProperty('--section-tail-space');
    });
    const measuringContext = document.createElement('canvas').getContext('2d');
    function paintedTextBounds(text, rect) {
      const style = getComputedStyle(text.parentElement);
      measuringContext.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      // A Range rectangle includes the font's unused ascent/descent. Find the
      // actual text on this wrapped line, then measure its painted letter edges.
      const character = document.createRange();
      function lineTop(index) {
        character.setStart(text, index); character.setEnd(text, index + 1);
        return character.getBoundingClientRect().top;
      }
      function firstAtOrBelow(top) {
        let lo = 0, hi = text.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (lineTop(mid) < top) lo = mid + 1; else hi = mid;
        }
        return lo;
      }
      const start = firstAtOrBelow(rect.top - .5);
      const end = firstAtOrBelow(rect.top + .5);
      const line = text.textContent.slice(start, end).trim();
      if (!line) return null;
      const metrics = measuringContext.measureText(line);
      const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * .2;
      const baseline = rect.bottom - descent;
      let bottom = baseline + metrics.actualBoundingBoxDescent;
      if (style.textDecorationLine.includes('underline')) {
        const offset = parseFloat(style.textUnderlineOffset) || 1;
        const thickness = parseFloat(style.textDecorationThickness) || 1;
        bottom = Math.max(bottom, baseline + offset + thickness);
      }
      return {top: baseline - metrics.actualBoundingBoxAscent, bottom};
    }
    function paintedImageBounds(image, rect) {
      if (!image.classList.contains('press-wordmark') || !image.naturalWidth || !image.naturalHeight) return rect;
      const blackened = getComputedStyle(image).filter.includes('brightness(0)');
      const key = image.currentSrc + ':' + blackened;
      if (!pressMarkInkBounds.has(key)) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
          const context = canvas.getContext('2d', {willReadFrequently: true});
          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
          let top = canvas.height, bottom = -1;
          for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
            const i = (y * canvas.width + x) * 4;
            if (pixels[i + 3] > 32 && (blackened || Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) < 200)) {
              top = Math.min(top, y); bottom = y; break;
            }
          }
          pressMarkInkBounds.set(key, bottom >= top ? {top, bottom:bottom + 1} : null);
        } catch { return rect; }
      }
      const ink = pressMarkInkBounds.get(key);
      if (!ink) return rect;
      const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const offset = (rect.height - image.naturalHeight * scale) / 2;
      return {top:rect.top + offset + ink.top * scale, bottom:rect.top + offset + ink.bottom * scale};
    }
    function visibleBounds(root, fullWidth = false) {
      // A paired row can extend below its left-hand description. Measure the
      // description edge people actually compare with the next section title.
      if (!fullWidth && root.classList.contains('project-text-band') && getComputedStyle(root).gridTemplateColumns.split(' ').length > 1) {
        const left = root.firstElementChild;
        if (left?.children.length && !left.querySelector('.project-introduction:not(:has(.project-description))') &&
            root.getBoundingClientRect().bottom - left.getBoundingClientRect().bottom <= 48) root = left;
      }
      const rectangles = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let text;
      while ((text = walker.nextNode())) {
        if (!text.textContent.trim() || text.parentElement.closest('.press-outlet-popup') ||
            (text.parentElement.closest('details:not([open])') && !text.parentElement.closest('summary'))) continue;
        const style = getComputedStyle(text.parentElement);
        if (style.visibility === 'hidden' || style.display === 'none') continue;
        const range = document.createRange(); range.selectNodeContents(text);
        const lines = [...range.getClientRects()].filter(r => r.width && r.height);
        // Only the first and last lines can define this node's outer bounds.
        for (const rect of [lines[0], lines[lines.length - 1]]) {
          if (!rect) continue;
          const painted = paintedTextBounds(text, rect);
          if (painted) rectangles.push(painted);
        }
      }
      root.querySelectorAll('img').forEach(image => {
        if (image.closest('.press-outlet-popup')) return;
        const rect = image.getBoundingClientRect();
        if (rect.width && rect.height) rectangles.push(paintedImageBounds(image, rect));
      });
      if (!rectangles.length) return root.getBoundingClientRect();
      return {top: Math.min(...rectangles.map(r => r.top)), bottom: Math.max(...rectangles.map(r => r.bottom))};
    }
    const groups = [...header.querySelectorAll('.project-text-column')]
      .map(column => [...column.children]).filter(nodes => nodes.length > 1);
    header.querySelectorAll('.project-text-band').forEach(band => {
      if (getComputedStyle(band).gridTemplateColumns.split(' ').length === 1) {
        const columns = [...band.children].filter(column => column.children.length);
        if (columns.length > 1) groups.push(columns);
      }
    });
    groups.push([...header.children, media]);
    const bounds = (node, next) => node === media ? media.getBoundingClientRect() : visibleBounds(node, next === media);
    let target = parseFloat(getComputedStyle(header).getPropertyValue('--visible-section-gap')) || 30;
    // Match the visible text/image edges to one shared target. A taller paired
    // column must not enlarge every other gap on the project.
    // Signed margins can remove excess whitespace as well as add missing space.
    for (let pass = 0; pass < 3; pass++) {
      for (const nodes of groups) for (let i = 1; i < nodes.length; i++) {
        const previous = nodes[i - 1];
        const gap = bounds(nodes[i]).top - bounds(previous, nodes[i]).bottom;
        if (Math.abs(gap - target) > .25) {
          const extra = parseFloat(previous.style.getPropertyValue('--section-tail-space')) || 0;
          previous.dataset.sectionTail = '';
          previous.style.setProperty('--section-tail-space', (extra + target - gap) + 'px');
        }
      }
    }
    if (['netflix-chill-airbnb-room', 'body-tech'].includes(header.closest('.project')?.dataset.projectId)) {
      media.querySelectorAll('.project-media-divider').forEach(divider => {
        divider.style.marginTop = '0px'; divider.style.marginBottom = '0px';
        for (let pass = 0; pass < 2; pass++) {
          const previous = divider.previousElementSibling, next = divider.nextElementSibling;
          if (previous) {
            const gap = visibleBounds(divider).top - visibleBounds(previous, true).bottom;
            divider.style.marginTop = ((parseFloat(divider.style.marginTop) || 0) + target - gap) + 'px';
          }
          if (next) {
            const gap = visibleBounds(next, true).top - visibleBounds(divider).bottom;
            divider.style.marginBottom = ((parseFloat(divider.style.marginBottom) || 0) + target - gap) + 'px';
          }
        }
      });
    }
    header.dataset.visibleSectionGap = target.toFixed(2);
  }
  function alignTextColumns() {
    content.querySelectorAll('.project-description.project-text-two-columns, .project-text-two-columns > .notes-body').forEach(body => {
      if (body.classList.contains('press-outlet-body')) return;
      let source = textColumnSources.get(body);
      if (!source) {
        source = document.createElement('div');
        source.innerHTML = body.innerHTML;
        textColumnSources.set(body, source);
      }
      if (!matchMedia('(min-width: 1281px)').matches) {
        body.replaceChildren(...[...source.childNodes].map(node => node.cloneNode(true)));
        body.classList.remove('aligned-text-flow');
        return;
      }
      body.classList.add('aligned-text-flow');
      const left = element('div', 'aligned-text-column');
      const right = element('div', 'aligned-text-column');
      body.replaceChildren(left, right);
      // Prefer existing line/paragraph boundaries to keep press entries intact.
      let cuts = [...source.querySelectorAll('br')].map(node => [node.parentNode, [...node.parentNode.childNodes].indexOf(node) + 1]);
      if (!cuts.length && source.children.length > 1) {
        cuts = [...source.childNodes].slice(0, -1).map((node, index) => [source, index + 1]);
      }
      if (!cuts.length) {
        const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          for (const match of node.textContent.matchAll(/\s+/g)) {
            cuts.push([node, match.index + match[0].length]);
          }
        }
      }
      function split(index) {
        const [node, offset] = cuts[index];
        const before = document.createRange(); before.selectNodeContents(source); before.setEnd(node, offset);
        const after = document.createRange(); after.selectNodeContents(source); after.setStart(node, offset);
        left.replaceChildren(before.cloneContents()); right.replaceChildren(after.cloneContents());
        return left.getBoundingClientRect().height - right.getBoundingClientRect().height;
      }
      if (!cuts.length) {left.innerHTML = source.innerHTML; return;}
      let low = 0, high = cuts.length - 1, best = 0, difference = Infinity;
      while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        const delta = split(middle);
        if (Math.abs(delta) < difference) {best = middle; difference = Math.abs(delta);}
        if (delta < 0) low = middle + 1; else high = middle - 1;
      }
      split(best);
    });
    equalizeProjectSectionSpacing();
  }
  let columnResizeFrame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(columnResizeFrame);
    columnResizeFrame = requestAnimationFrame(alignTextColumns);
  });
  function selectGroup(categoryId) {
    groups.forEach((group, id) => {
      const active = id === categoryId;
      group.list.hidden = false;
      group.toggle.removeAttribute('aria-expanded');
      group.toggle.removeAttribute('aria-controls');
      group.toggle.dataset.active = String(active);
    });
  }
  function categoryOverview(category) {
    const overview = element('section', 'category-overview');
    overview.setAttribute('aria-label', category.title);
    const mobileHeading = element('header', 'category-mobile-heading');
    const back = element('button', 'category-mobile-back', 'Back ←');
    back.type = 'button'; back.setAttribute('aria-label', 'Back to menu');
    back.onclick = () => menuToggle.click();
    mobileHeading.append(back);
    overview.append(mobileHeading);
    const grid = element('div', 'project-grid');
    const shownProjects = category.projects.filter(project => !project.hidden);
    if (category.id === 'website-apps') {
      const meme = shownProjects.findIndex(project => project.id === 'memelordz');
      const tweet = shownProjects.findIndex(project => project.id === 'super-important-tweet');
      if (meme >= 0 && tweet >= 0) [shownProjects[meme], shownProjects[tweet]] = [shownProjects[tweet], shownProjects[meme]];
    }
    shownProjects.forEach((project, index) => {
      const card = element('a', 'project-card');
      card.href = `#${category.id}/${project.id}`;
      const cover = project.cover || project.images[0];
      if (cover) {
        const preview = image(cover, index, '', true);
        if (project.id === 'memelordz') {
          preview.classList.add('memelordz-cover');
          const logo = element('span', 'memelordz-cover-logo', 'Meme Lordz');
          logo.setAttribute('aria-hidden', 'true');
          preview.append(logo);
        }
        card.append(preview);
      } else {
        const preview = element('div', 'project-card-fallback');
        if (project.videos[0]?.local) {
          const player = element('video');
          player.src = project.videos[0].local;
          player.preload = 'metadata';
          player.muted = true;
          player.playsInline = true;
          preview.append(player);
        } else {
          preview.append(element('span', '', 'View project'));
        }
        card.append(preview);
      }
      const fileTitle = projectLabel('span', 'project-card-title', project);
      if (project.id === 'what-if-we-kissed-at-the-intersection-of-art-technology') {
        const parts = project.title.split(' intersection ');
        fileTitle.replaceChildren(element('span', 'project-file-title-line', parts[0] + ' '), element('span', 'project-file-title-line', 'intersection ' + parts[1]));
      }
      if (["corp-gear", "crucified-fidget-spinner", "iphone-geta", "drake-weather", "sad-tweets", "punch-a-monet", "mood-chat", "call-trump", "twofourtysixpm", "organic-iphone-cases", "seen", "vr-hug", "desktops", "charging-shoe-laces", "hotline-bling-turrell-remix", "body-tech", "touch-interfaces", "macbook-selfie-stick", "netflix-chill-airbnb-room", "tinder-vr", "oil-water-do-not-mix", "iq-font", "let-it-ring", "talking-tree", "car-dance-party", "gift-a-stranger", "pc-liquid-cooled-nike-deluxe-og", "goodbye-unfollower", "maily-app"].includes(project.id)) {
        fileTitle.classList.add('has-project-badges');
        if (fileTitle.querySelector('.commissioned-brand')) fileTitle.classList.add('has-commissioned-viral');
        const name = element('span', 'project-file-name');
        name.append(...fileTitle.childNodes);
        const annotations = element('span', 'project-file-annotations');
        name.append(annotations); fileTitle.replaceChildren(name);
        const badge = document.createElement('img');
        badge.className = 'project-viral-badge';
        badge.src = 'media/icons/viral-hit.svg'; badge.alt = 'Viral hit';
        badge.width = 96; badge.height = 30;
        annotations.append(badge);
      }
      card.append(fileTitle);
      grid.append(card);
    });
    overview.append(grid);
    return overview;
  }
  function video(source, projectTitle, {nativeEmbed = false} = {}) {
    const figure = element('figure', 'project-video');
    const shell = element('div', 'video-shell');
    const caption = element('p', 'video-link');
    const watch = element('a', '', source.url && !source.direct ? `Watch on ${source.provider}` : 'Open video');
    watch.href = source.url || source.local;
    watch.target = '_blank';
    watch.rel = 'noopener noreferrer';
    caption.append(watch);
    function embed(autoplay = false) {
      const iframe = element('iframe');
      iframe.title = `${projectTitle} — ${source.provider} video`;
      const url = new URL(source.embed);
      if (url.pathname === '/embed/BNygNzCt8vI') url.hostname = 'www.youtube.com';
      // Explicitly pass a referrer: YouTube requires it to identify embedded players.
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.loading = autoplay ? 'eager' : 'lazy';
      if (autoplay) url.searchParams.set('autoplay', '1');
      url.searchParams.set('playsinline', '1');
      if (source.provider === 'YouTube') url.searchParams.set('rel', '0');
      if (source.provider === 'Vimeo') url.searchParams.set('dnt', '1');
      iframe.src = url.href;
      iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope';
      iframe.allowFullscreen = true;
      shell.replaceChildren(iframe);
    }
    if (nativeEmbed && source.embed) {
      embed();
    } else if (source.local || source.direct) {
      const player = element('video', 'local-video');
      player.controls = true;
      player.playsInline = true;
      player.preload = 'metadata';
      player.src = source.local || source.direct;
      if (source.poster) player.poster = source.poster.src;
      player.setAttribute('aria-label', `${projectTitle} video`);
      // Local movies retain their own proportions, including portrait footage.
      shell.classList.add('native-video-shell');
      player.addEventListener('loadedmetadata', () => {
        if (player.videoWidth && player.videoHeight) {
          shell.style.aspectRatio = `${player.videoWidth} / ${player.videoHeight}`;
        }
      });
      player.addEventListener('error', () => {
        if (source.embed) embed();
        else {
          const message = element('p', 'video-error', 'This video could not load. Try opening the video directly.');
          message.setAttribute('role', 'status');
          shell.replaceChildren(message);
        }
      }, {once: true});
      shell.append(player);
    } else if (source.poster) {
      const play = element('button', 'play-video video-poster');
      play.type = 'button';
      play.setAttribute('aria-label', `Play ${projectTitle} video on ${source.provider}`);
      const poster = element('img', 'video-poster-image');
      poster.src = source.poster.src;
      if (source.poster.srcset) poster.srcset = source.poster.srcset;
      poster.sizes = '(max-width: 760px) 100vw, 85vw';
      if (source.url?.includes('Hit65mcA4wk')) poster.sizes = '(max-width: 760px) 100vw, 85vw';
      poster.alt = '';
      poster.loading = 'lazy';
      poster.decoding = 'async';
      const control = element('span', 'poster-play');
      control.setAttribute('aria-hidden', 'true');
      control.append(element('span', 'play-icon'));
      play.append(poster, control);
      play.addEventListener('click', () => embed(true));
      poster.addEventListener('error', () => embed(), {once: true});
      shell.append(play);
    } else embed();
    figure.append(shell, caption);
    return figure;
  }
  function setMenu(open, returnFocus = false) {
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    if (mobile.matches) main.inert = open;
    if (open) menuClose.focus();
    else if (returnFocus) menuToggle.focus();
  }
  menuToggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menuClose.addEventListener('click', () => setMenu(false, true));
  document.addEventListener('keydown', event => {
    if (!document.body.classList.contains('menu-open')) return;
    if (event.key === 'Escape') { setMenu(false, true); return; }
    if (event.key === 'Tab') {
      const controls = [...sidebar.querySelectorAll('a, button')].filter(node => node.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  mobile.addEventListener('change', () => { setMenu(false); main.inert = false; const id = location.hash.slice(1).split('/')[0]; selectGroup(groups.has(id) ? id : null); document.querySelector('.mobile-header>a[data-home-link]').setAttribute('aria-label', mobile.matches && ['weather','feed'].includes(id) ? 'Open menu' : 'TOMGALLE.COM · Home'); });
  function shuffledFeed() {
    const assets = [...data.feed];
    for (let index = assets.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [assets[index], assets[randomIndex]] = [assets[randomIndex], assets[index]];
    }
    return assets;
  }
  function startFeedScroll() {
    const control = element('button', 'feed-scroll-control');
    control.type = 'button';
    let enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pauseUntil = performance.now() + 1000;
    let position = window.scrollY;
    let previousTime = performance.now();
    let frame;
    const updateControl = () => {
      control.textContent = enabled ? 'Pause scroll' : 'Resume scroll';
      control.setAttribute('aria-label', enabled ? 'Pause automatic scrolling' : 'Resume automatic scrolling');
      control.setAttribute('aria-pressed', String(!enabled));
      control.title = control.getAttribute('aria-label');
    };
    control.addEventListener('click', () => {
      enabled = !enabled;
      if (enabled && window.scrollY >= document.documentElement.scrollHeight - innerHeight - 1) {
        window.scrollTo(0, 0); main.scrollTop = 0;
      }
      position = window.scrollY;
      pauseUntil = performance.now() + 300;
      updateControl();
    });
    updateControl();
    const dock = document.querySelector('.weather-dock');
    if (dock) dock.insertBefore(control, dock.querySelector('.weather-hd-badge'));
    else content.append(control);
    const interaction = () => { pauseUntil = performance.now() + 4000; };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    events.forEach(event => window.addEventListener(event, interaction, {passive: true}));
    function tick(now) {
      const elapsed = Math.min((now - previousTime) / 1000, 0.1);
      previousTime = now;
      if (!enabled || now < pauseUntil || document.hidden || document.body.classList.contains('menu-open')) {
        position = window.scrollY;
      } else {
        const bottom = Math.max(0, document.documentElement.scrollHeight - innerHeight);
        position = Math.min(position + 12 * elapsed, bottom);
        window.scrollTo(0, position);
        if (bottom > 0 && position >= bottom) {
          enabled = false;
          updateControl();
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(event => window.removeEventListener(event, interaction));
      control.remove();
    };
  }
  function render() {
    if (['#index', '#feed', '#weather'].includes(location.hash)) { history.replaceState(null, '', location.pathname + location.search); }
    const route = location.hash.slice(1) || 'index';
    document.body.classList.toggle('v2-home', route === 'index');
    if (route === 'main') { main.focus(); return; }
    stopFeedScroll();
    stopFeedScroll = () => {};
    const [categoryId, projectId] = route.split('/');
    const category = data.categories.find(c => c.id === categoryId);
    const project = category?.projects.find(p => p.id === projectId);
    const categoryPage = !!category && category.id !== 'feed' && !projectId;
    // V2 has a single work wall; legacy category URLs belong to the phone layout only.
    if(categoryPage){history.replaceState(null,'',location.pathname+location.search);render();return;}
    document.querySelector('.mobile-header>a[data-home-link]').setAttribute('aria-label', mobile.matches && ['weather','feed'].includes(route) ? 'Open menu' : 'TOMGALLE.COM · Home');
    document.querySelector('.mobile-header').classList.toggle('has-category', categoryPage);
    document.querySelector('.mobile-header').classList.toggle('has-project', !!project);
    document.querySelector('.mobile-header').classList.toggle('has-info', route === 'bio' || route === 'press' || route === 'drop-image');
    const infoPage = route === 'bio' || route === 'press' || route === 'drop-image';
    mobileProjectBack.hidden = !project && !infoPage;
    mobileProjectBack.setAttribute('aria-label', infoPage ? 'Back to menu' : 'Back to category');
    if (project) mobileProjectBack.href = '#' + category.id;
    else if (infoPage) mobileProjectBack.href = '#' + window.PORTFOLIO_DISPLAY_MODE;
    mobileCategoryTitle.hidden = !categoryPage;
    mobileCategoryTitle.textContent = categoryPage ? category.title : '';
    navigation.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'));
    const selected = [...navigation.querySelectorAll('a')].find(a => a.hash === `#${route}`);
    if (selected) selected.setAttribute('aria-current', 'page');
    const focusContent = content.contains(document.activeElement);
    content.replaceChildren();
    if (route === 'index') {
      document.title = 'TOMGALLE.COM';
      selectGroup(null);
    } else if (route === 'drop-image') {
      document.title = 'Drop me an image · TOMGALLE.COM';
      selectGroup(null);
      const page = element('section', 'info-page image-drop-page');
      page.setAttribute('data-image-drop-mount', '');
      content.append(page);
      window.dispatchEvent(new CustomEvent('image-drop-render', {detail: {mount: page}}));
    } else if (route === 'bio' || route === 'press') {
      const title = route === 'bio' ? 'Bio' : 'Press';
      document.title = `${title} — ${siteName}`;
      selectGroup(null);
      const page = element('section', 'info-page');
      if(route==='bio')page.classList.add('v2-bio-page');
      if (route === 'bio' && !/^<p><strong>(?:BIO|Short Bio)<\/strong><\/p>/.test(data.pages?.bio || '')) page.append(element('h1', 'project-title', title));
      if (route === 'bio' && data.pages?.bio) {
        const bio = element('div', 'project-description bio-copy');
        bio.innerHTML = data.pages.bio;
        const bioLabels = new Set(['BIO', 'Short Bio', 'Selected Exhibitions', 'Selected Clients', 'Awards']);
        bio.querySelectorAll(':scope > p').forEach(paragraph => {
          const label = paragraph.textContent.trim();
          if (paragraph.children.length === 1 && paragraph.firstElementChild.tagName === 'STRONG' && bioLabels.has(label)) {
            paragraph.replaceWith(element(['BIO', 'Short Bio'].includes(label) ? 'h1' : 'h2', 'project-notes-heading bio-section-heading', label));
          }
        });
        page.classList.add('personal-bio');
        page.append(bio);
      }
      if (route === 'press' && data.pages?.press) {
        const links = element('div', 'project-description press-links');
        links.innerHTML = data.pages.press;
        page.classList.add('personal-press');
        staticPressCoverage(links, {allFeatured: true});
        page.append(element('h1', 'press-heading', 'PRESS'), links);
        if (data.talks?.length) {
          const talks = element('section', 'personal-talks');
          talks.id = 'personal-talks';
          const heading = element('h2', 'talks-heading', 'SELECTED TALKS'); talks.append(heading);
          const list = element('div', 'talks-list');
          data.talks.forEach(talk => {
            const item = element('article', 'talk-entry');
            const lead = element('div', 'talk-lead');
            const event = element('h3', 'talk-event');
            const primary = talk.links?.[0];
            if (primary) {
              const link = element('a', '', talk.event);
              link.href=primary.url;link.target='_blank';link.rel='noopener noreferrer';
              event.append(link);
            } else event.textContent=talk.event;
            lead.append(event);item.append(lead);
            if (talk.image) {
              const figure = element('figure', 'talk-photo'); const img = element('img');
              img.src=talk.image;img.alt=talk.imageAlt;img.loading='lazy';img.decoding='async';
              const frame = element('div', 'talk-photo-frame');
              if (talk.imageCrop === 'offf-wordmark') frame.classList.add('talk-photo-frame--offf-wordmark');
              if (talk.imagePosition) img.style.objectPosition = talk.imagePosition;
              const photoSource=talk.links?.[1]?.url || talk.photoSource || primary?.url;
              if (photoSource) {
                const photoLink=element('a','talk-photo-link');photoLink.href=photoSource;
                photoLink.target='_blank';photoLink.rel='noopener noreferrer';photoLink.append(img);frame.append(photoLink);
              } else frame.append(img);
              figure.append(frame);
              if (talk.credit) {
                const caption=element('figcaption');
                const credit=element(talk.photoSource ? 'a' : 'span','',talk.credit);
                if (talk.photoSource) {credit.href=talk.photoSource;credit.target='_blank';credit.rel='noopener noreferrer'}
                caption.append(credit);figure.append(caption);
              }
              item.append(figure);
            }
            const summary = element('p', 'talk-summary');
            summary.append(element('span', 'talk-title', talk.title));
            summary.append(element('span', 'talk-meta', `${talk.date} · ${talk.location}`));
            lead.append(summary);
            item.append(element('p', 'talk-description', talk.detail));
            list.append(item);
          });
          talks.append(list);page.append(talks);
        }
      }
      content.append(page);
    } else if (category && category.id !== 'feed' && !projectId) {
      document.title = `${category.title} — ${siteName}`;
      selectGroup(category.id);
      groups.get(category.id).toggle.setAttribute('aria-current', 'page');
      content.append(categoryOverview(category));
    } else if (route === 'weather') {
      document.title = 'Weather · TOMGALLE.COM';
      selectGroup(null);
      const scene = element('div', 'rain-feed-mount');scene.setAttribute('aria-label','3D image rain');content.append(scene);
    } else if (route === 'feed' || !project) {
      document.title = siteName;
      selectGroup(null);
      feedLink.setAttribute('aria-current', 'page');
      const feed = element('div', 'feed');
      feed.setAttribute('aria-label', 'Visual feed');
      shuffledFeed().forEach((asset,index)=>feed.append(image(asset,index,`Visual work by Tom Galle, image ${index+1}`)));
      content.append(feed);
    } else {
      document.title = `${project.title} — ${siteName}`;
      selectGroup(category.id);
      const article = element('article', 'project');
      article.dataset.projectId = project.id;
      article.dataset.layout = ['wide', 'medium', 'normal'].includes(project.layout) ? project.layout : 'two-columns';
      const header = element('div', 'project-header');
      header.classList.add('project-positioned-text');
      const positions = {description: 'left', details: 'right', links: project.pressPosition || 'left', shows: 'left', awards: 'right', ...project.textPositions};
      let textColumns = null;
      function placeText(block, key) {
        const position = positions[key];
        if (position === 'full' || position === 'columns' || position === 'press-columns') {
          if (position === 'columns' || position === 'press-columns') block.classList.add('project-text-two-columns');
          block.classList.add('project-text-full'); header.append(block); textColumns = null;
        } else {
          if (!textColumns) {
            const band = element('div', 'project-text-band');
            textColumns = [element('div', 'project-text-column'), element('div', 'project-text-column')];
            band.append(...textColumns); header.append(band);
          }
          textColumns[position === 'right' ? 1 : 0].append(block);
        }
      }
      const introduction = element('section', 'project-introduction');
      introduction.append(projectLabel('h1', 'project-title', project));
      if (project.description.trim()) {
        const description = element('div', 'project-description notes-body');
        description.innerHTML = project.description; introduction.append(description);
      }
      placeText(introduction, 'description');
      [
        ['details', 'Details & Credits', project.details || ''],
        ['links', 'Press & Links', project.links ?? project.notes ?? ''],
        ['shows', 'Shows', project.shows || ''],
        ['awards', 'Awards', project.awards || '']
      ].forEach(([key, label, html]) => {
        if (!html.trim()) return;
        if (['comic-sans-destroyer', 'gift-a-stranger'].includes(project.id) && key === 'links') textColumns = null;
        const section = element('section', 'project-notes' + (key === 'links' ? ' project-press' : ''));
        section.append(element('h2', 'project-notes-heading', label));
        const notes = element('div', 'notes-body'); notes.innerHTML = html;
        if (key === 'shows') {
          section.classList.add('project-shows');
          notes.querySelectorAll('p').forEach(paragraph => {
            let leading = true;
            [...paragraph.childNodes].forEach(node => {
              if (node.nodeName === 'BR') { leading = true; return; }
              if (!leading || !node.textContent.trim()) return;
              if (node.nodeType === Node.ELEMENT_NODE) {
                node.classList.add('show-title'); leading = false;
              } else {
                const boundary = node.textContent.indexOf('~');
                const title = boundary >= 0 ? node.textContent.slice(0,boundary).trimEnd() : node.textContent.trimEnd();
                const italic = element('em','show-title',title);
                node.replaceWith(italic,document.createTextNode(node.textContent.slice(title.length)));
                leading = false;
              }
            });
          });
        }

        if (key === 'links') {
          const isDrake = ['drake-weather', 'sad-tweets', 'mood-chat', 'punch-a-monet', 'super-important-tweet', 'call-trump', 'bieber-art-map'].includes(project.id);
          staticPressCoverage(notes, {featuredCount: project.id === 'netflix-chill-airbnb-room' ? 6 : ['iq-font', 'gift-a-stranger'].includes(project.id) ? 5 : ['comic-sans-destroyer', 'body-tech', 'macbook-selfie-stick', 'devon-ss17-presentation'].includes(project.id) ? 4 : project.id === 'maily-app' ? 6 : isDrake ? (['sad-tweets', 'punch-a-monet'].includes(project.id) ? 4 : ['mood-chat', 'super-important-tweet', 'call-trump', 'bieber-art-map'].includes(project.id) ? 3 : 6) : 3});
          if (isDrake) notes.classList.add('drake-press');
        }
        if (key === 'awards') { compactAwards(notes, project.id !== 'push-for-ultrabook'); notes.querySelector('details')?.addEventListener('toggle', () => requestAnimationFrame(equalizeProjectSectionSpacing)); }
        section.append(notes);
        if (key === 'awards' && ['talking-tree', 'iq-font'].includes(project.id)) {
          const press = header.querySelector('.project-press');
          if (press) {
            const band = element('div', 'project-text-band project-press-with-awards');
            const left = element('div', 'project-text-column');
            const right = element('div', 'project-text-column');
            press.replaceWith(band);
            press.classList.remove('project-text-full', 'project-text-two-columns');
            left.append(press); right.append(section); band.append(left, right);
            textColumns = [left, right];
          } else placeText(section, key);
        } else if (key === 'awards' && ['drake-weather', 'sad-tweets', 'mood-chat', 'super-important-tweet', 'maily-app'].includes(project.id)) {
          const press = header.querySelector(project.id === 'maily-app' ? '.press-coverage' : '.drake-press');
          const logos = press?.querySelector('.press-coverage-secondary');
          if (logos) {
            const aside = element('div', 'drake-press-aside');
            logos.replaceWith(aside);
            aside.append(logos, section);
          } else placeText(section, key);
        } else placeText(section, key);
      });
      article.append(header);
      const media = element('div', 'project-media' + (project.id === 'punch-a-monet' ? ' monet-gallery' : project.id === 'corporate-landscape-vr' ? ' landscape-gallery' : project.id === '1000000-for-iphone' ? ' million-gallery' : project.id === 'super-important-tweet' ? ' sit-gallery' : project.id === 'call-trump' ? ' call-trump-gallery' : project.id === 'bieber-art-map' ? ' bieber-gallery' : ''));
      const sequence = project.media || [
        ...project.videos.map(source => ({type: 'video', source})),
        ...project.images.map(source => ({type: 'image', source}))
      ];
      if (sequence.some(item => item.type === 'image' && typeof item.fullWidth === 'boolean')) media.classList.add('manual-widths-gallery');
      let portraitGrid = null;
      let touchVideoIndex = 0;
      let touchMaterialGrid = null;
      let imageIndex = 0;
      let imageColumns = null;
      let columnHeights = [0, 0];
      sequence.forEach(item => {
        if (item.type === 'text') {
          imageColumns = null; portraitGrid = null;
          media.append(element('h2', 'project-media-divider project-notes-heading', item.text));
        } else if (item.type === 'video') {
          imageColumns = null;
          if (project.id === 'touch-interfaces') {
            const player = video(item.source, project.title, {nativeEmbed: project.id === 'iq-font' && /vimeo\.com\/5233789/.test(item.source.url || '')});
            player.querySelector('.video-link')?.remove();
            if (touchVideoIndex < 2) {
              if (!touchMaterialGrid) {
                touchMaterialGrid = element('div', 'touch-material-videos');
                media.append(touchMaterialGrid);
              }
              touchMaterialGrid.append(player);
            } else {
              player.classList.add('media-wide');
              media.append(player);
            }
            touchVideoIndex++;
          } else if (project.id === 'the-end-of-the-internet') {
            // Consecutive clips share a grid; an image starts a new section.
            if (!portraitGrid) {
              const section = element('div', 'portrait-videos');
              portraitGrid = element('div', 'project-video-grid');
              section.append(portraitGrid);
              media.append(section);
            }
            portraitGrid.append(video(item.source, project.title, {nativeEmbed: project.id === 'iq-font' && /vimeo\.com\/5233789/.test(item.source.url || '')}));
          } else {
            const player = video(item.source, project.title, {nativeEmbed: project.id === 'iq-font' && /vimeo\.com\/5233789/.test(item.source.url || '')});
            if (project.id === 'tinder-vr' && item.source.local) {
              // Play the original Giphy animation at its native resolution without a large GIF download.
              const loop = player.querySelector('video');
              loop.muted = true; loop.loop = true;
              loop.autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
              loop.controls = !loop.autoplay;
              player.querySelector('.video-link')?.remove();
              player.classList.add('media-wide');
            }
            if (['punch-a-monet', 'hotline-bling-turrell-remix'].includes(project.id)) player.classList.add('media-wide');
            media.append(player);
          }
        } else {
          portraitGrid = null;
          const visual = image(item.source, imageIndex, `${project.title} — ${imageIndex + 1}`);
          if (item.title) {
            const caption = element('figcaption', 'project-photo-title');
            const titleStyle = item.titleStyle || {font: 'italic', quotes: true};
            caption.style.fontStyle = titleStyle.font;
            caption.textContent = titleStyle.quotes ? `"${item.title}"` : item.title;
            visual.append(caption);
          }
          // Presentation hooks also apply to explicitly sized source images.
          if (project.id === 'super-important-tweet') {
            visual.classList.add(['sit-hero', 'sit-overview', 'sit-example'][imageIndex] || 'sit-detail');
            if (imageIndex === 2) {
              visual.querySelector('img').alt = 'Original project tweet mockup: Pope Francis, The Internet Is a Gift from God';
              visual.querySelector('img').style.aspectRatio = '1396 / 788';
            }
          }
          if (project.id === 'call-trump' && imageIndex === 1) visual.classList.add('call-trump-detail');
          const ratio = item.source.width / item.source.height || 1;
          if (typeof item.fullWidth === 'boolean') {
            visual.classList.toggle('media-wide', item.fullWidth);
            media.append(visual);
            imageColumns = null;
          } else if (project.id === 'what-if-we-kissed-at-the-intersection-of-art-technology') {
            // Introduce the world and interaction, then group art and technology details.
            if ([0, 1, 4, 9].includes(imageIndex)) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'hotline-bling-turrell-remix') {
            if ([2, 7].includes(imageIndex)) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'pc-liquid-cooled-nike-deluxe-og') {
            if (imageIndex === 0) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'tide-pods') {
            visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'devon-ss17-presentation') {
            if ([0, 3, 8, 19].includes(imageIndex)) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'zoom-suit') {
            if (imageIndex === 0) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'burn-the-right-amazon') {
            if ([0, 1, 4, 8, 11].includes(imageIndex)) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'vr-hug') {
            if ([0, 3].includes(imageIndex)) visual.classList.add('media-wide');
            const descriptions = ['VR Hug by Tom Galle and Moises Sanabria, 2016', 'VR Hug acrylic print, detail', 'VR Hug print, alternate view', 'Data Dating exhibition entrance, Galerie Charlot, Paris, 2018', 'VR Hug installed at Data Dating, Galerie Charlot, Paris, 2018', 'Data Dating installation view, Galerie Charlot, Paris, 2018', 'VR Hug and Face Messenger at Swipe Right!, iMAL, Brussels, 2021–2022'];
            visual.querySelector('img').alt = descriptions[imageIndex] || project.title;
            media.append(visual);
          } else if (project.id === 'memelordz') {
            if ([0, 3, 4].includes(imageIndex)) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'twofourtysixpm') {
            visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'monoupload' || project.id === 'goodbye-unfollower') {
            if (imageIndex === 0 || project.id === 'monoupload') visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'bieber-art-map') {
            visual.classList.add(['bieber-map', 'bieber-photo', 'bieber-rio', 'bieber-gold-coast'][imageIndex]);
            visual.querySelector('img').alt = ['Bieber Art Map', 'Bieber Art Map promotional photograph', 'Bieber Art Map location in Rio', 'Bieber Art Map location in Gold Coast'][imageIndex];
            media.append(visual);
          } else if (project.id === 'call-trump') {
            visual.classList.add(imageIndex === 0 ? 'call-trump-hero' : 'call-trump-detail');
            visual.querySelector('img').alt = ['Call Trump original promotional image: let Trump know how you feel about closing the internet', 'Call Trump homepage restored from original website files'][imageIndex];
            media.append(visual);
          } else if (project.id === 'super-important-tweet') {
            visual.classList.add(['sit-hero', 'sit-overview', 'sit-editor', 'sit-example'][imageIndex]);
            if (imageIndex === 3) visual.querySelector('img').alt = 'Original project tweet mockup: Pope Francis, The Internet Is a Gift from God';
            media.append(visual);
          } else if (project.id === '1000000-for-iphone') {
            if (imageIndex === 0) {
              visual.classList.add('million-app-icon');
              const brand = element('div', 'million-brand');
              brand.append(visual);
              media.append(brand);
            } else if (imageIndex === 1) {
              visual.classList.add('million-wordmark');
              media.querySelector('.million-brand').append(visual);
            } else {
              if (imageIndex >= 2 && imageIndex <= 5) visual.classList.add('million-preview');
              if (imageIndex === 6) {
                visual.classList.add('million-obama');
                visual.querySelector('img').alt = 'Concept mockup of Barack Obama holding the money-counting app toward the viewer';
              }
              if (imageIndex === 7 || imageIndex === 8) {
                visual.classList.add('million-rapper');
                visual.querySelector('img').alt = 'Concept mockup of ' + (imageIndex === 7 ? 'Rick Ross' : 'Soulja Boy') + ' showing the money-counting app';
              }
              if (imageIndex === 9) visual.classList.add('million-store-sticker');
              media.append(visual);
            }
          } else if (project.id === 'punch-a-monet') {
            if (imageIndex === 4) visual.classList.add('media-wide');
            media.append(visual);
          } else if (project.id === 'corporate-landscape-vr') {
            // Keep the landscape journey and installation photographs in sequence.
            if ([0, 3, 6, 7].includes(imageIndex)) visual.classList.add('media-wide');
            if (/assets\/(27b1eb2cbacb0214|e5aba1e4be5aa2f2)-/.test(item.source.src)) visual.classList.add('trim-render-edge');
            media.append(visual);
          } else if ((ratio >= 1.8 && project.id !== 'mood-chat') || (['sad-tweets', 'mood-chat'].includes(project.id) && imageIndex === 0)) {
            visual.classList.add('media-wide');
            media.append(visual);
            imageColumns = null;
          } else {
            if (!imageColumns) {
              const group = element('div', 'project-image-group');
              imageColumns = [element('div', 'project-image-column'), element('div', 'project-image-column')];
              group.append(...imageColumns);
              media.append(group);
              columnHeights = [0, 0];
            }
            // Use each image's native proportions to fill the shorter column.
            const column = columnHeights[0] <= columnHeights[1] ? 0 : 1;
            visual.style.order = imageIndex;
            imageColumns[column].append(visual);
            columnHeights[column] += (column === 0 ? 1.35 : 1) / ratio + .06;
          }
          imageIndex += 1;
        }
      });
      if (project.id === 'giphy-read-receipts') {
        media.prepend(giphyMessageExamples([...media.querySelectorAll(':scope > figure')]));
      }
      // Each meme row shares top and bottom edges without cropping its text.
      if (project.id === 'zero-emission-memes-2025') {
        const figures = [...media.children].filter(node => node.tagName === 'FIGURE');
        for (let i = 0; i < figures.length; i += 2) {
          const row = element('div', 'meme-aligned-row');
          const pair = figures.slice(i, i + 2);
          row.style.gridTemplateColumns = pair.map(figure => {
            const img = figure.querySelector('img');
            return `minmax(0, ${img.width / img.height}fr)`;
          }).join(' ');
          media.insertBefore(row, pair[0]);
          row.append(...pair);
        }
      }
      // Adjacent half-width photographs share a height while retaining their full native canvas.
      const halfImages = project.id === 'giphy-read-receipts' ? [] : [...media.children].filter(figure => figure.tagName === 'FIGURE' &&
        figure.querySelector('img.artwork') && !figure.classList.contains('media-wide'));
      for (let i = 0; i < halfImages.length; i++) {
        const first = halfImages[i], second = halfImages[i + 1];
        if (!second || first.nextElementSibling !== second) continue;
        // This project intentionally crops its earlier photographs to squares.
        if (project.id === 'pc-liquid-cooled-nike-deluxe-og' &&
            !first.querySelector('img[src$="1585998a82a7400f-941.webp"]')) continue;
        const pair = element('div', 'project-aligned-pair');
        [first, second].forEach((figure, index) => {
          const image = figure.querySelector('img');
          const styledRatio = (image.style.aspectRatio || getComputedStyle(image).aspectRatio).match(/^([\d.]+)\s*\/\s*([\d.]+)$/);
          const ratio = styledRatio ? Number(styledRatio[1]) / Number(styledRatio[2]) : image.width / image.height;
          pair.style.setProperty(index ? '--pair-second' : '--pair-first', `${ratio}fr`);
        });
        media.insertBefore(pair, first); pair.append(first, second); i++;
      }
      // Solve column widths from native image heights and the actual shared gutter.
      // This remains balanced at any desktop width without cropping images.
      media.querySelectorAll('.project-image-group').forEach(group => {
        const columns = [...group.children];
        const figures = columns.flatMap(column => [...column.children]).sort((a,b) => Number(a.style.order)-Number(b.style.order));
        // Beam search keeps the original order in each column, seeking a modest
        // asymmetry while accounting for the actual aspect ratios and gaps.
        let candidates = [{left: [], right: [], a: 0, b: 0}];
        for (const [figureIndex, figure] of figures.entries()) {
          const img = figure.querySelector('img'); const aspect = img.height / img.width || 1;
          if (figureIndex === 0) {candidates = [{left: [figure], right: [], a: aspect, b: 0}]; continue;}
          candidates = candidates.flatMap(c => [
            {...c, left: [...c.left, figure], a: c.a + aspect},
            {...c, right: [...c.right, figure], b: c.b + aspect}
          ]).sort((a,b) => Math.abs(a.a * .574468 - a.b * .425532) - Math.abs(b.a * .574468 - b.b * .425532)).slice(0, 160);
        }
        const usable = candidates.filter(c => c.left.length && c.right.length && c.left.includes(figures[0]));
        usable.sort((a,b) => Math.abs(a.b/(a.a+a.b)-.574468) - Math.abs(b.b/(b.a+b.b)-.574468));
        if (usable.length) {columns[0].replaceChildren(...usable[0].left); columns[1].replaceChildren(...usable[0].right);}
        // Keep the approved portrait placement on Drake Weather after automatic balancing.
        if (project.id === 'drake-weather') {
          const drake = figures.find(figure => {
            const img = figure.querySelector('img');
            return img.getAttribute('width') === '607' && img.getAttribute('height') === '1078';
          });
          const snow = figures.find(figure => {
            const img = figure.querySelector('img');
            return img.getAttribute('width') === '880' && img.getAttribute('height') === '1787';
          });
          if (drake && snow && drake.parentElement === columns[1] && snow.parentElement === columns[0]) {
            const slot = document.createComment('portrait position');
            snow.replaceWith(slot);
            drake.replaceWith(snow);
            slot.replaceWith(drake);
          }
        }
        const counts = columns.map(column => column.children.length);
        if (!counts[0] || !counts[1]) {
          group.classList.add('single-image-group');
          return;
        }
        const sums = columns.map(column => [...column.querySelectorAll('img')]
          .reduce((sum, img) => sum + img.height / img.width, 0));
        const total = sums[0] + sums[1];
        const percentage = 100 * sums[1] / total;
        if (percentage < 34 || percentage > 68) {group.classList.add('single-image-group'); return;}
        const offset = (counts[1] - counts[0] - sums[1]) / total;
        group.style.setProperty('--balanced-left', `calc(${percentage}% + ${offset} * var(--gallery-gap, 17.1px))`);
      });
      // Share the first gallery group's bounded proportions and exact gutter.
      const firstGroup = media.querySelector('.project-image-group:not(.single-image-group)');
      article.style.setProperty('--page-column-left', firstGroup?.style.getPropertyValue('--balanced-left') || 'calc(57.4468% - 10.3404px)');
      article.append(media);
      content.append(article);
      alignTextColumns();
      header.querySelectorAll('img').forEach(img => {
        if (!img.complete) img.addEventListener('load', () => {
          if (header.isConnected) equalizeProjectSectionSpacing();
        }, {once: true});
      });
    }
    const wasOpen = document.body.classList.contains('menu-open');
    setMenu(false);
    window.scrollTo(0, 0); main.scrollTop = 0;
    if (wasOpen || focusContent) main.focus({preventScroll: true});
    if (content.querySelector('.feed')) stopFeedScroll = startFeedScroll();
  }
  window.addEventListener('hashchange', render);
  render();
})();

// Original alignment is retained for restoration, disabled in the V2 split view.
(() => {
  if (document.body.classList.contains('v2-index')) return;
  const sidebar = document.querySelector('#sidebar');
  const content = document.querySelector('#content');
  const main = document.querySelector('#main');
  const logo = sidebar?.querySelector('.brand-circle');
  if (!sidebar || !content || !logo) return;
  let frame = 0;
  let logoInkTop = 0;
  const ctx = document.createElement('canvas').getContext('2d');
  function firstContentTop() {
    const artwork = content.querySelector('.feed figure, .category-overview .project-card figure');
    if (artwork) return artwork.getBoundingClientRect().top;
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let text;
    while (text = walker.nextNode()) {
      if (!text.textContent.trim()) continue;
      const style = getComputedStyle(text.parentElement);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      let firstLine = null;
      let top = Infinity;
      for (let i = 0; i < text.length; i++) {
        if (!text.textContent[i].trim()) continue;
        range.setStart(text, i); range.setEnd(text, i + 1);
        const box = range.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        if (firstLine === null) firstLine = box.top;
        if (box.top > firstLine + 1) break;
        const metrics = ctx.measureText(text.textContent[i]);
        top = Math.min(top, box.bottom - metrics.fontBoundingBoxDescent - metrics.actualBoundingBoxAscent);
      }
      if (Number.isFinite(top)) return top;
    }
    return content.getBoundingClientRect().top;
  }
  function align() {
    frame = 0;
    if (!matchMedia('(min-width: 761px)').matches) {
      main.style.removeProperty('--content-top-offset');
      return;
    }
    sidebar.style.setProperty('--navigation-height', `${sidebar.getBoundingClientRect().height}px`);
    const previous = parseFloat(main.style.getPropertyValue('--content-top-offset')) || 0;
    const rect = logo.getBoundingClientRect();
    const difference = (rect.top - sidebar.getBoundingClientRect().top + rect.height * logoInkTop) - (firstContentTop() + window.scrollY);
    if (Number.isFinite(difference) && Math.abs(difference) > .25) {
      main.style.setProperty('--content-top-offset', `${previous + difference}px`);
    }
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(align);
  }
  new MutationObserver(schedule).observe(content, {childList: true, subtree: true});
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(sidebar);
  content.addEventListener('load', schedule, true);
  document.fonts.ready.then(async () => {
    const copy = logo.cloneNode(true);
    // The central animation never reaches the top of the circular lettering.
    copy.querySelectorAll('image').forEach(image => image.remove());
    copy.setAttribute('width', '300'); copy.setAttribute('height', '300');
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], {type:'image/svg+xml'}));
    try {
      const image = new Image(); image.src = url; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 300;
      const context = canvas.getContext('2d', {willReadFrequently:true});
      context.drawImage(image, 0, 0, 300, 300);
      const pixels = context.getImageData(0, 0, 300, 300).data;
      outer: for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) {
        if (pixels[(y * 300 + x) * 4 + 3] > 25) { logoInkTop = y / 300; break outer; }
      }
    } catch (error) { console.warn('Logo alignment measurement unavailable', error); }
    finally { URL.revokeObjectURL(url); schedule(); }
  });
  schedule();
})();
