// ミルククラウン。0.1秒の現象を撮影速度に応じたコマ数で見せる（CG。実写ではない）
const FS = `precision highp float;uniform vec2 R,C;uniform float P,Z;
float hs(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float pud(float a){return 1.5+.1*sin(a*3.+.6)+.07*sin(a*5.+2.)+.04*sin(a*9.);}
float map(vec3 p){
 float r=length(p.xz),a=atan(p.z,p.x),e=clamp((P-.1)/.9,0.,1.);
 float k=clamp(e/.66,0.,1.),j=clamp((e-.45)/.55,0.,1.);
 float edge=smoothstep(.09,-.09,r-pud(a));
 float fl=.05*edge+edge*.035*e*(1.-.6*e)*sin(15.*(r-1.3*e))*smoothstep(0.,.3,r)*smoothstep(1.7,.7,r);
 float d=p.y-fl;
 if(e<=0.){float y=.2+2.1*(1.-P/.1);vec3 q=p-vec3(0.,y,0.);q.y*=.92;return min(d,length(q)-.2);}
 float N=15.,st=6.2831853/N,id=floor(a/st+.5),la=a-id*st,rn=hs(mod(id+N,N));
 float H=1.12*sin(3.14159*pow(k,.62)),Rr=.3+.82*sqrt(k);
 float s=pow(.5+.5*cos(la*N),2.5);
 float h=H*(.56+.1*sin(a*2.+1.)+s*(.2+.34*rn));
 float y=clamp(p.y,0.,max(h,.001)),f=y/.95;
 float rs=Rr+.34*f*f;
 float th=(.062-.03*f+.035*s*smoothstep(.55,1.,y/max(h,.001)))*smoothstep(0.,.12,H);
 if(k<1.)d=sm(d,length(vec2(r-rs,(p.y-y)*.42))-th,.13);
 float q=k-.27-.12*rn;
 if(q>0.&&k<1.){float rd=Rr+.36+q*.5,yd=.78+.3*rn+1.7*q-4.2*q*q;
  float dr=length(vec3(r*cos(la)-rd,p.y-yd,r*sin(la)))-(.035+.035*hs(id+9.));d=min(d,dr);}
 if(j>0.){float J=1.25*sin(3.14159*pow(j,.8));float yy=clamp(p.y,0.,max(J,.001));
  float w=mix(.17,.06,smoothstep(0.,.8,yy))*smoothstep(0.,.15,J);
  d=sm(d,length(vec2(r,p.y-yy))-w,.25);
  d=sm(d,length(p-vec3(0.,J+.05,0.))-.13*smoothstep(0.,.3,J),.08);}
 return d;}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*R)/R.y-C;u/=Z;
 vec3 ro=vec3(0.,3.55,6.1),ta=vec3(0.,.42,0.),w=normalize(ta-ro),x=normalize(cross(w,vec3(0,1,0))),v=cross(x,w);
 vec3 rd=normalize(u.x*x+u.y*v+2.6*w);
 vec3 bg=vec3(.106,.231,.651),col=bg;
 float t0=(ro.y-2.5)/-rd.y,t1=ro.y/-rd.y;
 if(rd.y<-.01){
  vec3 g=ro+rd*t1;float t=t1;bool hit=false;
  vec3 pm=ro+rd*clamp(dot(vec3(0.,.6,0.)-ro,rd),0.,20.);
  if(length(pm-vec3(0.,.6,0.))<2.7){t=t0;for(int i=0;i<170;i++){float d=map(ro+rd*t);if(d<.002*1.5){hit=true;break;}t+=d*.36;if(t>t1+.3)break;}}
  vec3 p=ro+rd*t;if(!hit)p=g;
  float r=length(p.xz),a=atan(p.z,p.x);
  vec2 e=vec2(.004,0.);vec3 n=vec3(0,1,0);
  if(hit)n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
  vec3 l=normalize(vec3(-.62,.9,.28));float sh=1.;
  if(r<4.){float s=.06;for(int i=0;i<30;i++){vec3 q=p+n*.02+l*s;float d=map(q);sh=min(sh,9.*d/s);s+=clamp(d*.7,.035,.2);if(sh<.02||q.y>2.4)break;}}
  sh=clamp(sh,0.,1.);
  float milk=p.y>.075?1.:smoothstep(.02,-.02,r-pud(a));
  float df=clamp(dot(n,l)*.62+.38,0.,1.);
  float ao=clamp(map(p+n*.16)/.16,0.,1.)*.6+.4;
  float lit=df*mix(.66,1.,sh)*ao;
  vec3 m=mix(vec3(.20,.31,.70),vec3(1.,.995,.985),smoothstep(.18,.88,lit));
  vec3 hv=normalize(l-rd);m+=.35*pow(max(dot(n,hv),0.),70.)*sh;
  vec3 f=bg*mix(.62,1.06,sh);f+=.10*pow(max(dot(n,hv),0.),24.)*sh;
  f=mix(f,bg,smoothstep(2.2,4.,r));
  col=mix(f,m,milk);
 }
 gl_FragColor=vec4(col,1.);}`;
function crown(cv) {
  const gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [ty, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uC = U('C'), uP = U('P'), uZ = U('Z');
  let q = 1;
  return {
    slower() { q = Math.max(.35, q * .75); },
    draw(p, cy = -.1) {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      const s = Math.min(devicePixelRatio || 1, Math.sqrt(1.1e6 / (w * h))) * q;
      const W = Math.round(w * s), H = Math.round(h * s);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      const wide = w >= 900, dir = document.documentElement.dir === 'rtl' ? -1 : 1;
      gl.uniform2f(uR, W, H);
      gl.uniform2f(uC, wide ? dir * .25 * w / h : 0, wide ? -.02 : cy);
      gl.uniform1f(uZ, wide ? Math.min(.8, w / h * .46) : Math.min(.55, w / h * .72));
      gl.uniform1f(uP, p); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
