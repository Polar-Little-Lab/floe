import {useLayoutEffect,useRef,useState} from 'react';
/** Keeps an optional find bar below a toolbar even when narrow panels wrap it. */
export function useToolbarHeight(){
 const ref=useRef<HTMLDivElement>(null);const [height,setHeight]=useState(34);
 useLayoutEffect(()=>{const element=ref.current;if(!element)return;const measure=()=>setHeight(Math.ceil(element.getBoundingClientRect().height));measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect();},[]);
 return {ref,height};
}
