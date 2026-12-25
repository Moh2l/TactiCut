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
  template?:'cover'|'section'|'bullets'|'stats'|'conclusion';
};

export const createClassicSlide=(template:NonNullable<PresentationSlide['template']>='bullets'):PresentationSlide=>{
  const presets={
    cover:{title:'Titre de la présentation',subtitle:'ANALYSE DU MATCH',body:'Une phrase pour présenter le sujet et le contexte.',background:'#101d2d',accent:'#35c98a',textColor:'#f8fafc',icon:'target',layout:'cover' as const},
    section:{title:'Titre de la partie',subtitle:'PARTIE 01 · CONTEXTE',body:'Présente ici le thème de cette nouvelle partie.',background:'#10283b',accent:'#42b8ff',textColor:'#f8fafc',icon:'flag',layout:'center' as const},
    bullets:{title:'Points clés à retenir',subtitle:'SYNTHÈSE',body:'• Premier point à présenter\n• Deuxième point à présenter\n• Troisième point à présenter',background:'#f3f6fa',accent:'#008db0',textColor:'#142438',icon:'activity',layout:'split' as const},
    stats:{title:'Les chiffres clés',subtitle:'INDICATEURS DE PERFORMANCE',body:'12\nActions positives\n\n78 %\nRéussite\n\n5\nSituations à corriger',background:'#101d2d',accent:'#35c98a',textColor:'#f8fafc',icon:'trophy',layout:'center' as const},
    conclusion:{title:'Conclusion',subtitle:'À RETENIR',body:'Les enseignements principaux et les priorités de travail pour la suite.',background:'#17243a',accent:'#ffca55',textColor:'#f8fafc',icon:'star',layout:'cover' as const}
  };
  return {id:'slide-'+Math.random().toString(36).slice(2,10),type:'classic',template,...presets[template]};
};

export function PresentationSlideCanvas({slide,compact=false}:{slide:PresentationSlide;compact?:boolean}) {
  const icons:Record<string,any>={activity:Activity,flag:Flag,idea:Lightbulb,shield:Shield,star:Star,target:Target,trophy:Trophy,team:Users,energy:Zap};
  const Icon=icons[slide.icon]||Target;
  return <div className={'v2-slide-canvas v2-slide-layout-'+slide.layout+' v2-slide-template-'+(slide.template||'bullets')+(compact?' compact':'')} style={{background:slide.background,color:slide.textColor}}>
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
  </div>;
}
