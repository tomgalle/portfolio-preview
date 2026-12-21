(() => {
  'use strict';
  const videos = window.ARCHIVE_DATA.videos;
  const grid = document.querySelector('#video-grid');
  const status = document.querySelector('#playback-status');
  const playAll = document.querySelector('#play-all');
  const pauseAll = document.querySelector('#pause-all');
  const restartAll = document.querySelector('#restart-all');
  const muteAll = document.querySelector('#mute-all');
  const players = new Map();
  const tiles = new Map();
  const wishes = new Map();
  let allMuted = false;
  let apiPromise = null;

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  function externalLink(text, href, className) {
    const link = node('a', className, text);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function sourceKind(video) {
    return video.kind === 'additional' ? 'Additional recording' : video.kind === 'later-version' ? 'Recovered from the 2013 version' : 'Original 2011 selection';
  }
  function refreshStatus() {
    const entries = [...players.values()];
    const playing = entries.filter(entry => entry.ready && !entry.error && entry.player.getPlayerState() === 1).length;
    const loading = entries.filter(entry => !entry.ready && !entry.error).length;
    const unavailable = entries.filter(entry => entry.error).length;
    pauseAll.disabled = !entries.some(entry => !entry.error);
    restartAll.disabled = !entries.some(entry => entry.ready && !entry.error);
    muteAll.textContent = allMuted ? 'Unmute all' : 'Mute all';
    muteAll.setAttribute('aria-pressed', String(allMuted));
    muteAll.setAttribute('aria-label', allMuted ? 'Unmute all videos' : 'Mute all videos');
    if (loading) status.textContent = `Loading ${loading} recording${loading === 1 ? '' : 's'}…`;
    else if (playing) status.textContent = `${playing} recording${playing === 1 ? '' : 's'} playing · ${allMuted ? 'sound off' : 'sound on'}${unavailable ? ` · ${unavailable} source link${unavailable === 1 ? '' : 's'} available below` : ''}`;
    else if (entries.length) status.textContent = `Paused${unavailable ? ` · ${unavailable} recording${unavailable === 1 ? '' : 's'} can be opened on YouTube` : ''}`;
    else status.textContent = allMuted ? 'Sound off' : 'Sound on';
  }
  function applyAudio(player) {
    if (allMuted) player.mute();
    else { player.setVolume(100); player.unMute(); }
  }
  function toggleAllAudio() {
    allMuted = !allMuted;
    for (const entry of players.values()) if (entry.ready && !entry.error) applyAudio(entry.player);
    refreshStatus();
  }
  function displayError(video, entry, reason) {
    if (entry.error) return;
    entry.error = true;
    entry.ready = false;
    const tile = tiles.get(video.id);
    tile.stage.classList.remove('loading');
    tile.stage.querySelector('iframe')?.remove();
    tile.stage.querySelector('.player-slot')?.remove();
    tile.start.hidden = true;
    const message = node('div', 'video-error');
    message.append(node('p', '', reason), externalLink('Watch this recording on YouTube ↗', video.watchUrl));
    tile.stage.append(message);
    entry.finish?.(entry);
    refreshStatus();
  }
  function loadAPI() {
    if (window.YT?.Player) return Promise.resolve();
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('The video service did not respond.')), 18000);
      window.onYouTubeIframeAPIReady = () => { clearTimeout(timeout); resolve(); };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => { clearTimeout(timeout); reject(new Error('The video service could not be reached.')); };
      document.head.append(script);
    });
    return apiPromise;
  }
  async function ensurePlayer(video, shouldPlay = true) {
    wishes.set(video.id, shouldPlay);
    let existing = players.get(video.id);
    if (existing) {
      if (existing.ready && !existing.error) {
        applyAudio(existing.player);
        shouldPlay ? existing.player.playVideo() : existing.player.pauseVideo();
      }
      return existing.promise;
    }
    const tile = tiles.get(video.id);
    const entry = { ready: false, error: false, player: null };
    entry.promise = new Promise(resolve => { entry.finish = resolve; });
    players.set(video.id, entry);
    tile.stage.classList.add('loading');
    tile.start.hidden = true;
    refreshStatus();
    try {
      await loadAPI();
      const slot = node('div', 'player-slot');
      slot.id = `player-${video.position}`;
      tile.stage.append(slot);
      entry.player = new window.YT.Player(slot.id, {
        host: 'https://www.youtube-nocookie.com',
        videoId: video.id,
        width: '100%', height: '100%',
        playerVars: { autoplay: 0, mute: allMuted ? 1 : 0, playsinline: 1, controls: 1, rel: 0, origin: location.origin, widget_referrer: location.href },
        events: {
          onReady(event) {
            if (entry.error) return;
            clearTimeout(entry.timeout);
            entry.ready = true;
            tile.stage.classList.remove('loading');
            const iframe = event.target.getIframe();
            iframe.title = `${video.location}: ${video.title}`;
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
            applyAudio(event.target);
            if (wishes.get(video.id)) event.target.playVideo();
            entry.finish(entry);
            refreshStatus();
          },
          onStateChange() { refreshStatus(); },
          onError(event) {
            const reason = event.data === 100 ? 'This recording is no longer available here.' : 'This recording cannot be played in the archive.';
            displayError(video, entry, reason);
          }
        }
      });
      entry.timeout = setTimeout(() => {
        if (!entry.ready && !entry.error) displayError(video, entry, 'The recording did not load.');
      }, 24000);
    } catch (error) { displayError(video, entry, error.message); }
    return entry.promise;
  }

  for (const video of videos) {
    const card = node('figure', 'video-card');
    card.dataset.id = video.id;
    const stage = node('div', 'video-stage');
    const poster = node('img');
    poster.src = video.poster;
    poster.alt = `${video.location} · ${video.description}`;
    poster.width = 480; poster.height = 270;
    poster.loading = video.position > 5 ? 'lazy' : 'eager';
    const start = node('button', 'tile-start');
    start.setAttribute('aria-label', `Play recording ${video.position}: ${video.location}`);
    const glyph = node('span', '', '▶'); glyph.setAttribute('aria-hidden', 'true'); start.append(glyph);
    start.addEventListener('click', () => ensurePlayer(video));
    stage.append(poster, start);
    const caption = node('figcaption', 'card-caption');
    const text = node('div');
    const heading = node('p', 'location');
    heading.append(node('span', 'number', String(video.position).padStart(2, '0')), document.createTextNode(video.location));
    text.append(heading);
    const links = node('div', 'card-links');
    const link = externalLink('↗', video.watchUrl, 'source-link');
    link.setAttribute('aria-label', `Open recording ${video.position} on YouTube`);
    links.append(link); caption.append(text, links); card.append(stage, caption); grid.append(card);
    tiles.set(video.id, { card, stage, start });

    const record = node('div', 'source-record');
    record.append(node('strong', '', `${String(video.position).padStart(2, '0')} · ${video.location}`), node('p', '', video.title), node('p', '', `Uploaded by ${video.author}`), node('p', 'provenance', sourceKind(video)));
    const sourceLinks = node('p');
    sourceLinks.append(externalLink('Video ↗', video.watchUrl), document.createTextNode(' · '), externalLink('Source record ↗', video.evidence));
    if (video.id !== video.originalId) sourceLinks.append(document.createTextNode(' · '), externalLink('Unavailable 2011 original ↗', video.originalUrl));
    record.append(sourceLinks); document.querySelector('#source-list').append(record);
  }
  playAll.addEventListener('click', () => {
    for (const video of videos) ensurePlayer(video, true);
  });
  pauseAll.addEventListener('click', () => {
    for (const video of videos) wishes.set(video.id, false);
    for (const entry of players.values()) if (entry.ready && !entry.error) entry.player.pauseVideo();
    status.textContent = 'Paused';
  });
  restartAll.addEventListener('click', () => {
    for (const entry of players.values()) if (entry.ready && !entry.error) entry.player.seekTo(0, true);
    status.textContent = 'Recordings reset to their beginnings.';
  });
  muteAll.addEventListener('click', toggleAllAudio);
  refreshStatus();
})();
