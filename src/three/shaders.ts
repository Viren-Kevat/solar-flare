/* GLSL used across the WebGL scenes. */

export const simplex3 = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

/* ---------- Sun surface ---------- */
export const sunVertex = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vViewDir;
void main(){
  vPos = position;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

export const sunFragment = /* glsl */ `
uniform float uTime;
uniform float uBright;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vViewDir;
${simplex3}
float fbm(vec3 p){
  float f=0.0; float a=0.5;
  for(int i=0;i<5;i++){ f+=a*snoise(p); p*=2.02; a*=0.5; }
  return f;
}
void main(){
  vec3 p = normalize(vPos)*1.8;
  float n  = fbm(p + vec3(uTime*0.05, uTime*0.03, -uTime*0.04));
  float n2 = fbm(p*2.6 - vec3(uTime*0.09));
  float t = clamp(n*0.65 + 0.5 + n2*0.3, 0.0, 1.0);
  vec3 deep   = vec3(0.80,0.22,0.02);
  vec3 gold   = vec3(1.00,0.55,0.08);
  vec3 yellow = vec3(1.00,0.93,0.24);
  vec3 hot    = vec3(1.00,0.98,0.86);
  vec3 col = mix(deep, gold, smoothstep(0.10,0.45,t));
  col = mix(col, yellow, smoothstep(0.45,0.72,t));
  col = mix(col, hot, smoothstep(0.78,1.0,t));
  float fres = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)),0.0), 2.2);
  col += fres * vec3(1.0,0.62,0.22) * 0.9;
  // uBright: 0 = dormant ember, 1 = full sun, >1 = flare
  vec3 ember = mix(vec3(0.18,0.03,0.0), vec3(0.55,0.12,0.02), t) + fres*vec3(0.35,0.08,0.0);
  col = mix(ember, col, smoothstep(0.0, 0.85, uBright));
  gl_FragColor = vec4(col * mix(0.5, 1.55, clamp(uBright,0.0,1.0)) * max(1.0, uBright), 1.0);
}
`;

/* ---------- Billboard glow + sunburst (logo-inspired spikes) ---------- */
export const planeVertex = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}
`;

export const glowFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
void main(){
  float d = length(vUv-0.5)*2.0;
  float g = pow(max(0.0,1.0-d), 2.6) * uIntensity;
  gl_FragColor = vec4(uColor*g, g);
}
`;

export const burstFragment = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;
float hash(float n){ return fract(sin(n)*43758.5453123); }
float rays(vec2 p, float N, float speed, float seed, float minL, float varL, float w0){
  float r = length(p);
  float a = atan(p.y,p.x);
  float ang = (a + uTime*speed) / 6.2831853 * N;
  float id = mod(floor(ang), N);
  float f = fract(ang) - 0.5;
  float len = minL + varL*hash(id*1.31 + seed);
  len *= 0.88 + 0.12*sin(uTime*1.2 + id*2.17 + seed);
  float hw = w0 * clamp(1.0 - (r-0.18)/(len-0.18), 0.0, 1.0);
  float s = 1.0 - smoothstep(hw*0.55, hw, abs(f));
  s *= step(0.0001, hw);
  return s * smoothstep(0.16,0.24,r) * pow(clamp(1.0 - r/len,0.0,1.0),0.6);
}
void main(){
  vec2 p = vUv*2.0-1.0;
  float r = length(p);
  float a = rays(p, 28.0, 0.025, 3.7, 0.42, 0.55, 0.42);
  float b = rays(p, 56.0, -0.015, 9.1, 0.30, 0.35, 0.28) * 0.55;
  float s = max(a,b);
  vec3 copper = vec3(0.78,0.36,0.08);
  vec3 gold = vec3(1.0,0.72,0.25);
  vec3 col = mix(gold, copper, smoothstep(0.2,0.9,r)) * 1.6;
  float alpha = s * uIntensity;
  gl_FragColor = vec4(col*alpha, alpha);
}
`;

/* ---------- Photon particles streaming out of the sun ---------- */
export const photonVertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
attribute vec3 aDir;
attribute float aSpeed;
attribute float aOffset;
varying float vAlpha;
void main(){
  float t = fract(uTime*aSpeed + aOffset);
  vec3 pos = aDir * mix(1.25, 10.0, t);
  vec4 mv = modelViewMatrix * vec4(pos,1.0);
  gl_PointSize = uSize * (1.0 - t*0.7) * (12.0 / -mv.z);
  vAlpha = smoothstep(0.0,0.08,t) * (1.0 - t);
  gl_Position = projectionMatrix * mv;
}
`;

export const photonFragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord-0.5);
  float a = smoothstep(0.5,0.0,d) * vAlpha;
  gl_FragColor = vec4(uColor*a*1.4, a);
}
`;

/* ---------- Photovoltaic cell surface ---------- */
export const cellVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;
void main(){
  vUv = uv;
  vNormalV = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

export const cellFragment = /* glsl */ `
uniform float uTime;
uniform float uGlow;
uniform vec2 uGrid;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float line(float x, float w){ return 1.0 - smoothstep(0.0, w, abs(x)); }
void main(){
  vec2 g = vUv*uGrid;
  vec2 c = fract(g);
  vec2 id = floor(g);
  float gap = 0.035;
  float inside = smoothstep(0.0,gap,c.x)*smoothstep(1.0,1.0-gap,c.x)*smoothstep(0.0,gap,c.y)*smoothstep(1.0,1.0-gap,c.y);
  float corner = smoothstep(0.10,0.13, min(c.x,1.0-c.x)+min(c.y,1.0-c.y));
  float cellMask = inside*corner;

  vec3 cellA = vec3(0.015,0.07,0.22);
  vec3 cellB = vec3(0.03,0.20,0.52);
  vec3 cell = mix(cellA, cellB, hash(id)*0.35 + vUv.y*0.45);
  float fingers = line(fract(c.y*9.0)-0.5, 0.025) * 0.10;
  float bus = max(max(line(c.x-0.25,0.012), line(c.x-0.5,0.012)), line(c.x-0.75,0.012));
  cell += vec3(0.55,0.62,0.7)*(fingers + bus*0.55);

  vec3 back = vec3(0.82,0.86,0.92);
  vec3 col = mix(back, cell, cellMask);

  // travelling sheen
  float diag = (vUv.x + vUv.y)*0.5;
  float sweep = fract(uTime*0.10);
  float band = exp(-pow(diag - (sweep*1.8-0.4), 2.0)*90.0);
  float fres = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir))), 3.0);
  col += vec3(0.55,0.8,1.0)*band*0.55*cellMask + vec3(0.3,0.55,1.0)*fres*0.35;

  // energy pulse (brand green)
  float pulse = 0.5 + 0.5*sin(uTime*3.2 - (id.x*0.7 + id.y*0.45));
  vec3 green = vec3(0.0,0.75,0.38);
  col += green * uGlow * (pulse*0.55*cellMask + bus*1.4*cellMask);

  gl_FragColor = vec4(col, uOpacity);
}
`;

/* ---------- Flowing energy line ---------- */
export const flowFragment = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColor;
varying vec2 vUv;
void main(){
  float dash = smoothstep(0.35,0.5, fract(vUv.x*14.0 - uTime*1.6)) * smoothstep(0.85,0.6, fract(vUv.x*14.0 - uTime*1.6));
  float a = (0.25 + dash*0.9) * uOpacity;
  gl_FragColor = vec4(uColor*(1.0+dash*1.5)*a, a);
}
`;
