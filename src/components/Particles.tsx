"use client";

import { useEffect, useRef } from "react";
import { whenReady } from "@/lib/webgl";

const QUIET = 12;

const VERT = `precision highp float;
attribute vec3 p;
uniform vec2 r,m,n;uniform float t,y,d,s,w,wave;uniform vec4 q[${QUIET}];
varying float vA,vL,vW,vS;varying vec2 vD;varying vec3 vC;
void main(){
float k=p.z,tone;vec2 o;
if(wave>.5){
// Tiga pita ombak yang mengalir sendiri dan tidak mengikuti kursor
float b=floor(p.y*3.),f=fract(p.y*3.),H=r.y+440.;
o.x=fract(p.x+t*(.007+.007*k))*(r.x+80.)-40.;
float base=mod((b+.5)/3.*H-y*(.1+.04*b),H)-220.;
float g=o.x*(.0046+.0007*b)-t*(.42+.06*b)+b*2.1+f*1.5;
float amp=44.+22.*sin(t*.19+o.x*.0021+b*1.7);
float open=.3+.7*abs(sin(o.x*.0017+t*.11+b*1.3));
o.y=base+sin(g)*amp+(f-.5)*190.*open+5.*sin(t*.8+k*50.);
vD=normalize(vec2(1.,cos(g)*amp*.0046));
vL=.7+1.9*k;vW=.65+.45*k;
vA=.13+.2*k;
tone=.25+.5*f;
}else{
// Cincin tipis yang mengejar kursor, tiap serpihan dengan jeda berbeda
o=vec2(p.x*(r.x+80.)-40.,p.y*(r.y+80.)-40.);
o+=7.*vec2(sin(t*.45+k*40.),cos(t*.38+k*61.));
vec2 v=o-mix(m,n,k*.75);
float l=max(length(v),1.);vec2 u=v/l;float a=atan(u.y,u.x);
float e=w*(1.+.1*sin(t*.85))+w*.11*sin(a*3.+t*.7)+w*.06*sin(a*5.-t*.5);
float x=(l-e)/(l<e?w*.42:w*.6);
float c=exp(-x*x),i=1.-min(l/e,1.);
o+=u*(i*i*w*.4+c*10.);
float h=.55*sin(t*.4+l*.012);
vD=vec2(u.x*cos(h)-u.y*sin(h),u.x*sin(h)+u.y*cos(h));
vL=.5+c*(1.3+1.8*k);vW=.6+c*(.2+.3*k);
vA=c*(.16+.2*k);
tone=.5+.5*sin(a*2.+t*.35+k*2.6);
}
float calm=1.;
for(int j=0;j<${QUIET};j++){vec2 z=max(q[j].xy-o,o-q[j].zw);calm=min(calm,smoothstep(-6.,44.,max(z.x,z.y)));}
vA*=mix(.12,1.,calm)*s;
vC=mix(vec3(.5,.65,1.),vec3(.22,.38,.95),tone);
vS=2.*(vL+vW+1.);
gl_PointSize=vS*d;
gl_Position=vec4(o.x/r.x*2.-1.,1.-o.y/r.y*2.,0.,1.);
}`;

const FRAG = `precision highp float;
uniform float d;
varying float vA,vL,vW,vS;varying vec2 vD;varying vec3 vC;
void main(){
vec2 p=(gl_PointCoord-.5)*vS;
float h=clamp(dot(p,vD),-vL,vL);
float a=vA*clamp((vW-length(p-vD*h))*d+.5,0.,1.);
gl_FragColor=vec4(vC*a,a);
}`;

/**
 * Serpihan biru tipis di latar: ombak yang mengalir sendiri, dan cincin samar di sekitar kursor.
 * Elemen dengan data-quiet membuat serpihan di belakangnya jauh lebih samar supaya teksnya terbaca.
 */
