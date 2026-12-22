// Draws the picture: soft glow, a painterly filter and warm color. Drops quality when the computer is slow.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const paint = {
  uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform vec2 px;
    void quad(vec2 s, inout vec3 best, inout float low){ vec3 m=vec3(0.),q=vec3(0.); for(int i=0;i<3;i++) for(int j=0;j<3;j++){ vec3 c=texture2D(tDiffuse,u+vec2(float(i),float(j))*s*px).rgb; m+=c; q+=c*c; } m/=9.; q=abs(q/9.-m*m); float v=q.r+q.g+q.b; if(v<low){ low=v; best=m; } }
    void main(){ vec3 raw=texture2D(tDiffuse,u).rgb,c=raw; float low=9.; quad(vec2(1,1),c,low); quad(vec2(-1,1),c,low); quad(vec2(1,-1),c,low); quad(vec2(-1,-1),c,low); c=mix(raw,c,.35);
      float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14); c=mix(c+vec3(.035,.012,.06)*(1.-l),c*vec3(1.03,1.,.95),l); vec2 d=u-.5; c*=1.-dot(d,d)*.42; gl_FragColor=vec4(c,1.); }`,
};
export function makeRenderer(canvas, scene, cam) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })), glow = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.75, 0.86), brush = new ShaderPass(paint);
  composer.addPass(new RenderPass(scene, cam)); composer.addPass(glow); composer.addPass(new OutputPass()); composer.addPass(brush);
  const best = matchMedia('(pointer: coarse)').matches ? 'medium' : 'high'; // phones start one step lower
  let level = best, auto = true, slow = 0, last = '';
  const size = () => { const w = innerWidth, h = innerHeight, k = w + 'x' + h + level; if (k === last || !w || !h) return; last = k; const d = Math.min(devicePixelRatio, level === 'high' ? 2 : 1) * (level === 'low' ? 0.8 : 1); r.setPixelRatio(d); r.setSize(w, h, false); composer.setPixelRatio(d); composer.setSize(w, h); brush.uniforms.px.value.set(0.8 / w, 0.8 / h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const set = q => { level = q; r.shadowMap.enabled = q !== 'low'; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); };
  return { r, get level() { return level; }, setQuality(q) { auto = q === 'auto'; set(auto ? best : q); }, render(dt) { size(); if (auto && dt > 0) { slow = dt > 1 / 28 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 3 && level !== 'low') { slow = 0; set(level === 'high' ? 'medium' : 'low'); } } if (level === 'low') r.render(scene, cam); else composer.render(); } };
}
