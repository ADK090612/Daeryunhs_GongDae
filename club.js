import "./quiz/theme.js";
import {floor,autoClose} from "./quiz/floor.js?v=4";
const $=id=>document.getElementById(id);
function menu(open){
  $("menu").setAttribute("aria-expanded",String(open));$("nav").classList.toggle("open",open);
}
$("menu").onclick=()=>menu(!$("nav").classList.contains("open"));
document.addEventListener("click",e=>{if(!e.target.closest("#menu"))menu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
$("contactOpen").onclick=()=>$("contactModal").showModal();
$("closeContact").onclick=()=>$("contactModal").close();
$("closeGuide").onclick=()=>$("guideModal").close();
$("copyBtn").onclick=async()=>{
  try{await navigator.clipboard.writeText($("phoneNumber").textContent);$("copyBtn").textContent="복사 완료"}
  catch{$("copyBtn").textContent="직접 복사하세요"}
  setTimeout(()=>{$("copyBtn").textContent="복사하기"},2200);
};
const links=Array.from($("nav").querySelectorAll("a"));
function highlight(){
  let active;
  for(const a of links)if(document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.4)active=a;
  if(window.scrollY+innerHeight>=document.body.scrollHeight-3)active=links[links.length-1];
  for(const a of links)if(a===active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
}
window.addEventListener("scroll",highlight,{passive:true});highlight();
async function list(){
  try{
    const res=await fetch("https://drhs-gd-quiz-2026.giftedwolf16.chatgpt.site/api/play",{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:'{"action":"info"}',signal:AbortSignal.timeout(8500)});
    const {exhibits}=await res.json();
    if(!res.ok||!exhibits?.length)throw Error();
    floor($("clubMap"),exhibits);
    $("details").textContent="배치도 확대";
    $("details").onclick=()=>{
      floor($("mapDialog"),exhibits);$("guideModal").showModal();autoClose($("guideModal"));
    };
  }catch{
    $("clubMap").innerHTML="<p>현재 전시 배치도를 불러올 수 없습니다.</p>";
    $("details").textContent="다시 불러오기";$("details").onclick=list;
  }
}
list();
