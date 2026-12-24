import { Link, useLocation, useResolvedPath, type LinkProps } from "react-router-dom";
import { scrollToEl, scrollToTop } from "../lib/motion";
export default function Go({onClick,...props}:LinkProps){
 const path=useResolvedPath(props.to),from=useLocation();
 return <Link {...props} onClick={e=>{
  onClick?.(e);
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  if(path.pathname===from.pathname&&path.hash===from.hash){if(path.hash)scrollToEl(path.hash);else if(!path.search)scrollToTop()}
 }}/>;
}
