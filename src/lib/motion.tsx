import {useEffect,useRef} from "react";
export const prefersReducedMotion=()=>typeof window!=="undefined"&&matchMedia("(prefers-reduced-motion:reduce)").matches;
export function scrollToTop(immediate=true){window.scrollTo({top:0,behavior:immediate||prefersReducedMotion()?"instant":"smooth"})}
export function scrollToEl(target:string|HTMLElement,offset=0){
 const el=typeof target==="string"?document.querySelector<HTMLElement>(target):target;
 if(!el)return;
 const y=el.getBoundingClientRect().top+scrollY;
 el.tabIndex=-1;el.focus({preventScroll:true});
 window.scrollTo({top:y+(offset||-document.querySelector(".nav")!.clientHeight),behavior:prefersReducedMotion()?"instant":"smooth"});
}
export function lockScroll(locked:boolean){document.documentElement.classList.toggle("is-locked",locked)}
export function usePictures<T extends HTMLElement>(key:string){
 const ref=useRef<T>(null);
 useEffect(()=>{
  if(!ref.current||prefersReducedMotion()||!("IntersectionObserver" in window))return;
  const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){
   observer.unobserve(e.target);if(!prefersReducedMotion())e.target.animate([{scale:"1.055"},{scale:"1"}],{duration:1100,easing:"cubic-bezier(.18,.58,.2,1)"});
  }});
  ref.current.querySelectorAll(".claim-pic img,.ab-ch img,.sg img,.lp-pic picture,.strip picture").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)observer.observe(el)});
  return ()=>observer.disconnect();
 },[key]);return ref;
}
