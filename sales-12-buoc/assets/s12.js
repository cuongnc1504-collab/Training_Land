/* Bộ Quy trình Bán hàng 12 bước · Team SCD */
(function(){
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbyvc6QmVYdeyCPVMOUilf4wh0aJxMtR3BcmI2x-HdzaPuuM1_TWFEyCy7kzSNkWtNTeAw/exec";
  var PAGE = document.body.getAttribute("data-page") || "sales-12-buoc";
  var KEY_USER = "s12_user";
  function store(k,v){ try{localStorage.setItem(k,JSON.stringify(v));}catch(e){} }
  function load(k){ try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;} }
  try{ if(/[?&](reset|login)\b/.test(location.search)){ localStorage.removeItem(KEY_USER); } }catch(e){}
  var user = load(KEY_USER);
  function send(event, extra){
    if(!ENDPOINT || !user) return;
    try{
      var body = new URLSearchParams(Object.assign({event:event,gad:user.gad,ga:user.ga,page:PAGE,ua:navigator.userAgent.slice(0,150)}, extra||{}));
      fetch(ENDPOINT,{method:"POST",mode:"no-cors",body:body,keepalive:true}).catch(function(){});
    }catch(e){}
  }
  window.S12 = {send:send, load:load, store:store, user:function(){return user;}};

  function showWho(){
    var w = document.getElementById("who"); if(!w || !user) return;
    w.textContent = "";
    var s = document.createElement("span"); s.textContent = user.gad + " · " + user.ga; w.appendChild(s);
    w.appendChild(document.createElement("br"));
    var a = document.createElement("a"); a.href = "#"; a.textContent = "Đổi người xem";
    a.addEventListener("click", function(e){ e.preventDefault(); try{localStorage.removeItem(KEY_USER);}catch(err){} location.reload(); });
    w.appendChild(a);
  }
  function buildGate(){
    var g = document.createElement("div"); g.className = "gate"; g.id = "gate";
    g.innerHTML = '<div class="gate-card" role="dialog" aria-modal="true" aria-labelledby="gT">'
      + '<div class="gate-hero"><span class="k">Team SCD · GAD Executive+</span><h2 id="gT">Bộ Quy trình Bán hàng 12 bước</h2><p>Trọn bộ 12 bước của Thầy Jim: kịch bản, công cụ và cách triển khai tại GA.</p></div>'
      + '<form class="gate-body" id="gateForm" novalidate>'
      + '<label class="field"><span>Tên GAD/AD/EXCO</span><input id="inGad" autocomplete="name" placeholder="Ví dụ: Nguyễn Văn A"></label>'
      + '<label class="field"><span>Tên GA</span><input id="inGa" placeholder="Ví dụ: GA Sài Gòn 1"></label>'
      + '<div class="err" id="gateErr"></div>'
      + '<button class="btn full" type="submit">Vào xem bộ 12 bước →</button>'
      + '<p class="privacy">🔒 Tên và GA được ghi nhận để Team SCD đồng hành, hỗ trợ GA kịp thời.</p>'
      + '</form></div>';
    document.body.appendChild(g);
    document.getElementById("gateForm").addEventListener("submit", function(e){
      e.preventDefault();
      var a = document.getElementById("inGad").value.trim(), b = document.getElementById("inGa").value.trim();
      if(a.length < 2 || b.length < 2){ document.getElementById("gateErr").textContent = "Vui lòng nhập đầy đủ Tên và Tên GA."; return; }
      user = {gad:a, ga:b}; store(KEY_USER, user); g.remove(); showWho(); send("view",{note:"lần đầu"});
    });
    setTimeout(function(){ var i=document.getElementById("inGad"); if(i) i.focus(); }, 300);
  }
  if(user && user.gad && user.ga){ showWho(); send("view",{note:"quay lại"}); } else { buildGate(); }

  /* nút chép lời thoại */
  function copyText(t){
    try{ var ta=document.createElement("textarea"); ta.value=t; ta.setAttribute("readonly",""); ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); }catch(e){}
    try{ if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).catch(function(){}); }catch(e){}
  }
  document.querySelectorAll(".say").forEach(function(box){
    var q = box.querySelector("q"); if(!q) return;
    var b = document.createElement("button"); b.type="button"; b.className="cp"; b.textContent="Chép";
    b.addEventListener("click", function(){ copyText(q.textContent.trim()); b.textContent="✓ Đã chép"; setTimeout(function(){b.textContent="Chép";},1500); send("click",{note:"chép lời thoại: "+(box.querySelector(".lb")||{}).textContent}); });
    box.appendChild(b);
  });
  document.querySelectorAll("details.q").forEach(function(d){ d.addEventListener("toggle", function(){ if(d.open) send("click",{note:"mở: "+d.querySelector("summary").textContent.trim().slice(0,80)}); }); });
  /* strip: cuộn tới bước đang xem */
  var on = document.querySelector(".strip a.on"); if(on && on.scrollIntoView){ try{ on.parentNode.scrollLeft = on.offsetLeft - 40; }catch(e){} }

  /* ===== Tự đánh giá 12 bước ===== */
  var as = document.getElementById("assess");
  if(as){
    var KEY_A = "s12_assess", sc = load(KEY_A) || {};
    var rows = as.querySelectorAll(".as-row");
    function render(){
      rows.forEach(function(r){ var k=r.dataset.k; r.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", +b.dataset.v === sc[k]); }); });
      var done = Object.keys(sc).length, out = document.getElementById("asOut");
      if(done < 12){ out.innerHTML = '<p class="muted">Đã chấm <b>'+done+'/12</b> bước. Chấm đủ 12 bước để xem 2 bước GA nên ưu tiên.</p>'; document.getElementById("asSend").hidden = true; return; }
      var arr = []; rows.forEach(function(r){ arr.push({k:r.dataset.k, n:+r.dataset.n, t:r.dataset.t, v:sc[r.dataset.k], h:r.dataset.h}); });
      var ph = [[1,2,3,"Tìm khách"],[4,5,6,"Hiểu khách"],[7,8,9,"Chốt"],[10,11,12,"Giữ khách & nhân nguồn"]].map(function(p){ var s=(sc["b"+p[0]]+sc["b"+p[1]]+sc["b"+p[2]])/3; return '<li><b>'+p[3]+'</b>: '+s.toFixed(1).replace(".",",")+' / 5</li>'; }).join("");
      var low = arr.slice().sort(function(a,b){ return a.v - b.v || a.n - b.n; }).slice(0,2);
      out.innerHTML = '<h3 style="font-size:17px;margin-bottom:8px">2 bước GA nên ưu tiên luyện</h3><ol>'
        + low.map(function(x){ return '<li><a href="'+x.h+'">Bước '+x.n+' · '+x.t+'</a> ('+x.v+'/5)</li>'; }).join("")
        + '</ol><p class="small muted" style="margin-top:10px">Điểm trung bình theo giai đoạn:</p><ul class="small">'+ph+'</ul>'
        + '<p class="small muted">Gợi ý: họp MOA tuần này chọn 1 trong 2 bước trên, dùng phần "Tự kiểm & bài tập" của bước đó.</p>';
      document.getElementById("asSend").hidden = false;
    }
    rows.forEach(function(r){ r.querySelectorAll("button").forEach(function(b){ b.addEventListener("click", function(){ sc[r.dataset.k] = +b.dataset.v; store(KEY_A, sc); render(); }); }); });
    var sendBtn = document.getElementById("asSend");
    sendBtn.addEventListener("click", function(){
      var note = "tự đánh giá: " + Object.keys(sc).sort(function(a,b){return +a.slice(1) - +b.slice(1);}).map(function(k){ return k.toUpperCase()+"="+sc[k]; }).join(" ");
      send("assess",{note:note}); sendBtn.textContent = "✓ Đã gửi cho Team SCD"; sendBtn.disabled = true;
    });
    var rs = document.getElementById("asReset"); if(rs) rs.addEventListener("click", function(){ sc = {}; store(KEY_A, sc); sendBtn.textContent="Gửi kết quả cho Team SCD"; sendBtn.disabled=false; render(); });
    render();
  }

  /* ===== Phễu của GA ===== */
  var cTvv = document.getElementById("cTvv");
  if(cTvv){
    var base = [15,10,5,3,1,3];
    function calc(){ var n = Math.max(0, parseInt(cTvv.value,10)||0); document.querySelectorAll("[data-fx]").forEach(function(el,i){ el.textContent = (base[+el.dataset.fx]*n).toLocaleString("vi-VN"); }); }
    cTvv.addEventListener("input", calc); calc();
  }

  /* ===== Thư viện tải về ===== */
  var dlForm = document.getElementById("dlForm");
  if(dlForm){
    var KEY_Z = "s12_zalo", inZ = document.getElementById("inZalo"), zErr = document.getElementById("zErr");
    var list = document.getElementById("files"), lock = document.getElementById("zLock"), MODE = "sdt";
    var saved = load(KEY_Z); if(saved && inZ) inZ.value = saved;
    function norm(s){ var d=String(s||"").replace(/[^\d+]/g,""); if(d.indexOf("+84")===0) d="0"+d.slice(3); else if(d.indexOf("84")===0&&d.length===11) d="0"+d.slice(2); return d; }
    function open(){ dlForm.hidden = true; list.hidden = false; }
    function apply(m){ MODE = (m==="mo"||m==="khoa") ? m : "sdt"; lock.hidden = MODE!=="khoa"; dlForm.hidden = MODE!=="sdt"; if(MODE==="mo") open(); if(MODE==="khoa"){ list.hidden = true; } else if(MODE==="sdt" && saved){ open(); } }
    apply("sdt");
    try{ fetch("config.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).then(function(c){ if(c && c.tai_kich_ban) apply(String(c.tai_kich_ban).trim().toLowerCase()); }).catch(function(){}); }catch(e){}
    dlForm.addEventListener("submit", function(e){ e.preventDefault(); var p = norm(inZ.value);
      if(!/^0[35789]\d{8}$/.test(p)){ zErr.textContent = "Số Zalo chưa đúng – nhập 10 số, ví dụ 0912 345 678."; inZ.focus(); return; }
      zErr.textContent = ""; store(KEY_Z, p); saved = p; send("download",{note:"mở thư viện tải về · Zalo "+p}); open(); });
    list.querySelectorAll("a[download]").forEach(function(a){ a.addEventListener("click", function(){ send("download",{note:"tải "+a.getAttribute("href")}); }); });
  }
})();
