/* =====================================================================
   Hannaz Hamsul - personal website
   IMD318 Individual Project | UiTM Segamat
   Hand-written JavaScript (no libraries)

   WHAT THIS FILE DOES
   1.  Live clock (Segamat / Malaysia time)
   2.  Time-of-day greeting + welcome notification (toast)
   3.  Accessibility tools: text size, high contrast, text-only mode
   4.  Site search (searches page titles and keywords)
   5.  Next Manchester City match countdown (picks the next match by itself)
   5b. Live Segamat weather: changes the home page picture and shows my feelings
   6.  Responsive image map (keeps clickable areas aligned when resized)
   7.  Photo lightbox (opens gallery pictures in a pop-up)
   8.  Scroll progress bar and back-to-top button
   ===================================================================== */

(function () {
  'use strict';

  /* ---------- helpers ---------- */
  var ROOT = document.body.getAttribute('data-root') || '';   // "" on home, "../" inside /pages
  var TIMEZONE = 'Asia/Kuala_Lumpur';

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: ignore */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* Hour of the day in Malaysia, whatever the visitor's own time zone is */
  function malaysiaHour() {
    try {
      return parseInt(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: TIMEZONE }).format(new Date()), 10) % 24;
    } catch (e) {
      return new Date().getHours();
    }
  }


  /* ---------- 1. LIVE CLOCK ---------- */
  var clock = document.getElementById('clock');
  function tick() {
    if (!clock) { return; }
    var text;
    try {
      text = new Date().toLocaleTimeString('en-GB', { timeZone: TIMEZONE, hour12: false });
    } catch (e) {
      var d = new Date();
      text = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    clock.textContent = text;
  }
  tick();
  setInterval(tick, 1000);


  /* ---------- 2. GREETING + TOAST ---------- */
  function greetingText() {
    var h = malaysiaHour();
    if (h < 5)  { return 'Still up? Good night'; }
    if (h < 12) { return 'Good morning'; }
    if (h < 15) { return 'Good afternoon'; }
    if (h < 19) { return 'Good evening'; }
    return 'Good evening';
  }

  var greeting = document.getElementById('greeting');
  if (greeting) { greeting.textContent = greetingText() + ', and welcome!'; }

  function showToast(message) {
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.classList.add('show'); }, 100);
    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 500);
    }, 5500);
  }

  // Show the welcome notification once per browser session
  try {
    if (!sessionStorage.getItem('welcomed')) {
      sessionStorage.setItem('welcomed', 'yes');
      var hourNow = malaysiaHour();
      var extra = (hourNow >= 17 && hourNow < 21) ? ' Good time for a kick-about!' : '';
      showToast(greetingText() + '! Thanks for visiting Hannaz\'s website.' + extra);
    }
  } catch (e) { /* sessionStorage blocked: skip the toast */ }


  /* ---------- 3. ACCESSIBILITY TOOLS ---------- */
  var root = document.documentElement;
  var sizePercent = parseInt(read('sizePercent'), 10) || 100;

  function applySize() {
    root.style.fontSize = sizePercent + '%';
    store('sizePercent', String(sizePercent));
  }
  applySize();

  function setMode(className, button, on) {
    document.body.classList.toggle(className, on);
    if (button) { button.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    store(className, on ? '1' : '0');
  }

  var btnSmaller = document.getElementById('size-down');
  var btnBigger  = document.getElementById('size-up');
  var btnContrast = document.getElementById('toggle-contrast');
  var btnText = document.getElementById('toggle-textonly');

  if (btnSmaller) {
    btnSmaller.addEventListener('click', function () {
      sizePercent = Math.max(85, sizePercent - 10);
      applySize();
    });
  }
  if (btnBigger) {
    btnBigger.addEventListener('click', function () {
      sizePercent = Math.min(150, sizePercent + 10);
      applySize();
    });
  }
  if (btnContrast) {
    setMode('hc', btnContrast, read('hc') === '1');
    btnContrast.addEventListener('click', function () {
      setMode('hc', btnContrast, !document.body.classList.contains('hc'));
    });
  }
  if (btnText) {
    setMode('textonly', btnText, read('textonly') === '1');
    btnText.addEventListener('click', function () {
      setMode('textonly', btnText, !document.body.classList.contains('textonly'));
    });
  }


  /* ---------- 4. SITE SEARCH ---------- */
  // Add a line here whenever you add a new page.
  var INDEX = [
    { title: 'Home',        url: 'index.html',               note: 'Start here',                          words: 'home welcome hannaz sports weather rain sunny haze storm manchester city match countdown travel' },
    { title: 'Biodata',     url: 'pages/biodata.html',       note: 'About me, details, skills, languages', words: 'biodata about profile details skills languages english malay japanese korean bilingual sports interests contact email phone uitm id class' },
    { title: 'Experience',  url: 'pages/experience.html',    note: 'Work, projects and activities',       words: 'experience work job internship project volunteer club activities' },
    { title: 'Education',   url: 'pages/education.html',     note: 'Schools, diploma, skills and goals',  words: 'education school diploma skills learning goals courses uitm segamat information management' },
    { title: 'Family',      url: 'pages/family.html',        note: 'My family and family events',         words: 'family parents siblings brothers sisters events photos tree' },
    { title: 'Gallery',     url: 'pages/gallery.html',       note: 'Photos, friends, video and top 3 songs', words: 'gallery photos pictures me friends childhood university sports travel video audio music songs' },
    { title: 'Links',       url: 'pages/links.html',         note: 'Instagram, TikTok, Telegram, Facebook', words: 'links social media instagram tiktok telegram facebook contact phone email' },
    { title: 'Sitemap',     url: 'pages/sitemap.html',       note: 'Every page on this site',             words: 'sitemap map pages index contents' },
    { title: 'Reflection',  url: 'pages/reflection.html',    note: 'Design choices and lessons',          words: 'reflection design choices challenges lessons learned imd318 project' }
  ];

  var form = document.getElementById('search-form');
  var input = document.getElementById('site-search');
  var results = document.getElementById('search-results');

  function runSearch() {
    var q = input.value.trim().toLowerCase();
    results.innerHTML = '';
    if (q.length < 2) { results.hidden = true; return []; }

    var hits = INDEX.filter(function (item) {
      return (item.title + ' ' + item.note + ' ' + item.words).toLowerCase().indexOf(q) !== -1;
    });

    if (hits.length === 0) {
      var none = document.createElement('li');
      none.className = 'search-empty';
      none.textContent = 'No pages found for "' + input.value.trim() + '".';
      results.appendChild(none);
    }
    hits.forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = ROOT + item.url;
      a.innerHTML = '<strong></strong><small></small>';
      a.firstChild.textContent = item.title;
      a.lastChild.textContent = item.note;
      li.appendChild(a);
      results.appendChild(li);
    });
    results.hidden = false;
    return hits;
  }

  if (form && input && results) {
    input.addEventListener('input', runSearch);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var hits = runSearch();
      if (hits.length > 0) { window.location.href = ROOT + hits[0].url; }
    });
    document.addEventListener('click', function (event) {
      if (!form.contains(event.target)) { results.hidden = true; }
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { results.hidden = true; }
    });
  }


  /* ---------- 5. NEXT MATCH COUNTDOWN ---------- */
  // index.html keeps a hidden list of Manchester City fixtures: <li data-kickoff="...Z">.
  // Kick-off times are in UTC (the Z). This code finds the first match that has not started
  // yet, writes its name into the page and points the countdown at it.
  var fixtureItems = document.querySelectorAll('#fixture-list li[data-kickoff]');
  var nextLabel = document.getElementById('next-match-label');
  var nextComp = document.getElementById('next-match-comp');
  var fixtureBox = document.querySelector('.countdown[data-fixtures]');

  function formatMalaysia(date) {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short', day: 'numeric', month: 'short',
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIMEZONE
      }).format(date).replace(',', '') + ' MYT';
    } catch (e) {
      return date.toUTCString();
    }
  }

  function refreshNextMatch() {
    if (!fixtureItems.length || !fixtureBox) { return; }
    var now = Date.now();
    var next = null;
    fixtureItems.forEach(function (item) {
      if (!next && new Date(item.getAttribute('data-kickoff')).getTime() > now) { next = item; }
    });
    if (next) {
      nextLabel.textContent = next.querySelector('.fx-match').textContent;
      nextComp.textContent = next.querySelector('.fx-comp').textContent + ' · ' +
        formatMalaysia(new Date(next.getAttribute('data-kickoff')));
      fixtureBox.setAttribute('data-target', next.getAttribute('data-kickoff'));
    } else {
      nextLabel.textContent = 'No more fixtures in my list';
      nextComp.textContent = 'Add the next fixtures in index.html';
      fixtureBox.setAttribute('data-target', '');
    }
  }

  var countdowns = document.querySelectorAll('.countdown[data-target]');

  function updateCountdowns() {
    countdowns.forEach(function (box) {
      var raw = box.getAttribute('data-target');
      var target = new Date(raw).getTime();
      var diff = target - Date.now();

      if (!raw || isNaN(target) || diff <= 0) {
        box.querySelectorAll('b').forEach(function (b) { b.textContent = '0'; });
        return;
      }
      var s = Math.floor(diff / 1000);
      var parts = {
        d: Math.floor(s / 86400),
        h: Math.floor((s % 86400) / 3600),
        m: Math.floor((s % 3600) / 60),
        s: s % 60
      };
      Object.keys(parts).forEach(function (key) {
        var el = box.querySelector('[data-unit="' + key + '"]');
        if (el) { el.textContent = key === 'd' ? parts[key] : pad(parts[key]); }
      });
    });
  }

  if (countdowns.length) {
    refreshNextMatch();
    updateCountdowns();
    setInterval(function () { refreshNextMatch(); updateCountdowns(); }, 1000);
  }


  /* ---------- 5b. LIVE WEATHER + MY FEELINGS ---------- */
  // Gets the real weather for one place from a free service (Open-Meteo, no key needed),
  // turns it into one of five moods (sunny, cloudy, rain, storm, haze), then:
  //   - changes the picture (data-mood on the <svg id="scene">; the CSS does the drawing)
  //   - shows the temperature and a one-line feeling
  //   - marks the matching feeling card as "Right now"
  // If the service cannot be reached, the page still works: the buttons let you pick a weather.
  var scene = document.getElementById('scene');
  if (scene) {
    var PLACE = { lat: 2.5148, lon: 102.8158 };   // Segamat. Change these two numbers for another place.
    var HAZE_PM25 = 55;                            // air particles (ug/m3) at or above this count as haze

    var NAMES = { sunny: 'sunny', cloudy: 'cloudy', rain: 'rainy', storm: 'stormy', haze: 'hazy' };
    var DESCRIPTIONS = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Foggy',
      51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
      61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
      80: 'Light showers', 81: 'Showers', 82: 'Heavy showers',
      95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm'
    };

    var wxTemp = document.getElementById('wx-temp');
    var wxDesc = document.getElementById('wx-desc');
    var wxDetail = document.getElementById('wx-detail');
    var wxFeel = document.getElementById('wx-feel');
    var wxNote = document.getElementById('wx-note');
    var wxButtons = document.querySelectorAll('.wx-tabs button');

    var live = { mood: null, night: null, temp: null, feels: null, humidity: null, code: null, failed: false };
    var manual = null;   // the mood a visitor picked with the buttons (null = follow the live weather)

    // Weather code -> mood. Codes are the international WMO codes used by the service.
    function moodFromCode(code, pm25) {
      if (code >= 95) { return 'storm'; }
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) { return 'rain'; }
      if (code === 45 || code === 48 || (pm25 !== null && pm25 >= HAZE_PM25)) { return 'haze'; }
      if (code === 2 || code === 3) { return 'cloudy'; }
      return 'sunny';
    }

    function isNight() {
      if (live.night !== null) { return live.night; }
      var h = malaysiaHour();
      return h < 7 || h >= 19;
    }

    function render() {
      var mood = manual || live.mood || 'sunny';
      var night = isNight();

      scene.setAttribute('data-mood', mood);
      scene.setAttribute('data-night', night ? '1' : '0');
      scene.setAttribute('aria-label', 'Animated scene of a ' + NAMES[mood] + (night ? ' night' : ' day') +
        ' on a sports field with a football and a goal');

      if (live.temp !== null) {
        wxTemp.textContent = Math.round(live.temp) + '°C';
        wxDesc.textContent = DESCRIPTIONS[live.code] || 'Current weather';
        wxDetail.textContent = 'Feels like ' + Math.round(live.feels) + '°C · Humidity ' + Math.round(live.humidity) + '%';
      } else {
        wxTemp.textContent = '--';
        wxDesc.textContent = live.failed ? 'Live weather unavailable' : 'Checking the sky...';
        wxDetail.textContent = '';
      }

      var line = '';
      wxButtons.forEach(function (btn) {
        if (btn.getAttribute('data-mood') === mood) { line = btn.getAttribute('data-line') || ''; }
      });
      wxFeel.textContent = line;

      if (manual) {
        wxNote.textContent = 'You are trying a pretend ' + NAMES[manual] + ' day. Press Live weather to go back.';
      } else if (live.failed) {
        wxNote.textContent = 'I could not reach the weather service, so pick a weather to see how it feels.';
      } else {
        wxNote.textContent = '';
      }

      wxButtons.forEach(function (btn) {
        var m = btn.getAttribute('data-mood');
        btn.setAttribute('aria-pressed', (m === 'live' ? manual === null : m === manual) ? 'true' : 'false');
      });
    }

    function getJSON(url) {
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 7000) : null;
      return fetch(url, controller ? { signal: controller.signal } : {}).then(function (response) {
        if (timer) { clearTimeout(timer); }
        if (!response.ok) { throw new Error('HTTP ' + response.status); }
        return response.json();
      });
    }

    function loadWeather() {
      var where = 'latitude=' + PLACE.lat + '&longitude=' + PLACE.lon;
      var weatherUrl = 'https://api.open-meteo.com/v1/forecast?' + where +
        '&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code&timezone=Asia%2FKuala_Lumpur';
      var airUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?' + where + '&current=pm2_5';

      // Air quality is a bonus (it is how haze is spotted). If it fails we simply carry on without it.
      var air = getJSON(airUrl).then(function (data) {
        return data && data.current && typeof data.current.pm2_5 === 'number' ? data.current.pm2_5 : null;
      }).catch(function () { return null; });

      getJSON(weatherUrl).then(function (data) {
        var now = data.current;
        return air.then(function (pm25) {
          live.code = now.weather_code;
          live.temp = now.temperature_2m;
          live.feels = now.apparent_temperature;
          live.humidity = now.relative_humidity_2m;
          live.night = now.is_day === 0;
          live.mood = moodFromCode(now.weather_code, pm25);
          live.failed = false;
          render();
        });
      }).catch(function () {
        if (live.temp === null) { live.failed = true; }   // keep the old reading if a refresh fails
        render();
      });
    }

    wxButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-mood');
        manual = (m === 'live') ? null : m;
        render();
      });
    });

    render();
    loadWeather();
    setInterval(loadWeather, 10 * 60 * 1000);   // refresh every 10 minutes
  }


  /* ---------- 6. RESPONSIVE IMAGE MAP ---------- */
  // <area> coordinates are written for the image's real size (1000 x 420).
  // When CSS shrinks the picture, this scales the coordinates to match.
  var mapImage = document.querySelector('img[usemap]');
  if (mapImage) {
    var areas = document.querySelectorAll('map area');
    areas.forEach(function (area) {
      area.setAttribute('data-original', area.getAttribute('coords'));
    });

    var scaleMap = function () {
      if (!mapImage.naturalWidth) { return; }
      var ratio = mapImage.clientWidth / mapImage.naturalWidth;
      areas.forEach(function (area) {
        var scaled = area.getAttribute('data-original').split(',').map(function (n) {
          return Math.round(parseFloat(n) * ratio);
        });
        area.setAttribute('coords', scaled.join(','));
      });
    };

    if (mapImage.complete) { scaleMap(); }
    mapImage.addEventListener('load', scaleMap);
    window.addEventListener('resize', scaleMap);
  }


  /* ---------- 7. PHOTO LIGHTBOX ---------- */
  var box = document.getElementById('lightbox');
  if (box && typeof box.showModal === 'function') {
    var boxImg = box.querySelector('img');
    var boxCaption = box.querySelector('p');

    document.querySelectorAll('a[data-lightbox]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();                      // without JavaScript the link opens the picture itself
        boxImg.src = link.href;
        boxImg.alt = link.querySelector('img').alt;
        boxCaption.textContent = link.getAttribute('data-caption') || '';
        box.showModal();
      });
    });
    box.querySelector('button').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (event) {
      if (event.target === box) { box.close(); }     // click outside the picture closes it
    });
  }


  /* ---------- 8. SCROLL PROGRESS + BACK TO TOP ---------- */
  var bar = document.getElementById('progress');
  var topButton = document.getElementById('to-top');

  function onScroll() {
    var scrolled = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && max > 0) { bar.style.width = Math.min(100, (scrolled / max) * 100) + '%'; }
    if (topButton) { topButton.classList.toggle('show', scrolled > 500); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (topButton) {
    topButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
