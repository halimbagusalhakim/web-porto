"use client";

import { useEffect, useRef } from "react";
import { whenReady } from "@/lib/webgl";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision mediump float;
uniform vec2 r,m;uniform float t;uniform vec3 a,b,c;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(vec2 p){return n(p)*.6+n(p*2.03+7.1)*.28+n(p*4.1-3.7)*.12;}
void main(){
vec2 u=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
vec2 d=p-m;float k=exp(-dot(d,d)*5.);p+=d*k*.45;
vec2 w=vec2(s(p*1.3+t*.05),s(p*1.3-t*.04+4.));
float f=s(p*1.15+w*2.1+vec2(t*.03,-t*.06));
float g=smoothstep(.38,.74,f+k*.13-u.y*.16+.03);
float e=smoothstep(.62,.86,f+k*.1);
vec3 col=mix(a,b,g);col=mix(col,c,e*.85);
col+=(h(gl_FragCoord.xy+t)-.5)*.012;
gl_FragColor=vec4(col,1.);}`;

type Rgb = [number, number, number];
type Props = { base: Rgb; mid: Rgb; tip: Rgb; };

/** Gradasi yang mengalir dan menyingkir dari kursor. Berhenti sendiri kalau tidak terlihat. */
export function Flow({ base, mid, tip }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const colors = [base, mid, tip].flat().join();

  useEffect(() => {
    const canvas = ref.current!;
    return whenReady(canvas, { alpha: false }, VERT, FRAG, (gl, prog) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      const c = colors.split(",").map((v) => Number(v) / 255);
      gl.uniform3fv(u("a"), c.slice(0, 3));
      gl.uniform3fv(u("b"), c.slice(3, 6));
      gl.uniform3fv(u("c"), c.slice(6, 9));
      const uR = u("r"), uM = u("m"), uT = u("t");

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mouse = [0.35, -0.1], eased = [0.35, -0.1];
      let frame = 0, seen = false, last = 0;

      const draw = (ms: number) => {
        // Gerakannya pelan, 30 gambar per detik sudah cukup dan tidak mengganggu scroll.
        if (seen && !still && ms - last < 30) { frame = requestAnimationFrame(draw); return; }
        last = ms;
        eased[0] += (mouse[0] - eased[0]) * 0.09;
        eased[1] += (mouse[1] - eased[1]) * 0.09;
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform2f(uM, eased[0], eased[1]);
        gl.uniform1f(uT, still ? 12 : 12 + ms / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.dataset.ready = "";
        frame = seen && !still ? requestAnimationFrame(draw) : 0;
      };
      const kick = () => { if (!frame) frame = requestAnimationFrame(draw); };

      // Gradasinya lembut, jadi resolusi kecil sudah cukup dan jauh lebih ringan.
      const size = new ResizeObserver(() => {
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.3));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.3));
        gl.viewport(0, 0, canvas.width, canvas.height);
        kick();
      });
      const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
      const move = (e: PointerEvent) => {
        const b = canvas.getBoundingClientRect();
        mouse[0] = (e.clientX - b.left - b.width / 2) / b.height;
        mouse[1] = -(e.clientY - b.top - b.height / 2) / b.height;
      };
      size.observe(canvas);
      view.observe(canvas);
      addEventListener("pointermove", move, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        view.disconnect();
        removeEventListener("pointermove", move);
      };
    });
  }, [colors]);

  return <canvas ref={ref} className="flow" aria-hidden="true" />;
}
