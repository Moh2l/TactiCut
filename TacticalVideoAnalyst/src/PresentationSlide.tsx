import { Activity, Flag, Lightbulb, Shield, Star, Target, Trophy, Users, Zap } from 'lucide-react';

export type SlideElement = {
  id:string;
  kind:'text'|'image'|'icon';
  content:string;
  x:number;
  y:number;
  width:number;
  fontSize:number;
  color:string;
};

export type PresentationSlide = {
  id:string;
  type:'video'|'classic';
  clipId?:string;
  edited?:boolean;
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
  elements?:SlideElement[];
};

export const createClassicSlide=(template:NonNullable<PresentationSlide['template']>='bullets',theme:'dark'|'light'='dark'):PresentationSlide=>{
  const presets={
    cover:{title:'Titre de la présentation',subtitle:'ANALYSE DU MATCH',body:'Une phrase pour présenter le sujet et le contexte.',icon:'target',layout:'cover' as const},
    section:{title:'Titre de la partie',subtitle:'PARTIE 01 · CONTEXTE',body:'Présente ici le thème de cette nouvelle partie.',icon:'flag',layout:'center' as const},
    bullets:{title:'Points clés à retenir',subtitle:'SYNTHÈSE',body:'• Premier point à présenter\n• Deuxième point à présenter\n• Troisième point à présenter',icon:'activity',layout:'split' as const},
    stats:{title:'Les chiffres clés',subtitle:'INDICATEURS DE PERFORMANCE',body:'12\nActions positives\n\n78 %\nRéussite\n\n5\nSituations à corriger',icon:'trophy',layout:'center' as const},
    conclusion:{title:'Conclusion',subtitle:'À RETENIR',body:'Les enseignements principaux et les priorités de travail pour la suite.',icon:'star',layout:'cover' as const}
  };
  const palette=theme==='light'?{background:'#f3f6fa',accent:'#008db0',textColor:'#142438'}:{background:'#101d2d',accent:'#008db0',textColor:'#f8fafc'};
  return {id:'slide-'+Math.random().toString(36).slice(2,10),type:'classic',template,...palette,...presets[template],elements:[]};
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
    {(slide.elements||[]).map(element=><div key={element.id} className={'v2-slide-free-element v2-slide-free-'+element.kind} style={{left:element.x+'%',top:element.y+'%',width:element.width+'%',fontSize:element.fontSize+'px',color:element.color}}>{element.kind==='image'?<img src={element.content} alt="Élément importé"/>:element.kind==='icon'?(()=>{const E=icons[element.content]||Target;return <E/>})():element.content}</div>)}
  </div>;
}
