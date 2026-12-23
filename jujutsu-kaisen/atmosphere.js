import * as T from 'three'
import {mesh} from './city.js'

export const noise=`
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float valueNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float fbm(vec2 p){
  float n=0.,amp=.53;
  for(int i=0;i<5;i++){
    n+=amp*valueNoise(p);amp*=.5;
    p=mat2(1.64,1.21,-1.21,1.64)*p+vec2(2.17,1.8);
  }
  return n;
}`

// Local-space wisps, with a cooler turbulence layer around the white-hot core.
export function plasma(parent,mode){
  const mat=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(0x6699ff)},t:{value:0},mode:{value:mode}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:noise+`
    uniform vec3 tint;uniform float t,mode;varying vec2 v;
    void main(){
      vec2 p=v;float r=length(p);
      vec3 col;float alpha;
      if(mode<.5){
        float n=fbm(p*3.4-vec2(.45,3.8)*t);
        float m=fbm(p*6.+n*2.1-vec2(-.61,5.5)*t);
        float heat=1.-r+.55*(n-.52)+.43*(m-.5);
        col=mix(vec3(.42,.006,.002),vec3(1.,.12,.004),smoothstep(.12,.35,heat));
        col=mix(col,vec3(1.,.72,.03),smoothstep(.29,.56,heat));
        col=mix(col,vec3(1.,.98,.68),smoothstep(.52,.76,heat));
        alpha=smoothstep(.07,.39,heat)*(1.-smoothstep(.72,1.,r));
      }else if(mode<1.5){
        float a=4.*r-6.*t;
        vec2 flow=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
        float n=fbm(flow*4.+t);
        float spin=sin(48.*r+11.*n-12.*t);
        col=tint*(.29+1.22*n+.41*spin);
        col+=vec3(.98,.93,1.)*(.66*exp(-11.*r*r)+.77*exp(-90.*abs(.79-r))+.33*pow(abs(spin),12.));
        alpha=1.-smoothstep(.75,.86,r);
      }else{
        float n=fbm(3.8*p+vec2(t*.12,-t*.65));
        col=mix(vec3(.035,.019,.032),vec3(.33,.115,.063),smoothstep(.38,.87,n));
        alpha=.81*smoothstep(.01,.54,1.-r+.9*(n-.62))*(1.-smoothstep(.63,1.,r));
      }
      gl_FragColor=vec4(col,alpha);
      #include <colorspace_fragment>
    }`
  })
  return mesh(parent,new T.PlaneGeometry(2,2),mat)
}
