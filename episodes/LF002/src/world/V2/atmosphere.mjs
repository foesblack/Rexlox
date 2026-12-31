import * as T from 'three'
import {rand} from './sets.mjs'
// Soft, non-emissive procedural wisps. No external texture or frame accumulation.
export function smoke(scene,{color=0x8586a0,count=9,size=1,opacity=.24}={}){
 const root=new T.Group(),plane=new T.PlaneGeometry(1,1),t={value:0}
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:t,col:{value:new T.Color(color)},opacity:{value:opacity}},
 vertexShader:`varying vec2 a;varying float seed;
 void main(){a=uv;seed=modelMatrix[3].x*1.73;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*c;}`,
 fragmentShader:`varying vec2 a;varying float seed;uniform vec3 col;uniform float time,opacity;
 float h(vec2 p){return fract(sin(dot(p,vec2(113.5,17.17)))*18973.65);}
 float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
 void main(){vec2 p=a*3.+vec2(seed,-time*.55);float f=.54*n(p)+.27*n(2.6*p+time*.11)+.14*n(5.37*p)+.07*n(12.*p);
 float mask=1.-smoothstep(.18,.51,distance(a,vec2(.5))+.13*(.45-f));
 gl_FragColor=vec4(col*(.32+f),opacity*mask*smoothstep(.27,.78,f));
 #include <colorspace_fragment>
 }`})
 for(let i=0;i<count;i++)root.add(new T.Mesh(plane,shader))
 scene.add(root)
 function seek(time){t.value=time;root.children.forEach((m,i)=>{let u=(time*.48+rand(i))%1,r=size*Math.sin(Math.PI*u)*(.71+u)
 m.position.set(size*(rand(i+1)-.5+.41*u),size*.62*u,size*(rand(i+19)-.5));m.scale.set(r,r*.81,1)})}
 return {root,seek}
}
export function grade(renderer,scene,camera){
 const size=renderer.getDrawingBufferSize(new T.Vector2())
 let rt=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:renderer.capabilities.maxSamples>=4?4:0})
 // Preserve HDR in the intermediate texture.
 rt.texture.colorSpace=T.LinearSRGBColorSpace
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let mat=new T.ShaderMaterial({toneMapped:true,uniforms:{img:{value:rt.texture},stepUV:{value:new T.Vector2(1/size.x,1/size.y)}},
 vertexShader:'varying vec2 a;void main(){a=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 a;uniform sampler2D img;uniform vec2 stepUV;
 void main(){vec3 c=texture2D(img,a).rgb;vec3 bloom=vec3(0.);float edge=0.;
 for(int i=0;i<8;i++){float ang=float(i)*.785398;vec2 d=vec2(cos(ang),sin(ang))*stepUV;
 vec3 s=texture2D(img,a+d*1.27).rgb;
 edge+=max(0.,dot(c-s,vec3(.21,.72,.07)));
 for(int j=1;j<4;j++){vec3 b=texture2D(img,a+d*float(j*j)*1.7).rgb;bloom+=clamp(b-1.1,0.,2.);}}
 c*=1.-min(.29,edge*.25);c+=bloom*.012;
 c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.09);
 vec2 off=a-.5;c*=1.-.86*dot(off,off);c+=vec3(.001,.0015,.005);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);pass.add(quad)
 return {draw(){let old=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(old);renderer.render(pass,ortho)},dispose(){rt.dispose();quad.geometry.dispose();mat.dispose()}}
}
