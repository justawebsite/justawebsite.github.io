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

  /* 4. 侧栏 WebAudio MIDI 复古音乐盒（支持标准 SMF 格式、踏板与多声部） */
  var playBtn = document.getElementById("playMusicBtn");
  var nextBtn = document.getElementById("nextTrackBtn");
  var trackEl = document.getElementById("trackName");
  var eqBars = document.getElementById("eqBars");
  if (playBtn && nextBtn && trackEl) {
    var tracks = [];
    var trackDataNode = document.getElementById("hexo-midi-tracks");
    if (trackDataNode) {
      try { tracks = JSON.parse(trackDataNode.textContent || "[]"); } catch (e) {}
    }
    if (!tracks.length) {
      tracks = [
        { name: "♪ 01. 风居住的街道.mid", url: "/midi/kaze-no-sumu-machi.mid" },
        { name: "♪ 02. ありがとう… (1999).mid", url: "/midi/arigatou-1999.mid" }
      ];
    }

    function parseMidiFile(arrayBuffer) {
      var data = new Uint8Array(arrayBuffer);
      var view = new DataView(arrayBuffer);
      if (data.length < 14 || String.fromCharCode(data[0], data[1], data[2], data[3]) !== "MThd") {
        throw new Error("Invalid MIDI header");
      }
      var headerLen = view.getUint32(4, false);
      var ntrks = view.getUint16(10, false);
      var division = view.getUint16(12, false);
      if (division & 0x8000) division = 480;

      var pos = 8 + headerLen;
      var rawEvents = [];
      var tempoEvents = [{ tick: 0, usPerBeat: 500000 }];

      function readVLQ() {
        var val = 0, b;
        do {
          if (pos >= data.length) return val;
          b = data[pos++];
          val = (val << 7) | (b & 0x7f);
        } while (b & 0x80);
        return val;
      }

      for (var t = 0; t < ntrks && pos + 8 <= data.length; t++) {
        var chunkId = String.fromCharCode(data[pos], data[pos + 1], data[pos + 2], data[pos + 3]);
        var chunkLen = view.getUint32(pos + 4, false);
        pos += 8;
        var trackEnd = Math.min(pos + chunkLen, data.length);
        if (chunkId !== "MTrk") {
          pos = trackEnd;
          continue;
        }
        var tick = 0;
        var runningStatus = 0;
        var order = 0;
        while (pos < trackEnd) {
          tick += readVLQ();
          if (pos >= trackEnd) break;
          var status = data[pos];
          if (status < 0x80) {
            status = runningStatus;
          } else {
            pos++;
            if (status < 0xf0) runningStatus = status;
          }
          if (status === 0xff) {
            var metaType = data[pos++];
            var metaLen = readVLQ();
            if (metaType === 0x51 && metaLen === 3 && pos + 3 <= trackEnd) {
              var us = (data[pos] << 16) | (data[pos + 1] << 8) | data[pos + 2];
              tempoEvents.push({ tick: tick, usPerBeat: us });
            }
            pos += metaLen;
          } else if (status === 0xf0 || status === 0xf7) {
            var sysLen = readVLQ();
            pos += sysLen;
          } else {
            var type = status & 0xf0;
            var ch = status & 0x0f;
            if (type === 0xc0) {
              rawEvents.push({ tick: tick, order: order++, kind: "program", ch: ch, val: data[pos++] });
            } else if (type === 0xd0) {
              pos++;
            } else {
              var d1 = data[pos++];
              var d2 = data[pos++];
              if (type === 0x90 && d2 > 0) {
                rawEvents.push({ tick: tick, order: order++, kind: "noteOn", ch: ch, note: d1, vel: d2 });
              } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
                rawEvents.push({ tick: tick, order: order++, kind: "noteOff", ch: ch, note: d1 });
              } else if (type === 0xb0 && (d1 === 64 || d1 === 7)) {
                rawEvents.push({ tick: tick, order: order++, kind: d1 === 64 ? "sustain" : "volume", ch: ch, val: d2 });
              }
            }
          }
        }
        pos = trackEnd;
      }

      tempoEvents.sort(function (a, b) { return a.tick - b.tick; });
      var tempoMap = [];
      var accSec = 0;
      var prevTick = 0;
      var curUs = 500000;
      for (var i = 0; i < tempoEvents.length; i++) {
        var te = tempoEvents[i];
        if (te.tick > prevTick) {
          accSec += ((te.tick - prevTick) / division) * (curUs / 1e6);
          prevTick = te.tick;
        }
        curUs = te.usPerBeat;
        if (tempoMap.length && tempoMap[tempoMap.length - 1].tick === te.tick) {
          tempoMap[tempoMap.length - 1] = { tick: te.tick, time: accSec, usPerBeat: curUs };
        } else {
          tempoMap.push({ tick: te.tick, time: accSec, usPerBeat: curUs });
        }
      }

      function tickToSec(tk) {
        var lo = 0, hi = tempoMap.length - 1, idx = 0;
        while (lo <= hi) {
          var mid = (lo + hi) >> 1;
          if (tempoMap[mid].tick <= tk) { idx = mid; lo = mid + 1; }
          else { hi = mid - 1; }
        }
        var seg = tempoMap[idx];
        return seg.time + ((tk - seg.tick) / division) * (seg.usPerBeat / 1e6);
      }

      rawEvents.sort(function (a, b) {
        return a.tick !== b.tick ? a.tick - b.tick : a.order - b.order;
      });

      var programs = new Array(16).fill(0);
      var volumes = new Array(16).fill(100);
      var sustainDown = new Array(16).fill(false);
      var activeNotes = {};
      var sustainedNotes = [];
      var notes = [];

      function finishNote(entry, endTick) {
        var endTime = tickToSec(endTick);
        var dur = Math.max(0.06, Math.min(endTime - entry.time, 6.0));
        notes.push({
          time: entry.time,
          dur: dur,
          note: entry.note,
          vel: entry.vel,
          ch: entry.ch,
          program: entry.program
        });
      }

      for (var e = 0; e < rawEvents.length; e++) {
        var ev = rawEvents[e];
        if (ev.ch === 9) continue;
        if (ev.kind === "program") {
          programs[ev.ch] = ev.val;
        } else if (ev.kind === "volume") {
          volumes[ev.ch] = ev.val;
        } else if (ev.kind === "sustain") {
          var down = ev.val >= 64;
          if (sustainDown[ev.ch] && !down) {
            var remaining = [];
            for (var s = 0; s < sustainedNotes.length; s++) {
              if (sustainedNotes[s].ch === ev.ch) finishNote(sustainedNotes[s], ev.tick);
              else remaining.push(sustainedNotes[s]);
            }
            sustainedNotes = remaining;
          }
          sustainDown[ev.ch] = down;
        } else if (ev.kind === "noteOn") {
          var key = ev.ch + ":" + ev.note;
          if (activeNotes[key]) {
            finishNote(activeNotes[key], ev.tick);
          }
          activeNotes[key] = {
            time: tickToSec(ev.tick),
            note: ev.note,
            vel: (ev.vel / 127) * (volumes[ev.ch] / 127),
            ch: ev.ch,
            program: programs[ev.ch]
          };
        } else if (ev.kind === "noteOff") {
          var offKey = ev.ch + ":" + ev.note;
          var active = activeNotes[offKey];
          if (active) {
            delete activeNotes[offKey];
            if (sustainDown[ev.ch]) sustainedNotes.push(active);
            else finishNote(active, ev.tick);
          }
        }
      }

      var lastTick = rawEvents.length ? rawEvents[rawEvents.length - 1].tick : 0;
      Object.keys(activeNotes).forEach(function (k) { finishNote(activeNotes[k], lastTick); });
      sustainedNotes.forEach(function (sn) { finishNote(sn, lastTick); });

      notes.sort(function (a, b) { return a.time - b.time; });
      var totalDuration = 0;
      for (var n = 0; n < notes.length; n++) {
        var endT = notes[n].time + notes[n].dur;
        if (endT > totalDuration) totalDuration = endT;
      }
      return { notes: notes, duration: totalDuration };
    }

    var ctx = null;
    var masterGain = null;
    var playing = false;
    var loading = false;
    var tIdx = 0;
    var parsedCache = {};
    var schedTimer = null;
    var activeNodes = [];
    var playSessionId = 0;

    function ensureAudio() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx) {
        ctx = new AC();
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.005;
        comp.release.value = 0.18;
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.55;
        masterGain.connect(comp);
        comp.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume();
    }

    function stopAllVoices() {
      if (schedTimer) {
        clearInterval(schedTimer);
        schedTimer = null;
      }
      var now = ctx ? ctx.currentTime : 0;
      for (var i = 0; i < activeNodes.length; i++) {
        try {
          if (activeNodes[i].gain) {
            activeNodes[i].gain.cancelScheduledValues(now);
            activeNodes[i].gain.setTargetAtTime(0.0001, now, 0.02);
          }
          if (activeNodes[i].osc) activeNodes[i].osc.stop(now + 0.08);
        } catch (e) {}
      }
      activeNodes = [];
    }

    function midiToFreq(note) {
      return 440 * Math.pow(2, (note - 69) / 12);
    }

    function scheduleMidiNote(ev, startTime) {
      if (!ctx || !masterGain) return;
      var freq = midiToFreq(ev.note);
      var isWind = ev.program >= 72 && ev.program <= 79;
      var vel = Math.max(0.05, Math.min(1.0, ev.vel));
      var dur = ev.dur;

      var gain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      filter.type = "lowpass";

      var osc1 = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      var g2 = ctx.createGain();

      if (isWind) {
        // 温暖陶笛 / 长笛声部（适合 ありがとう… 主旋律）
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, startTime);
        g2.gain.setValueAtTime(0.08, startTime);
        filter.frequency.setValueAtTime(Math.min(4200, freq * 3.5), startTime);

        var peakW = 0.20 * vel;
        var attackW = Math.min(0.055, dur * 0.25);
        var relW = 0.18;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(peakW, startTime + attackW);
        gain.gain.setValueAtTime(peakW * 0.88, startTime + Math.max(attackW, dur));
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + relW);

        osc1.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        var stopW = startTime + dur + relW + 0.03;
        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(stopW);
        osc2.stop(stopW);
        var rec1 = { osc: osc1, gain: gain };
        var rec2 = { osc: osc2, gain: null };
        activeNodes.push(rec1, rec2);
        osc1.onended = function () {
          var idx = activeNodes.indexOf(rec1);
          if (idx >= 0) activeNodes.splice(idx, 1);
          var idx2 = activeNodes.indexOf(rec2);
          if (idx2 >= 0) activeNodes.splice(idx2, 1);
        };
      } else {
        // 柔和复古钢琴 / 八音盒声部
        osc1.type = "triangle";
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2, startTime);
        g2.gain.setValueAtTime(0.18, startTime);
        g2.gain.exponentialRampToValueAtTime(0.02, startTime + Math.min(0.45, dur + 0.15));

        var cutoff = Math.min(4800, Math.max(900, freq * (2.6 + vel * 2.2)));
        filter.frequency.setValueAtTime(cutoff, startTime);
        filter.frequency.exponentialRampToValueAtTime(Math.max(450, freq * 1.4), startTime + Math.min(1.6, dur + 0.4));

        var peakP = 0.22 * vel;
        var decayEnd = startTime + dur;
        var releaseP = 0.28;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(peakP, startTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0008, peakP * Math.pow(0.28, Math.min(dur, 2.5))), decayEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, decayEnd + releaseP);

        osc1.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        var stopP = decayEnd + releaseP + 0.03;
        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(stopP);
        osc2.stop(stopP);
        var recP1 = { osc: osc1, gain: gain };
        var recP2 = { osc: osc2, gain: null };
        activeNodes.push(recP1, recP2);
        osc1.onended = function () {
          var idx = activeNodes.indexOf(recP1);
          if (idx >= 0) activeNodes.splice(idx, 1);
          var idx2 = activeNodes.indexOf(recP2);
          if (idx2 >= 0) activeNodes.splice(idx2, 1);
        };
      }
    }

    function updateTrackLabel(tr, suffix) {
      var text = tr.name + (suffix || "");
      trackEl.textContent = text;
      trackEl.title = tr.name;
    }

    function loadTrack(tr) {
      if (parsedCache[tr.url]) return Promise.resolve(parsedCache[tr.url]);
      return fetch(tr.url)
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.arrayBuffer();
        })
        .then(function (buf) {
          var parsed = parseMidiFile(buf);
          parsedCache[tr.url] = parsed;
          return parsed;
        });
    }

    function startCurrentTrack() {
      var mySession = ++playSessionId;
      stopAllVoices();
      ensureAudio();
      var tr = tracks[tIdx];
      loading = true;
      updateTrackLabel(tr, " [加载中]");
      playBtn.textContent = "■ 停止";
      if (eqBars) eqBars.classList.add("playing");

      loadTrack(tr)
        .then(function (song) {
          if (!playing || mySession !== playSessionId) return;
          loading = false;
          updateTrackLabel(tr);
          var notes = song.notes;
          var startAt = ctx.currentTime + 0.08;
          var nextIdx = 0;
          var lookahead = 0.22;

          schedTimer = setInterval(function () {
            if (!playing || mySession !== playSessionId) return;
            var horizon = ctx.currentTime + lookahead;
            while (nextIdx < notes.length && (startAt + notes[nextIdx].time) <= horizon) {
              scheduleMidiNote(notes[nextIdx], startAt + notes[nextIdx].time);
              nextIdx++;
            }
            if (nextIdx >= notes.length && ctx.currentTime > startAt + song.duration + 0.6) {
              tIdx = (tIdx + 1) % tracks.length;
              startCurrentTrack();
            }
          }, 35);
        })
        .catch(function () {
          if (mySession !== playSessionId) return;
          loading = false;
          playing = false;
          updateTrackLabel(tr);
          playBtn.textContent = "▶ 播放";
          if (eqBars) eqBars.classList.remove("playing");
          showToast("MIDI 乐曲加载失败，请稍后重试");
        });
    }

    updateTrackLabel(tracks[tIdx]);

    playBtn.addEventListener("click", function () {
      if (!playing) {
        playing = true;
        startCurrentTrack();
      } else {
        playing = false;
        loading = false;
        playSessionId++;
        stopAllVoices();
        updateTrackLabel(tracks[tIdx]);
        playBtn.textContent = "▶ 播放";
        if (eqBars) eqBars.classList.remove("playing");
      }
    });

    nextBtn.addEventListener("click", function () {
      tIdx = (tIdx + 1) % tracks.length;
      updateTrackLabel(tracks[tIdx]);
      if (playing || loading) {
        playing = true;
        startCurrentTrack();
      }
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
