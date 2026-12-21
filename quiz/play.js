const app=document.querySelector("#app");
const phone=document.body.dataset.mode==="phone";
const base=phone?"https://drhs-gd-quiz-2026.giftedwolf16.chatgpt.site":"";
const phoneURL="https://adk090612.github.io/Daeryunhs_GongDae/quiz/";
const source=phone?"phone":"kiosk";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icons={
  kiosk:'<rect x="3" y="3" width="18" height="14" rx="3"/><path d="M12 17v4M7 21h10M7 7h10"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  full:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  logout:'<path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/>',
  plus:'<path d="M12 5v14m-7-7h14"/>', x:'<path d="M6 6l12 12M6 18 18 6"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  edit:'<path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 1 1 14 0v2M16 4a4 4 0 0 1 0 8m2 2q4 1 4 7"/>',
  list:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 8h6m-6 4h6m-6 4h3"/>',
  qr:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h3v3h4v4m-7-1v1m7-7v1"/>'
};
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24">${icons[id]}</svg>`;
let account=null, info, state, ticket, screen="", activity=Date.now(), version=0, toastId;
const roles={master:"마스터",admin:"관리자",kiosk:"키오스크"};
const set=(id,fn)=>{const b=$("#"+id);if(b)b.onclick=fn};
function notice(msg){
  const n=$("#toast"); n.textContent=msg;n.hidden=false;clearTimeout(toastId);
  toastId=setTimeout(()=>{n.hidden=true},4200);
}
async function api(action,data={},device=false){
  let res,json;
  try{
    res=await fetch(base+(device?"/api/device":"/api/play"),{method:"POST",credentials:phone?"omit":"same-origin",
      headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,action}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
    json=await res.json();
  }catch{throw Error("서버에 연결할 수 없습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.")}
  if(!res.ok){
    if(res.status===401 && action!=="login" && account){account=null;home()}
    throw Error(json.error||"처리할 수 없습니다. 다시 시도해 주세요.");
  }
  return json;
}
const staff=(action,data)=>api(action,data,true);
function submit(form,fn){
  form.onsubmit=async e=>{
    e.preventDefault(); if(form.getAttribute("aria-busy")==="true")return;
    const btn=form.querySelector('button[type="submit"]'),problem=form.querySelector('[role="alert"]');
    form.setAttribute("aria-busy","true");if(btn)btn.disabled=true;if(problem)problem.textContent="";
    try{await fn(Object.fromEntries(new FormData(form)),form)}
    catch(err){if(problem&&form.isConnected)problem.textContent=err.message;else notice(err.message)}
    finally{form.removeAttribute("aria-busy");if(btn)btn.disabled=false}
  };
}
app.innerHTML=`<div class="sky"></div><header></header><main tabindex="-1"></main><div id="toast" hidden role="status"></div><dialog></dialog>`;
const main=$("main"), dialog=$("dialog");
function modal(title,body){
  dialog.innerHTML=`<div class="bar"><h2>${esc(title)}</h2><button class="icon" aria-label="닫기" id="close">${icon("x")}</button></div>${body}`;
  set("close",()=>dialog.close());dialog.showModal();
}
dialog.addEventListener("close",()=>{if(!dialog.open)dialog.replaceChildren()});
function confirmAction(title,msg,label,fn){
  modal(title,`<p>${esc(msg)}</p><div class="actions"><button id="cancel">취소</button><button id="proceed" class="danger">${esc(label)}</button></div>`);
  set("cancel",()=>dialog.close());
  set("proceed",async e=>{e.currentTarget.disabled=true;dialog.close();try{await fn()}catch(err){notice(err.message)}});
}
async function logout(){
  await staff("logout"); account=null; home();
}
function header(){
  const user=account?`<span class="device">${esc(account.label)}</span>`:"";
  const operating=account&&account.role!=="kiosk";
  const active=["form","question","finish"].includes(screen);
  $("header").innerHTML=`<div class="brand"><b>0:</b><span>공대</span><i></i>대륜고등학교</div>
  <div class="tools">${phone?'<a href="../">공대 홈</a>':active?"":`${user}<button id="full" class="icon" title="전체 화면" aria-label="전체 화면">${icon("full")}</button>
  ${account?`<button id="exit" class="quiet" aria-label="기기 로그아웃">${icon("logout")}<span>${operating?"로그아웃":"기기 종료"}</span></button>`:
  `<button id="login" class="quiet">${icon("lock")}기기 로그인</button>`}`}</div>`;
  set("full",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice("이 브라우저에서는 전체 화면을 사용할 수 없습니다.")}});
  set("login",login);
  set("exit",()=>confirmAction("로그아웃할까요?","이 기기를 다시 사용하려면 로그인해야 합니다.","로그아웃",logout));
}
function draw(next,html){
  version++; screen=next; activity=Date.now();dialog.close();header();
  main.className=next;main.innerHTML=html;window.scrollTo(0,0);main.focus({preventScroll:true});
}
function login(){
  modal("기기 로그인",`<p>발급받은 계정의 권한에 따라 키오스크, 관리자 또는 마스터 화면이 열립니다.</p>
    <form autocomplete="off" id="auth"><label>아이디<input name="username" autocapitalize="off" maxlength="32" required autofocus></label>
    <label>비밀번호<input type="password" name="password" maxlength="128" autocomplete="off" required></label><p role="alert"></p>
    <button type="submit" class="primary wide">로그인</button></form>`);
  submit($("#auth"),async d=>{const data=await staff("login",d);account=data.account;home()});
}
function qr(){
  modal("내 기기에서 풀기",`<p>휴대폰 카메라로 QR 코드를 스캔하면 공대 홈페이지에서 퀴즈가 열려요.</p>
    <img class="qr" src="/phone-qr.svg" alt="공대 퀴즈 참여 QR 코드"><a class="button primary wide" href="${phoneURL}" target="_blank" rel="noreferrer">공대 홈페이지에서 열기</a>`);
}
function reset(){state=ticket=undefined}
async function home(){
  reset();draw("loading","퀴즈를 준비하고 있습니다.");
  const id=version;
  try{
    const [quiz,session]=await Promise.all([api("info"),phone?null:staff("session")]);
    if(id!==version)return;
    info=quiz;account=session?.account||null;
    if(account&&account.role!=="kiosk"){
      const {manage}=await import("./manage.js");
      if(id!==version)return;
      return await manage({staff,account,draw,main,submit,notice,modal,dialog,confirmAction,$,set,esc,icon,roles,home});
    }
    const sub=phone?"내 기기에서 바로 참여해 보세요.":"어디에서 퀴즈를 풀까요?";
    const disabled=info.enabled?"":"disabled";
    draw("home",`<section class="hero">
      <div class="copy"><div class="eyebrow"><span></span> 2026 대륜제</div>
      <h1 class="${quiz.title.length>8?"long":""}">${esc(info.title)}<em>.</em></h1>
      <p>${info.enabled?sub:"지금은 퀴즈 참여를 쉬고 있어요."}</p></div>
      <img src="./orbit.svg" alt="" class="orbit" fetchpriority="high">
      <div class="start"><div class="choices">
        ${phone?`<button class="primary" id="begin" ${disabled}>${icon("edit")}퀴즈 시작하기</button>`:
        `<button class="primary" id="begin" ${disabled}>${icon("kiosk")}키오스크로 풀기</button>
        <button class="secondary" id="mobile" ${disabled}>${icon("phone")}내 기기에서 풀기</button>`}
      </div><span class="count">총 ${quiz.total}문항 <i></i> ${phone?"공학을 사랑하는 대륜인들":account?"기기 로그인 완료":"키오스크는 기기 로그인 후 이용할 수 있어요."}</span></div>
    </section><footer><span>공학을 사랑하는 대륜인들</span><span>DAERYUN HIGH SCHOOL</span></footer>`);
    set("begin",()=>phone||account?.role==="kiosk"?register():login());
    set("mobile",qr);
  }catch(e){
    if(id===version||screen==="admin"){
      draw("loading",`<div><p>${esc(e.message)}</p><button id="retry">다시 연결</button></div>`);
      set("retry",home);
    }
  }
}
function register(){
  ticket=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
  draw("form",`<form autocomplete="off" id="register" class="panel">
    <div class="bar"><h2>참가자 정보</h2><button class="icon" id="back" type="button" aria-label="처음으로">${icon("x")}</button></div>
    <p>${esc(info.title)} · 총 ${info.total}문항</p>
    <div class="pair"><label>학교(소속)<input name="school" maxlength="60" placeholder="학교 또는 소속명" required></label>
    <label>이름<input name="name" maxlength="32" placeholder="이름" required></label></div>
    <div class="pair"><label>반<input name="classroom" placeholder="예) 2학년 3반" maxlength="12" required></label>
    <label>번호<input name="number" inputmode="numeric" pattern="[0-9]{1,6}" maxlength="6" placeholder="예) 15" required></label></div>
    <fieldset><legend>연락처</legend><div class="switch"><label><input name="channel" type="radio" value="tel" checked>전화번호</label>
    <label><input name="channel" type="radio" value="email">이메일</label></div>
    <input type="tel" name="contact" id="contact" aria-label="연락처" maxlength="160" placeholder="010-0000-0000" required></fieldset>
    <details><summary>개인정보 수집 및 이용 안내</summary><p>공대 부스 운영진은 참가자 확인과 결과 안내를 위해 학교(소속), 반, 번호, 이름, 연락처 한 가지, 응답과 정오, 참여 시각 및 이용 경로를 기록합니다. 시작 후 7일이 지나면 다음 서버 요청 시 운영 DB에서 삭제합니다. 조기 삭제는 부스 담당자에게 요청하세요. 동의하지 않으면 등록할 수 없습니다. 만 14세 미만은 정보를 입력하지 말고 보호자와 부스에 문의하세요.</p></details>
    <label class="check"><input name="consent" type="checkbox" required>개인정보 수집 및 이용에 동의합니다.</label>
    <p role="alert"></p><button class="primary wide" type="submit">등록하고 시작하기</button></form>`);
  set("back",home);
  for(const r of document.querySelectorAll('[name="channel"]'))r.onchange=()=>{
    const el=$("#contact");el.value="";el.type=r.value;el.placeholder=r.value==="tel"?"010-0000-0000":"name@example.com";el.focus();
  };
  const id=version;
  submit($("#register"),async d=>{
    const a=await api("start",{...d,consent:d.consent==="on",revision:info.revision,ticket,source});
    if(version===id){state=a;question()}
  });
}
function question(){
  const q=state.question;
  if(!q)return finish();
  const n=state.index+1;
  draw("question",`<form class="panel" autocomplete="off" id="respond">
    <div class="bar"><b class="accent">문제 ${n} / ${state.total}</b><button class="quiet" type="button" id="quit">그만 풀기</button></div>
    <progress max="${state.total}" value="${n}"></progress><h2>${esc(q.prompt)}</h2>
    ${q.type==="short"?`<label>단답형<input name="answer" required maxlength="120" placeholder="답을 입력하세요" autocapitalize="off"></label>`:
    `<fieldset class="answers"><legend>보기 중 하나를 선택하세요.</legend>${q.options.map((v,i)=>`<label><input type="radio" name="answer" value="${i}" required><b>${i+1}</b><span>${esc(v)}</span></label>`).join("")}</fieldset>`}
    <p role="alert"></p><button class="primary wide" type="submit">${n===state.total?"제출하고 결과 보기":"제출하고 다음 문제"}</button></form>`);
  set("quit",()=>confirmAction("여기서 그만 풀까요?","지금까지 제출한 답은 서버에 남습니다. 이 화면에서는 이어서 풀 수 없습니다.","그만 풀기",home));
  const id=version;
  submit($("#respond"),async d=>{
    const a=await api("answer",{source,ticket,index:state.index,answer:q.type==="short"?d.answer:Number(d.answer)});
    if(version===id){state=a;question()}
  });
}
function finish(){
  draw("finish",`<section class="panel center"><div class="medal">${icon("check")}</div><h2>퀴즈를 마쳤어요!</h2>
    <p>총 ${state.total}문제 중</p><strong class="score">${state.score}문제 정답</strong>
    <div class="marks">${state.marks.map((x,i)=>`<span class="${x?"yes":"no"}">${i+1}번 ${x?"정답":"오답"}</span>`).join("")}</div>
    <p>제출한 답과 채점 결과가 저장됐어요.</p><button class="primary wide" id="done">처음으로</button>
    ${phone?"":'<p class="minor">30초 후 처음 화면으로 돌아갑니다.</p>'}</section>`);
  reset();set("done",home);
}
for(const e of ["keydown","pointerdown","input","touchstart"])document.addEventListener(e,()=>activity=Date.now(),{passive:true});
let polling=false;
setInterval(async()=>{
  const idle=Date.now()-activity;
  if(!phone&&((["form","question"].includes(screen)&&idle>180000)||(screen==="finish"&&idle>30000)))return home();
  if(!phone && screen==="home" && dialog.open && idle>60000)dialog.close();
  if(account&&Date.now()>account.expires&&screen!=="loading")return home();
},1000);
setInterval(async()=>{
  if(polling||screen==="loading"||document.hidden)return;
  const id=version;polling=true;
  try{
    if(account){
      const result=await staff("session");
      if(id!==version)return;
      if(result.account?.username!==account.username || result.account?.expires!==account.expires)return home();
    }
    if(screen==="home"&&!dialog.open){
      const fresh=await api("info");
      if(id===version && fresh.revision!==info.revision)return home();
    }
  }catch{if(screen==="admin"&&id===version)home()}
  finally{polling=false}
},20000);
window.addEventListener("pageshow",e=>{if(e.persisted)home()});
home();
