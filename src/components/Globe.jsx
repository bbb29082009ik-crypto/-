import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";

const vertex = `
attribute vec2 p;
varying vec2 disk;
void main(){
  disk = p * 1.16;
  gl_Position = vec4(p,0.,1.);
}`;

const fragment = `
precision highp float;
varying vec2 disk;
uniform sampler2D night;
uniform float angle;
void main(){
  float r = length(disk);
  float z = sqrt(max(0.,1.-r*r));
  vec2 xy = disk / max(1.,r);
  float lat = asin(clamp(xy.y*.93969+z*.34202,-1.,1.));
  float lon = atan(xy.x,z*.93969-xy.y*.34202)+angle;
  vec2 uv = vec2(.5+lon/6.283185,.5-lat/3.141593);
  vec3 tex = texture2D(night,uv).rgb;
  float sun = pow(clamp(.5+.43*xy.y-.25*xy.x,0.,1.),3.);
  vec3 air = vec3(.28,.78,1.)*(.15+sun);
  vec3 light = max(tex-.11,0.)*vec3(2.4,1.95,1.18);
  vec3 land = tex*vec3(.54,1.12,1.27)+light;
  vec3 body = land*(.54+.63*z+sun)+air*(pow(1.-z,3.)+.12);
  body += vec3(.8,1.,1.)*sun*exp(-abs(r-1.)*230.);
  float fade = exp(-max(0.,r-1.)*42.);
  vec3 glow = air*fade;
  gl_FragColor=vec4(mix(body,glow,smoothstep(.998,1.002,r)),r>1.?fade:1.);
}`;

function renderer(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const uniform = gl.getUniformLocation(program, "angle");
  return {
    load(image) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      return gl.getError() === gl.NO_ERROR;
    },
    draw(angle) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uniform, angle);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export default function Globe() {
  const { t } = useTranslation();
  const canvas = useRef(null);
  const angle = useRef(1.24);
  const drag = useRef(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const paint = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const engine = renderer(el);
    if (!engine) return;
    const img = new Image();
    const resize = () => {
      el.width = el.height = Math.min(
        1440,
        Math.round(el.clientWidth * devicePixelRatio),
      );
      paint.current?.();
    };
    const observer = new ResizeObserver(resize);
    img.onload = () => {
      if (!engine.load(img)) return;
      paint.current = () => engine.draw(angle.current);
      resize();
      observer.observe(el);
      setReady(true);
    };
    img.src = "/earth.webp";
    return () => {
      observer.disconnect();
      img.onload = null;
      paint.current = null;
      engine.dispose();
    };
  }, []);
  useEffect(() => {
    if (!ready || paused || reduced) return;
    let frame,
      last = 0;
    function animate(time) {
      if (time - last >= 33) {
        if (drag.current === null) {
          angle.current += Math.min(60, time - last) * 0.000032;
          paint.current?.();
        }
        last = time;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [paused, reduced, ready]);
  return (
    <>
      <div className={"planet" + (ready ? " loaded" : "")}>
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = e.clientX;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerMove={(e) => {
            if (drag.current === null) return;
            angle.current += (drag.current - e.clientX) * 0.005;
            drag.current = e.clientX;
            paint.current?.();
          }}
        />
      </div>
      {ready && !reduced && (
        <button
          className="spin"
          aria-label={t(paused ? "orbit.play" : "orbit.pause")}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}
