// A slow, grainy color field. Red behind the emergency screen, full color at
// the bottom of the story. If WebGL is missing, the flat CSS color stays.

const PALETTES = {
  alarm: ['#8E0A1F', '#B81029', '#CC1A2C', '#A80D26'],
  dawn: ['#FFFFFF', '#FF9A3D', '#E5322D', '#2F6BFF'],
};

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform float band; uniform vec3 a,b,c,d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 u=gl_FragCoord.xy/r; vec2 q=u*vec2(r.x/r.y,1.)*1.6;
  float w=n(q+t*.12)+.5*n(q*2.1-t*.09);
  vec3 col;
  if(band>.5){
    float g=1.-u.y+.32*(w-.75)+.12*sin(u.x*3.+t*.25);
    g+=(h(gl_FragCoord.xy+fract(t))-.5)*.16;
    col=mix(a,b,smoothstep(.22,.5,g)); col=mix(col,c,smoothstep(.5,.74,g)); col=mix(col,d,smoothstep(.76,1.02,g));
  }else{
    float g=clamp(w/1.5,0.,1.); g+=(h(gl_FragCoord.xy+fract(t))-.5)*.2;
    col=mix(a,b,smoothstep(.1,.45,g)); col=mix(col,c,smoothstep(.45,.75,g)); col=mix(col,d,smoothstep(.8,1.,g));
  }
  gl_FragColor=vec4(col,1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function paintField(canvas, palette, { still = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  PALETTES[palette].forEach((hex, i) => gl.uniform3fv(at('abcd'[i]), rgb(hex)));
  gl.uniform1f(at('band'), palette === 'dawn' ? 1 : 0);

  let frame = 0;
  let last = 0;
  let visible = true;
  const draw = (now) => {
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * scale);
    const h = Math.round(canvas.clientHeight * scale);
    if (w && h) {
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(at('r'), w, h);
      gl.uniform1f(at('t'), now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.on = '';
    }
  };
  const loop = (now) => {
    if (now - last > 40) { last = now; draw(now); }
    frame = visible ? requestAnimationFrame(loop) : 0;
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !frame && !still) frame = requestAnimationFrame(loop);
    if (visible && still) draw(4000);
  });
  seen.observe(canvas);
  return () => { seen.disconnect(); cancelAnimationFrame(frame); visible = false; gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
