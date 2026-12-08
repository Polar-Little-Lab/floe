/** Focus a transition destination once it is mounted and no longer masked. */
export function focusWhenAvailable(root:HTMLElement,resolve:()=>HTMLElement|null|undefined,onFocused?:()=>void):()=>void {
 let stopped=false;
 const stop=()=>{stopped=true;observer.disconnect();};
 const focus=()=>{
  if(stopped)return;
  const target=resolve();
  if(!target?.isConnected||target.closest('[inert],[hidden]')||target.matches(':disabled')||!target.getClientRects().length)return;
  const style=getComputedStyle(target);
  if(style.visibility==='hidden'||style.visibility==='collapse')return;
  target.focus({preventScroll:true});
  if(document.activeElement===target){stop();onFocused?.();}
 };
 const observer=new MutationObserver(focus);
 observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','hidden','disabled','class','style']});
 focus();return stop;
}
