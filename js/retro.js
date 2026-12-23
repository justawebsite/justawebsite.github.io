(function () {
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("retroToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  }

  /* 1. 月之亮面 (2006) / 月之暗面 (Neocities) 切换 */
  var themeToggleBtn = document.getElementById("themeToggleBtn");
  function syncThemeBtn() {
    if (!themeToggleBtn) return;
    var cur = document.body.getAttribute("data-theme");
    themeToggleBtn.textContent = cur === "neocities" ? "☀ 月之亮面" : "☾ 月之暗面";
  }
  syncThemeBtn();
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      var cur = document.body.getAttribute("data-theme");
      var next = cur === "neocities" ? "2006" : "neocities";
      document.body.setAttribute("data-theme", next);
      syncThemeBtn();
      try { localStorage.setItem("totorocat_theme", next); } catch (e) {}
      var giscusFrame = document.querySelector("iframe.giscus-frame");
      if (giscusFrame && giscusFrame.contentWindow) {
        giscusFrame.contentWindow.postMessage(
          { giscus: { setConfig: { theme: next === "neocities" ? "dark_dimmed" : "light" } } },
          "https://giscus.app"
        );
      }
      showToast(next === "neocities" ? "已切换至「月之暗面」（阴雨黑夜模式）" : "已切换至「月之亮面」（2006 白天模式）");
    });
  }

  /* 2. 自动生成 88x31 像素徽章（未指定自定义图片时） */
  document.querySelectorAll(".js-pixel-btn").forEach(function (img) {
    var label = img.getAttribute("data-label") || "LINK";
    var sub = img.getAttribute("data-sub") || "";
    var bg = img.getAttribute("data-bg") || "#1c4e80";
    var fg = img.getAttribute("data-fg") || "#ffffff";
    var accent = img.getAttribute("data-accent") || "#00c4ff";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" shape-rendering="crispEdges">'
      + '<rect width="88" height="31" fill="' + bg + '"/>'
      + '<rect x="1" y="1" width="86" height="29" fill="none" stroke="' + accent + '" stroke-width="1"/>'
      + '<rect x="3" y="3" width="6" height="6" fill="' + accent + '"/>'
      + '<rect x="5" y="5" width="2" height="2" fill="' + bg + '"/>'
      + '<text x="13" y="13" fill="' + fg + '" font-family="Verdana, sans-serif" font-size="9" font-weight="bold">' + label + '</text>'
      + '<text x="13" y="24" fill="' + accent + '" font-family="Courier New, monospace" font-size="8" font-weight="bold">' + sub + '</text>'
      + '</svg>';
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });

  /* 3. 动态日志日历（高亮当月有 Hexo 文章的日期） */
  var calBody = document.getElementById("calendarBody");
  var calTitle = document.getElementById("calendarTitle");
  var dataNode = document.getElementById("hexo-posts-data");
  if (calBody && dataNode) {
    var posts = [];
    try { posts = JSON.parse(dataNode.textContent || "[]"); } catch (e) {}
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var today = now.getDate();
    if (calTitle) calTitle.textContent = "📅 " + year + "年" + (month + 1) + "月";

    var postByDay = {};
    var prefix = year + "-" + String(month + 1).padStart(2, "0") + "-";
    posts.forEach(function (p) {
      if (p.date && p.date.indexOf(prefix) === 0) {
        var d = parseInt(p.date.slice(8, 10), 10);
        if (!postByDay[d]) postByDay[d] = p;
      }
    });

    var firstDay = new Date(year, month, 1).getDay();
    var totalDays = new Date(year, month + 1, 0).getDate();
    var html = "<tr>";
    var col = 0;
    for (var i = 0; i < firstDay; i++) { html += "<td></td>"; col++; }
    for (var day = 1; day <= totalDays; day++) {
      if (postByDay[day]) {
        html += '<td><a class="cal-has-post" href="' + postByDay[day].url + '" title="' + postByDay[day].title + '">' + day + "</a></td>";
      } else if (day === today) {
        html += '<td class="cal-today">' + day + "</td>";
      } else {
        html += "<td>" + day + "</td>";
      }
      col++;
      if (col === 7 && day < totalDays) { html += "</tr><tr>"; col = 0; }
    }
    while (col > 0 && col < 7) { html += "<td></td>"; col++; }
    html += "</tr>";
    calBody.innerHTML = html;
  }

  /* 4. 侧栏 WebAudio 复古八音盒 */
  var playBtn = document.getElementById("playMusicBtn");
  var nextBtn = document.getElementById("nextTrackBtn");
  var trackEl = document.getElementById("trackName");
  var eqBars = document.getElementById("eqBars");
  if (playBtn && nextBtn && trackEl) {
    var tracks = [
      { name: "♪ 01. 夏末八音盒.mid", tempo: 360, notes: [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.00, 440.00, 523.25, 659.25, 587.33, 523.25, 0] },
      { name: "♪ 02. 深夜拨号猫.mid", tempo: 300, notes: [392.00, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.00, 523.25, 659.25, 587.33, 493.88, 392.00, 0] }
    ];
    var ctx = null, playing = false, tIdx = 0, nIdx = 0, timer = null;

    function playNote(freq) {
      if (!ctx || freq <= 0) return;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    }

    function loop() {
      if (timer) clearInterval(timer);
      var tr = tracks[tIdx];
      trackEl.textContent = tr.name;
      playNote(tr.notes[nIdx]);
      nIdx = (nIdx + 1) % tr.notes.length;
      timer = setInterval(function () {
        playNote(tr.notes[nIdx]);
        nIdx = (nIdx + 1) % tr.notes.length;
      }, tr.tempo);
    }

    playBtn.addEventListener("click", function () {
      if (!playing) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!ctx) ctx = new AC();
        if (ctx.state === "suspended") ctx.resume();
        playing = true;
        playBtn.textContent = "■ 停止";
        if (eqBars) eqBars.classList.add("playing");
        loop();
      } else {
        playing = false;
        if (timer) clearInterval(timer);
        timer = null;
        playBtn.textContent = "▶ 播放";
        if (eqBars) eqBars.classList.remove("playing");
      }
    });

    nextBtn.addEventListener("click", function () {
      tIdx = (tIdx + 1) % tracks.length;
      nIdx = 0;
      trackEl.textContent = tracks[tIdx].name;
      if (playing) loop();
    });
  }

  /* 5. 访客所在地实时天气状态栏 */
  var weatherEl = document.getElementById("visitorWeatherText");
  if (weatherEl && weatherEl.getAttribute("data-weather") === "1") {
    var WEATHER_CACHE_KEY = "totorocat_visitor_weather_v1";
    var WEATHER_TTL_MS = 15 * 60 * 1000;
    var fallbackText = weatherEl.getAttribute("data-fallback") || "信号稳定 · 欢迎来访";

    function fetchJsonTimeout(url, ms) {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var tid = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 6000) : null;
      return fetch(url, ctrl ? { signal: ctrl.signal } : {})
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .finally(function () {
          if (tid) clearTimeout(tid);
        });
    }

    function describeWmoCode(code, isDay) {
      if (code === 0) return isDay === 0 ? "🌙 晴夜" : "☀️ 晴";
      if (code === 1) return isDay === 0 ? "🌙 少云" : "🌤️ 大部晴朗";
      if (code === 2) return "⛅ 多云";
      if (code === 3) return "☁️ 阴";
      if (code === 45 || code === 48) return "🌫️ 有雾";
      if (code === 51 || code === 53 || code === 55) return "🌦️ 毛毛雨";
      if (code === 56 || code === 57) return "🌧️ 冻毛毛雨";
      if (code === 61) return "🌧️ 小雨";
      if (code === 63) return "🌧️ 中雨";
      if (code === 65) return "🌧️ 大雨";
      if (code === 66 || code === 67) return "🌧️ 冻雨";
      if (code === 71) return "🌨️ 小雪";
      if (code === 73) return "🌨️ 中雪";
      if (code === 75) return "❄️ 大雪";
      if (code === 77) return "🌨️ 雪粒";
      if (code === 80 || code === 81 || code === 82) return "🌦️ 阵雨";
      if (code === 85 || code === 86) return "🌨️ 阵雪";
      if (code === 95) return "⛈️ 雷暴";
      if (code === 96 || code === 99) return "⛈️ 雷暴伴冰雹";
      return "🌤️ 多云";
    }

    function saveAndRenderWeather(text) {
      weatherEl.textContent = text;
      try {
        sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ text: text, ts: Date.now() }));
      } catch (e) {}
    }

    var usedCache = false;
    try {
      var cachedRaw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (cachedRaw) {
        var cached = JSON.parse(cachedRaw);
        if (cached && cached.text && (Date.now() - cached.ts) < WEATHER_TTL_MS) {
          weatherEl.textContent = cached.text;
          usedCache = true;
        }
      }
    } catch (e) {}

    if (!usedCache && typeof fetch === "function") {
      function getGeo() {
        return fetchJsonTimeout("https://ipwho.is/?lang=zh-CN", 5500)
          .then(function (d) {
            if (!d || d.success === false || typeof d.latitude !== "number") throw new Error("ipwho invalid");
            return {
              city: d.city || d.region || d.country || "所在地",
              lat: d.latitude,
              lon: d.longitude
            };
          })
          .catch(function () {
            return fetchJsonTimeout("https://get.geojs.io/v1/ip/geo.json", 5500)
              .then(function (d) {
                var lat = parseFloat(d.latitude);
                var lon = parseFloat(d.longitude);
                if (isNaN(lat) || isNaN(lon)) throw new Error("geojs invalid");
                return {
                  city: d.city || d.region || d.country || "所在地",
                  lat: lat,
                  lon: lon
                };
              });
          });
      }

      getGeo()
        .then(function (geo) {
          var omUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(geo.lat)
            + "&longitude=" + encodeURIComponent(geo.lon)
            + "&current=temperature_2m,weather_code,is_day&timezone=auto";
          return fetchJsonTimeout(omUrl, 6000).then(function (w) {
            if (!w || !w.current) throw new Error("open-meteo invalid");
            var temp = Math.round(w.current.temperature_2m);
            var desc = describeWmoCode(w.current.weather_code, w.current.is_day);
            saveAndRenderWeather(geo.city + " · " + desc + " " + temp + "°C");
          });
        })
        .catch(function () {
          return fetchJsonTimeout("https://wttr.in/?format=j1&lang=zh-cn", 6000)
            .then(function (d) {
              var cur = d && d.current_condition && d.current_condition[0];
              var area = d && d.nearest_area && d.nearest_area[0];
              if (!cur) throw new Error("wttr invalid");
              var city = (area && area.areaName && area.areaName[0] && area.areaName[0].value) || "所在地";
              var desc = (cur.lang_zh && cur.lang_zh[0] && cur.lang_zh[0].value)
                || (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value)
                || "多云";
              saveAndRenderWeather(city + " · " + desc + " " + cur.temp_C + "°C");
            });
        })
        .catch(function () {
          weatherEl.textContent = fallbackText;
        });
    }
  }
})();
