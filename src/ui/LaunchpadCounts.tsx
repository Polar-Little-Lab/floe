import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
import type {TaskCount,TaskCountKind,TaskCounts} from '../launchpadCounts';
type Reports=Record<string,TaskCounts>;
type Report=(scope:string,kind:TaskCountKind,count:TaskCount|undefined)=>void;
const CountsContext=createContext<{reports:Reports;report:Report}|null>(null);
export function LaunchpadCounts({children}:{children:ReactNode}){
 const [reports,setReports]=useState<Reports>({});
 const report=useCallback<Report>((scope,kind,count)=>setReports(previous=>{
  const old=previous[scope]?.[kind];
  if(old?.value===count?.value&&old?.partial===count?.partial&&old?.stale===count?.stale)return previous;
  const next={...previous[scope]};
  if(count)next[kind]=count;else delete next[kind];
  const result={...previous};
  if(Object.keys(next).length)result[scope]=next;else delete result[scope];
  return result;
 }),[]);
 const value=useMemo(()=>({reports,report}),[reports,report]);
 return <CountsContext.Provider value={value}>{children}</CountsContext.Provider>;
}
export function useLaunchpadCounts(scope:string){return useContext(CountsContext)?.reports[scope]??{};}
export function useReportTaskCount(scope:string,kind:TaskCountKind,count:TaskCount|undefined){
 const report=useContext(CountsContext)?.report;
 const value=count?.value,partial=count?.partial,stale=count?.stale;
 useEffect(()=>{report?.(scope,kind,value===undefined?undefined:{value,partial:!!partial,stale});},[report,scope,kind,value,partial,stale]);
 useEffect(()=>()=>report?.(scope,kind,undefined),[report,scope,kind]);
}
