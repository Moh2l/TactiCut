import { Activity, Flag, Lightbulb, Shield, Star, Target, Trophy, Users, Zap } from 'lucide-react';

export type PresentationSlide = {
  id:string;
  type:'video'|'classic';
  clipId?:string;
  title:string;
  subtitle:string;
  body:string;
  image?:string;
  background:string;
  accent:string;
  textColor:string;
  icon:string;
  layout:'center'|'split'|'cover';
};

export const createClassicSlide=():PresentationSlide=>({
  id:'slide-'+Math.random().toString(36).slice(2,10),
  type:'classic',
  title:'Titre de la diapositive',
  subtitle:'SOUS-TITRE',
  body:'Ajoute ici les idées essentielles à transmettre à ton équipe.',
  background:'#101d2d',
  accent:'#35c98a',
  textColor:'#f8fafc',
  icon:'target',
  layout:'split'
});

export function PresentationSlideCanvas({slide,compact=false}:{slide:PresentationSlide;compact?:boolean}) {
  const icons:Record<string,any>={activity:Activity,flag:Flag,idea:Lightbulb,shield:Shield,star:Star,target:Target,trophy:Trophy,team:Users,energy:Zap};
  const Icon=icons[slide.icon]||Target;
  return <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout+(compact?' compact':'')} style={{background:slide.background,color:slide.textColor}}>
    <div className="v2-slide-accent" style={{background:slide.accent}}/>
    <div className="v2-slide-inner">
      <div className="v2-slide-copy">
        <div className="v2-slide-icon" style={{color:slide.accent}}><Icon/></div>
        {slide.subtitle&&<div className="v2-slide-subtitle" style={{color:slide.accent}}>{slide.subtitle}</div>}
        <h1>{slide.title||'Titre de la diapositive'}</h1>
        {slide.body&&<p>{slide.body}</p>}
      </div>
      {slide.image&&<div className="v2-slide-image-wrap"><img src={slide.image} alt="Illustration de la diapositive"/></div>}
    </div>
    <div className="v2-slide-footer"><span>TACTICUT</span><span>ANALYSE & PERFORMANCE</span></div>
  </div>;
}
