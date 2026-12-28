// The slow, grainy color behind every screen. One canvas for the whole site:
// when the screen changes, the colors melt from one set to the next.
// If WebGL is missing, the CSS gradient underneath does the job.

// Four colors, from the top of the screen to the bottom.
const PALETTES = {
  ask: ['#FFF8F1', '#FFC48A', '#FF7A3D', '#E23A2E'],
  red: ['#A50A25', '#C40F2A', '#D6202B', '#D93A1E'],
  watch: ['#FFE08A', '#FFC95C', '#FF9F45', '#F4693A'],
};

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec3 a,b,c,d;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 u=gl_FragCoord.xy/r; vec2 q=u*vec2(min(r.x/r.y,1.4),1.)*1.7;
  float w=n(q+vec2(t*.10,-t*.05))+.5*n(q*2.1-t*.08);
  float g=1.-u.y+.42*(w-.75)+.10*sin(u.x*3.2+t*.22);
  g+=(h(gl_FragCoord.xy+floor(mod(t*24.,60.))*17.)-.5)*.15;
  vec3 col=mix(a,b,smoothstep(.16,.46,g)); col=mix(col,c,smoothstep(.46,.76,g)); col=mix(col,d,smoothstep(.76,1.08,g));
  gl_FragColor=vec4(col,1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function paintField(canvas, name, { still = false } = {}) {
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
  const at = Object.fromEntries(['r', 't', 'a', 'b', 'c', 'd'].map((k) => [k, gl.getUniformLocation(program, k)]));

  let colors = PALETTES[name].map(rgb);
  let last = 0;
  const draw = (now) => {
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * scale);
    const h = Math.round(canvas.clientHeight * scale);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(at.r, w, h);
    gl.uniform1f(at.t, (now / 1000) % 3600);
    colors.forEach((c, i) => gl.uniform3fv(at['abcd'[i]], c));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.on = '';
  };
  const loop = (now) => {
    if (now - last > 40) { last = now; draw(now); }
    requestAnimationFrame(loop);
  };
  draw(4000);
  if (still) addEventListener('resize', () => draw(4000)); else requestAnimationFrame(loop);

  return (next) => {
    colors = PALETTES[next].map(rgb);
    draw(still ? 4000 : performance.now());
  };
}