export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    return whenReady(canvas, { alpha: true }, VERT, FRAG, (gl, prog) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      const u = Object.fromEntries(["r", "m", "n", "t", "y", "d", "s", "w", "wave", "q"].map((k) => [k, gl.getUniformLocation(prog, k)]));

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rects = new Float32Array(QUIET * 4);
      let quiet: Element[] = [];
      let w = 0, h = 0, count = 0, frame = 0, tick = 0, last = 0, seen = false, shown = 0;
      let pointer: [number, number] | null = null;
      let fast: [number, number] | null = null;
      let slow: [number, number] = [0, 0];

      const resize = () => {
        // Tinggi HP berubah sedikit saat bilah alamat muncul, jadi serpihannya tidak perlu diacak ulang.
        const regrid = canvas.clientWidth !== w || Math.abs(canvas.clientHeight - h) > 140;
        const ratio = Math.min(devicePixelRatio, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.r, w, h);
        gl.uniform1f(u.d, ratio);
        gl.uniform1f(u.w, Math.max(96, Math.min(w * 0.15, 215)));
        if (!regrid) return;
        const step = w < 801 ? 21 : 25;
        const cols = Math.ceil((w + 80) / step), rows = Math.ceil((h + 80) / step);
        count = cols * rows;
        const data = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          data[i * 3] = ((i % cols) + 0.5 + (Math.random() - 0.5) * 0.62) / cols;
          data[i * 3 + 1] = (Math.floor(i / cols) + 0.5 + (Math.random() - 0.5) * 0.62) / rows;
          data[i * 3 + 2] = Math.random();
        }
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      };

      const draw = (ms: number) => {
        const dt = Math.min((ms - last) / 1000, 0.05);
        last = ms;
        const t = still ? 12 : ms / 1000;
        const box = canvas.getBoundingClientRect();
        const target: [number, number] = pointer && !still
          ? [pointer[0] - box.left, pointer[1] - box.top]
          : [w * (0.5 + 0.24 * Math.sin(t * 0.21)), h * (0.5 + 0.32 * Math.sin(t * 0.29 + 1))];
        if (!fast) { fast = target; slow = [...target]; }
        const a = 1 - Math.exp(-dt * (pointer ? 9 : 1.6)), b = 1 - Math.exp(-dt * (pointer ? 3.2 : 1.2));
        fast = [fast[0] + (target[0] - fast[0]) * a, fast[1] + (target[1] - fast[1]) * a];
        slow = [slow[0] + (target[0] - slow[0]) * b, slow[1] + (target[1] - slow[1]) * b];
        shown = still ? 1 : Math.min(1, shown + dt / 1.6);

        if (tick++ % 40 === 0) quiet = [...document.querySelectorAll("[data-quiet]")];
        rects.fill(-9999);
        let n = 0;
        for (const el of quiet) {
          if (n === QUIET) break;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.bottom < box.top || r.top > box.bottom || r.bottom < 0 || r.top > innerHeight) continue;
          rects.set([r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top], n++ * 4);
        }
        gl.uniform4fv(u.q, rects);
        gl.uniform2fv(u.m, fast);
        gl.uniform2fv(u.n, slow);
        gl.uniform1f(u.t, t % 3600);
        gl.uniform1f(u.y, still ? 0 : scrollY);
        gl.uniform1f(u.s, shown);
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (const wave of [1, 0]) {
          gl.uniform1f(u.wave, wave);
          gl.drawArrays(gl.POINTS, 0, count);
        }
        frame = seen && !still ? requestAnimationFrame(draw) : 0;
      };
      const kick = () => { if (!frame) frame = requestAnimationFrame(draw); };

      const size = new ResizeObserver(() => { resize(); kick(); });
      const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
      const move = (e: PointerEvent) => { pointer = [e.clientX, e.clientY]; };
      const leave = (e: Event) => { if (e.type !== "pointerup" || (e as PointerEvent).pointerType !== "mouse") pointer = null; };
      size.observe(canvas);
      view.observe(canvas);
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerup", leave);
      addEventListener("pointercancel", leave);
      document.documentElement.addEventListener("pointerleave", leave);
      if (still) addEventListener("scroll", kick, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        view.disconnect();
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", leave);
        removeEventListener("pointercancel", leave);
        document.documentElement.removeEventListener("pointerleave", leave);
        removeEventListener("scroll", kick);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(prog);
      };
    });
  }, []);

  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}
