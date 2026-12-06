(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var DATA=null;
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var AR='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/\d/g,function(d){return AR[d]})}
function norm(t){
  t=String(t||'');
  t=t.replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-1632)});
  t=t.replace(/[\u0640\u064B-\u065F\u0670]/g,'');
  t=t.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
  return t.toLowerCase();
}
function normWords(t){return norm(t).replace(/لا/g,'ال').replace(/[^\u0621-\u064A0-9\s]/g,' ').split(/\s+/).filter(Boolean)}
function dayName(d){var p=d.split('/');return DAYS[new Date(Date.UTC(+p[2],+p[1]-1,+p[0])).getUTCDay()]}
function shortDate(d){var p=d.split('/');return ar(+p[0])+'/'+ar(+p[1])}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var idx=[];
function build(){idx=DATA.students.map(function(s){return {words:normWords(s[1])}})}
function search(q){
  var qn=norm(q).trim();
  if(!qn)return [];
  if(/^\d{3,}$/.test(qn)){
    var o=[];DATA.students.forEach(function(s,i){if(s[0].indexOf(qn)!==-1)o.push(i)});return o.slice(0,40);
  }
  var qw=normWords(q).map(function(x){return x==='حموده'?'حمدو':x});
  if(!qw.length)return [];
  var scored=[];
  for(var i=0;i<idx.length;i++){
    var w=idx[i].words,ok=true,score=0,pos=-1;
    for(var j=0;j<qw.length;j++){
      var hit=-1,k;
      for(k=0;k<w.length;k++){if(w[k]===qw[j]){hit=k;score+=3;break}}
      if(hit<0){for(k=0;k<w.length;k++){if(w[k].indexOf(qw[j])===0){hit=k;score+=2;break}}}
      if(hit<0&&qw[j].length>=3){for(k=0;k<w.length;k++){if(w[k].indexOf(qw[j])!==-1){hit=k;score+=1;break}}}
      if(hit<0){ok=false;break}
      if(hit>pos)score+=0.5;
      pos=hit;
    }
    if(ok){if(w[0]===qw[0])score+=1;scored.push([score,i])}
  }
  scored.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});
  return scored.map(function(x){return x[1]});
}
function mainCommittee(s){
  var c={},best=null,bn=0;
  s[3].forEach(function(r){c[r[1]]=(c[r[1]]||0)+1});
  for(var k in c){if(c[k]>bn){bn=c[k];best=k}}
  return best;
}
function renderResults(list,q){
  var wrap=$('results-wrap'),ul=$('results'),cnt=$('results-count');
  $('intro').hidden=!!q.trim();
  if(!q.trim()){wrap.hidden=true;return}
  wrap.hidden=false;
  if(!list.length){cnt.textContent='مفيش نتيجة. جرّب جزء تاني من الاسم.';ul.innerHTML='';return}
  var shown=list.slice(0,40);
  cnt.textContent=list.length===1?'نتيجة واحدة':(list.length>40?'أكتر من ٤٠ نتيجة، اكتب كلمة زيادة عشان تضيّق':ar(list.length)+' نتيجة، اختار اسمك');
  ul.innerHTML=shown.map(function(i){
    var s=DATA.students[i],m=mainCommittee(s);
    var seats=s[3].filter(function(r){return String(r[1])===m}).map(function(r){return r[2]});
    return '<li><button type="button" data-i="'+i+'"><span class="res-body"><span class="res-name">'+esc(s[1])+'</span>'+
      '<span class="res-meta"><span class="tag t-track">'+esc(DATA.tracks[s[4]-1])+'</span><span class="tag">جلوس '+esc(s[0])+'</span><span class="tag t-comm">لجنة '+ar(m)+'</span>'+
      '<span class="tag t-seat">مقعد '+ar(seats[0])+'</span></span></span>'+
      '<svg class="res-arrow" viewBox="0 0 24 24"><polyline points="15 6 9 12 15 18"></polyline></svg></button></li>';
  }).join('');
}
function showStudent(i,push){
  var s=DATA.students[i];
  $('screen-search').hidden=true;$('screen-student').hidden=false;
  $('st-name').textContent=s[1];$('bar-name').textContent=s[1];$('st-num').textContent=s[0];$('st-track').textContent=DATA.tracks[s[4]-1];
  var vip=s[0]==='826862519'&&document.body.classList.contains('barbie');$('vip-badge').hidden=!vip;$('vip-hello').hidden=!vip;$('vip-thanks').hidden=!vip;
  var comms={},halls={};
  s[3].forEach(function(r){comms[r[1]]=1;halls[DATA.halls[r[3]]]=1});
  var chips='<span class="chip c-green">'+esc(DATA.tracks[s[4]-1])+'</span><span class="chip c-green">'+ar(s[3].length)+' امتحانات</span>';
  Object.keys(comms).forEach(function(c){chips+='<span class="chip">لجنة '+ar(c)+'</span>'});
  Object.keys(halls).forEach(function(h){chips+='<span class="chip">'+esc(h)+'</span>'});
  $('st-chips').innerHTML=chips;
  var rows=s[3];
  $('summary-body').innerHTML=rows.map(function(r){
    var e=DATA.exams[r[0]];
    return '<tr><td class="c-date">'+shortDate(e[0])+'<small>'+dayName(e[0])+'</small></td>'+
      '<td class="c-sub">'+esc(e[2])+'<small>'+esc(e[1])+'</small></td>'+
      '<td class="c-num">'+ar(r[1])+'</td><td class="c-hall">'+esc(DATA.halls[r[3]])+'</td>'+
      '<td class="c-num c-seat"><span>'+ar(r[2])+'</span></td></tr>';
  }).join('');
  $('exams').innerHTML=rows.map(function(r,k){
    var e=DATA.exams[r[0]];
    var roster=(DATA.rosters[r[0]]||{})[r[1]]||[];
    var body=roster.map(function(x){
      var d=x[0]-r[2],cls='',badge='';
      if(d===0){cls='mine';badge='<span class="badge me">مقعدك</span>'}
      else if(Math.abs(d)<=2){cls='near';badge='<span class="badge nb">جنبك</span>'}
      return '<tr class="'+cls+'"><td>'+ar(x[0])+'</td><td>'+esc(DATA.students[x[1]][1])+(DATA.students[x[1]][4]!==s[4]?'<span class="badge nb">'+esc(DATA.tracks[DATA.students[x[1]][4]-1])+'</span>':'')+badge+'</td></tr>';
    }).join('');
    return '<div class="exam"><button type="button" class="exam-head"><span class="exam-t"><b>'+esc(e[2])+'</b><span>'+dayName(e[0])+' '+shortDate(e[0])+' · لجنة '+ar(r[1])+' · '+esc(DATA.halls[r[3]])+'</span></span>'+
      '<span class="exam-seat">مقعد '+ar(r[2])+'</span><svg class="exam-caret" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg></button>'+
      '<div class="exam-body"><p class="exam-meta">'+ar(roster.length)+' طالب في اللجنة، مرتبين بالمقعد</p>'+
      '<table class="roster"><thead><tr><th>المقعد</th><th>الاسم</th></tr></thead><tbody>'+body+'</tbody></table></div></div>';
  }).join('');
  $('toggle-all').textContent='افتح الكل';$('copy-msg').textContent='';
  window.scrollTo(0,0);
  if(push!==false){try{history.pushState({s:i},'')}catch(e){}}
  $('screen-student').dataset.i=i;
}
function backToSearch(){if(document.body.classList.contains('private'))return;$('screen-student').hidden=true;$('screen-search').hidden=false}
function copyText(){
  var s=DATA.students[+$('screen-student').dataset.i];
  var lines=[s[1],DATA.tracks[s[4]-1]+' · رقم الجلوس: '+s[0],''];
  s[3].forEach(function(r){var e=DATA.exams[r[0]];lines.push(dayName(e[0])+' '+e[0].slice(0,5)+' '+e[2]+': لجنة '+r[1]+'، '+DATA.halls[r[3]]+'، مقعد '+r[2])});
  lines.push('','(الجيران بالرقم، مش خريطة قاعة)');
  var t=lines.join('\n');
  function ok(){$('copy-msg').textContent='اتنسخ'}
  function fb(){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok()}catch(e){}document.body.removeChild(ta)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,fb)}else fb();
}

