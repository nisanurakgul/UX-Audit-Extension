import { MESSAGE_TYPES, type ExtensionMessage } from "../shared/messaging";
import { deterministicScore, combinedScore } from "../shared/scoring";
import { validatePrinciples } from "../shared/scoring";

const analyzeButton = document.querySelector<HTMLButtonElement>("#analyze-btn")!;
const resultSection = document.querySelector<HTMLElement>("#result")!;
const resultTitle = document.querySelector<HTMLElement>("#result-title")!;
const resultUrl = document.querySelector<HTMLElement>("#result-url")!;
const statusEl = document.querySelector<HTMLElement>("#status")!;
const findingsEl = document.querySelector<HTMLOListElement>("#findings")!;
const exportButton = document.querySelector<HTMLButtonElement>("#export-btn")!;
let lastReport: unknown;
const consent=document.querySelector<HTMLInputElement>("#llm-consent")!;
const llmButton=document.querySelector<HTMLButtonElement>("#llm-btn")!;
findingsEl.addEventListener("click",async(e)=>{const li=(e.target as HTMLElement).closest("li[data-selector]");if(!li)return;const selector=li.getAttribute("data-selector")!;const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id)return;await chrome.scripting.executeScript({target:{tabId:tab.id},func:(sel)=>{document.querySelectorAll("[data-uxdoctor-highlight]").forEach(x=>{x.removeAttribute("data-uxdoctor-highlight");(x as HTMLElement).style.outline=""});const el=document.querySelector(sel) as HTMLElement|null;if(el){el.setAttribute("data-uxdoctor-highlight","true");el.style.outline="4px solid #f97316";el.style.outlineOffset="3px";el.scrollIntoView({behavior:"smooth",block:"center"})}},args:[selector]});});
consent.addEventListener("change",()=>{llmButton.disabled=!consent.checked});
llmButton.addEventListener("click",async()=>{if(!consent.checked||!lastReport)return;llmButton.disabled=true;setStatus("Checking page privacy before any external request…");try{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id)throw Error("No active tab");const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{const url=location.href;const body=(document.body?.innerText||"").slice(0,12000);const password=!!document.querySelector('input[type="password"]');const authForm=!!document.querySelector('form input[type="email"],form input[autocomplete="username"],form input[autocomplete="current-password"]');const sensitive=/login|sign.?in|account|patient|medical|portal|checkout|payment|billing/i.test(url)||password||authForm||/log out|sign out|my account|patient portal|medical record/i.test(body);const nodes=Array.from(document.querySelectorAll("main,header,nav,button,a[href],h1,h2,h3,[role=button]")).slice(0,200);const selector=(e:Element)=>{if(e.id)return `#${CSS.escape(e.id)}`;const parts:string[]=[];let n:Element|null=e;while(n&&n!==document.documentElement){let s=n.tagName.toLowerCase();const p=n.parentElement;if(p){const same=Array.from(p.children).filter(x=>x.tagName===n!.tagName);if(same.length>1)s+=`:nth-of-type(${same.indexOf(n)+1})`}parts.unshift(s);n=n.parentElement}return parts.join(" > ")};const scrub=(s:string)=>s.replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,"[EMAIL]").replace(/\b\d{6,}\b/g,"[NUMBER]").replace(/\b\+?\d[\d ().-]{7,}\d\b/g,"[PHONE]");return {sensitive,elements:nodes.map(e=>({selector:selector(e),text:scrub((e.textContent||"").trim()).slice(0,100),role:e.getAttribute("role")||e.tagName.toLowerCase(),visible:!!(e as HTMLElement).offsetWidth}))}}});if(result?.sensitive)throw Error("Page appears authenticated or sensitive; external analysis blocked");const response=await fetch("http://127.0.0.1:8787/analyze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({confirmed:true,sensitive:false,elements:result?.elements})});const data=await response.json();if(!response.ok)throw Error(data.error||"Backend error");const principles=validatePrinciples({principles:data.principles});const p=lastReport as any;p.norman={...data,principles};p.scoring=combinedScore(p.scoring.deterministic,principles);document.querySelector("#scores")!.textContent=`Deterministic ${p.scoring.deterministic} · Interpretive ${p.scoring.interpretive} · Combined ${p.scoring.score} (${p.scoring.formula})`;setStatus(`Claude evidence accepted: ${data.validation.accepted}; rejected: ${data.validation.rejected}`)}catch(e){setStatus(`Norman analysis unavailable; deterministic report remains available: ${(e as Error).message}`)}finally{llmButton.disabled=false}});

function setStatus(message: string) {
  statusEl.textContent = message;
}

function setLoading(isLoading: boolean) {
  analyzeButton.disabled = isLoading;
  analyzeButton.textContent = isLoading ? "Analyzing..." : "Analyze Current Page";
}

analyzeButton.addEventListener("click", () => {
  setStatus("");
  setLoading(true);
  resultSection.hidden = true;
  chrome.runtime.sendMessage({ type: MESSAGE_TYPES.ANALYZE_PAGE_REQUEST });
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if ((message as any).type === MESSAGE_TYPES.AUDIT_RESULT) {
    const report=(message as any).payload; lastReport=report; setLoading(false); resultTitle.textContent=report.title; resultUrl.textContent=report.url; findingsEl.replaceChildren();
    const counts={Critical:0,High:0,Medium:0,Low:0};for(const f of report.findings)counts[f.severity as keyof typeof counts]++;const det=deterministicScore(counts);report.scoring=combinedScore(det,null);document.querySelector("#scores")!.textContent=`Deterministic score: ${det}/100 (100 − severity penalties: Critical 20, High 12, Medium 6, Low 2). Interpretive score unavailable; combined score equals deterministic score.`;
    for(const f of report.findings){const li=document.createElement("li");li.dataset.selector=f.selector;li.tabIndex=0;li.setAttribute("role","button");li.textContent=`${f.title} — ${f.selector} — ${f.evidence} [click to highlight]`;findingsEl.append(li)}
    exportButton.disabled=false; resultSection.hidden=false; setStatus(`${report.findings.length} evidence-based findings. External analysis is off.`);
  }
  if (message.type === MESSAGE_TYPES.PAGE_INFO_RESULT) {
    setLoading(false);
    resultTitle.textContent = message.payload.title || "(no title)";
    resultUrl.textContent = message.payload.url;
    resultSection.hidden = false;
  }

  if (message.type === MESSAGE_TYPES.PAGE_INFO_ERROR) {
    setLoading(false);
    setStatus(message.payload.reason);
  }
});
exportButton.addEventListener("click",()=>{if(!lastReport)return;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(lastReport,null,2)],{type:"application/json"}));a.download="ux-doctor-report.json";a.click();URL.revokeObjectURL(a.href)});
