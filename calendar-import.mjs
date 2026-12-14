const KEY="desk-icloud-ics-events";
const $=id=>document.getElementById(id);
function parseDate(value){
  const v=value.trim();
  if(/^\d{8}$/.test(v)) return {time:Date.UTC(+v.slice(0,4),+v.slice(4,6)-1,+v.slice(6,8)),allDay:true};
  const m=v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if(!m)return null;
  const [,y,mo,d,h,mi,s="00",z]=m;
  const time=z?Date.UTC(+y,+mo-1,+d,+h,+mi,+s):new Date(+y,+mo-1,+d,+h,+mi,+s).getTime();
  return {time,allDay:false};
}
function unescapeText(s){return s.replace(/\\n/gi,"\n").replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\\\/g,"\\");}
function parseICS(text){
 const lines=text.replace(/\r\n/g,"\n").replace(/\r/g,"\n").replace(/\n[ \t]/g,"").split("\n");
 const events=[];let item=null;
 for(const line of lines){
  if(line==="BEGIN:VEVENT"){item={};continue}
  if(line==="END:VEVENT"&&item){
   const start=parseDate(item.DTSTART?.value||"");const end=parseDate(item.DTEND?.value||"");
   if(start&&item.SUMMARY){events.push({id:"icloud-"+events.length+"-"+start.time,title:unescapeText(item.SUMMARY.value),start:start.time,end:end?.time||start.time+3600000,allDay:start.allDay,location:unescapeText(item.LOCATION?.value||""),meet:""})}item=null;continue;
  }
  if(!item)continue;
  const p=line.indexOf(":");if(p<0)continue;
  const left=line.slice(0,p),value=line.slice(p+1),key=left.split(";")[0];
  if(["DTSTART","DTEND","SUMMARY","LOCATION"].includes(key))item[key]={value,left};
 }
 return events.sort((a,b)=>a.start-b.start);
}
function load(){try{const data=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(data)?data:[]}catch{return []}}
function refresh(){const events=load();document.dispatchEvent(new CustomEvent("deskicscalendar",{detail:events}));const label=$("icsStatus");if(label)label.textContent=events.length?`${events.length}件の予定を読み込み済み`:"まだ予定を読み込んでいません";}
const input=$("icsFile");
$("importCalendar").onclick=()=>input.click();
input.onchange=async()=>{
 const file=input.files?.[0];if(!file)return;
 try{const events=parseICS(await file.text());if(!events.length)throw Error("予定が見つかりませんでした。ICS形式のファイルを選んでください。");localStorage.setItem(KEY,JSON.stringify(events));refresh();$("icsStatus").textContent=`${events.length}件の予定を読み込みました。`;}
 catch(e){$("icsStatus").textContent=e.message||"読み込めませんでした。"}
 input.value="";
};
$("clearCalendar").onclick=()=>{localStorage.removeItem(KEY);refresh();};
refresh();