var fontOn=false;
var TW=['حنين','ابراهيم','حمدو'],TL=15;
function loadFont(){if(fontOn)return;fontOn=true;var k=document.createElement('link');k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap';document.head.appendChild(k)}
function progress(q){
  var w=normWords(q).map(function(x){return x==='حموده'?'حمدو':x});
  var m=0,full=0;
  for(var k=0;k<TW.length&&k<w.length;k++){
    if(TW[k].indexOf(w[k])===0&&w[k].length){m+=w[k].length;if(w[k]===TW[k])full++}else break;
  }
  return {p:m/TL,full:full===TW.length&&w.length===TW.length};
}
function theme(q,list){
  var r=progress(q),b=document.body;
  var fin=r.full&&(list||[]).some(function(i){return DATA.students[i][0]==='826862519'});
  var p=fin?1:Math.min(r.p,.93);
  b.style.setProperty('--p',p.toFixed(3));
  b.classList.toggle('t1',p>0);b.classList.toggle('t2',p>=.45);b.classList.toggle('barbie',fin);
  if(p>=.4)loadFont();
}
var HASH='840b9ea7e4a96a86df3ac49ab10ff5299ec066c07c7398ac20f67a2f5f488f60';
function privateEntry(){
  var f=new URLSearchParams(location.search).get('for');
  var done=function(){document.documentElement.className=''};
  if(!f||!window.crypto||!crypto.subtle||!window.TextEncoder){done();return}
  crypto.subtle.digest('SHA-256',new TextEncoder().encode(f)).then(function(b){
    var h=Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
    if(h!==HASH){done();return}
    var idx=-1;DATA.students.forEach(function(s,i){if(s[0]==='826862519')idx=i});
    if(idx<0){done();return}
    document.body.classList.add('barbie','private');
    loadFont();document.body.style.setProperty('--p','1');
    $('screen-search').hidden=true;
    var w=$('welcome');w.hidden=false;done();
    $('intro-note').textContent='';
    var go=function(){
      if(w.classList.contains('out'))return;
      w.classList.add('out');document.body.classList.add('revealed');
      showStudent(idx,false);
      setTimeout(function(){w.hidden=true},500);
    };
    w.addEventListener('click',go);
    w.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')go()});
  },done);
}
function init(){
  var q=$('q'),t=null;
  q.addEventListener('input',function(){
    $('clear').hidden=!q.value;clearTimeout(t);
    t=setTimeout(function(){var l=search(q.value);theme(q.value,l);renderResults(l,q.value)},80);
  });
  $('clear').addEventListener('click',function(){q.value='';$('clear').hidden=true;theme('',[]);renderResults([],'');q.focus()});
  $('results').addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(b)showStudent(+b.dataset.i)});
  $('back').addEventListener('click',function(){if(history.state&&history.state.s!==undefined)history.back();else backToSearch()});
  window.addEventListener('popstate',backToSearch);
  $('exams').addEventListener('click',function(e){var h=e.target.closest('.exam-head');if(h)h.parentNode.classList.toggle('open')});
  $('toggle-all').addEventListener('click',function(){
    var all=document.querySelectorAll('#exams .exam');
    var anyClosed=Array.prototype.some.call(all,function(x){return !x.classList.contains('open')});
    Array.prototype.forEach.call(all,function(x){x.classList.toggle('open',anyClosed)});
    this.textContent=anyClosed?'اقفل الكل':'افتح الكل';
  });
  $('copy').addEventListener('click',copyText);
  $('intro-note').textContent=ar(DATA.students.length)+' طالب في الجدول (انتظام وانتساب عادي وانتساب موجه).';
  var p=new URLSearchParams(location.search);
  if(p.get('q'))theme(p.get('q'),search(p.get('q')));
  if(p.get('i')!==null&&DATA.students[+p.get('i')]){showStudent(+p.get('i'),false);if(p.get('open'))document.getElementById('toggle-all').click()}
  else if(p.get('q')){q.value=p.get('q');theme(q.value);q.dispatchEvent(new Event('input'))}
}
$('loading').classList.add('on');
fetch('data.json?v=20261206g',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
  DATA=d;build();init();privateEntry();$('loading').classList.remove('on');
}).catch(function(){$('loading').textContent='حصلت مشكلة في التحميل. حدّث الصفحة.'});
})();
