import {districts,spaceTypeLabels} from "../data/site";
import {NONE,isSet,type Need} from "../lib/need";
import {useI18n} from "../lib/i18n";

export default function Filters({need,onNeed,area}:{need:Need;onNeed:(n:Need)=>void;area?:boolean}){
 const {lang,t,pick}=useI18n();
 return <div className="filters" role="group" aria-label={lang==="ar"?"خيارات البحث":"Search filters"}>
   <label>{t.tower.location}
    <select value={need.district} onChange={e=>onNeed({...need,district:e.target.value as Need["district"]})}>
     <option value="">{t.portfolio.all}</option>{Object.entries(districts).map(([id,name])=><option key={id} value={id}>{pick(name)}</option>)}
    </select>
   </label>
   <label>{t.form.space}
    <select value={need.space} onChange={e=>onNeed({...need,space:e.target.value as Need["space"]})}>
     <option value="">{t.form.anySpace}</option>{Object.entries(spaceTypeLabels).map(([id,name])=><option key={id} value={id}>{pick(name)}</option>)}
    </select>
   </label>
   {area&&<label>{t.form.area}<input value={need.area} inputMode="numeric" placeholder={t.form.optional} maxLength={5} onChange={e=>onNeed({...need,area:e.target.value.replace(/[^0-9٠-٩]/g,"")})}/></label>}
   <button type="button" className="ulink" disabled={!isSet(need)} onClick={()=>onNeed(NONE)}>{lang==="ar"?"إلغاء التصفية":"Reset filters"}</button>
  </div>
}
