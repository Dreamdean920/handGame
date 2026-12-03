import {SKILLS} from './rules.mjs';
export function sequence(cast){
  let start, since;
  return (gesture,now)=>{
    if(gesture===start) return;
    const skill=SKILLS.find(s=>s.startGesture===start && s.releaseGesture===gesture && now-since>=1000*s.chargeTime);
    start=gesture;
    since=now;
    if(skill) cast(skill.id);
  };
}
