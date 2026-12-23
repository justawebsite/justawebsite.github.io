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
})();
