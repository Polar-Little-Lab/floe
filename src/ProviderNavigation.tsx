import {createContext,useCallback,useContext,useMemo,useRef,useLayoutEffect,type ReactNode,type RefObject} from 'react';
type NavigationOptions={preserveWorkspaceDraft?:boolean};
type Guard=(proceed:()=>void,cancel?:()=>void,options?:NavigationOptions)=>void;
type Navigation={register:(id:symbol,guard:Guard)=>()=>void;request:Guard};
const Context=createContext<Navigation|null>(null);
export type ProviderLeaveGuard=RefObject<Guard|null>;
export function ProviderNavigation({children,leaveGuard}:{children:ReactNode;leaveGuard?:ProviderLeaveGuard}){
 const guards=useRef(new Map<symbol,Guard>());
 const register=useCallback((id:symbol,guard:Guard)=>{guards.current.set(id,guard);return()=>{if(guards.current.get(id)===guard)guards.current.delete(id);};},[]);
 const request=useCallback((proceed:()=>void,cancel?:()=>void,options?:NavigationOptions)=>{
  const entries=[...guards.current.keys()];
  const next=(index:number)=>{if(index===entries.length){proceed();return;}const guard=guards.current.get(entries[index]);if(!guard){next(index+1);return;}guard(()=>next(index+1),cancel,options);};
  next(0);
 },[]);
 useLayoutEffect(()=>{if(!leaveGuard)return;leaveGuard.current=request;return()=>{leaveGuard.current=null;};},[leaveGuard,request]);
 const value=useMemo(()=>({register,request}),[register,request]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useProviderNavigation(){return useContext(Context);}
