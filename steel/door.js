window.SteelViewer=function(d,Y,X){const g=document.createElement("canvas"),e=g.getContext("webgl",{alpha:!0,antialias:!0,powerPreference:"low-power"});if(!e)throw Error("No WebGL");const P=e.createProgram();function q(t,o){const a=e.createShader(t);if(e.shaderSource(a,o),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(a));e.attachShader(P,a)}if(q(e.VERTEX_SHADER,`
 attribute vec3 p,n;
 attribute vec4 tint;
 attribute float leaf;
 uniform vec4 camera;
 uniform vec3 hinge;
 varying vec3 normal,pos,point;
 varying vec4 col;
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 void main(){
   vec3 v=p;
   col=tint;
   point=p;
   normal=n;
   if(leaf>.5){
     vec2 pivot=vec2(hinge.x,.071);
     v.xz=turn(hinge.y)*(v.xz-pivot)+pivot;
     normal.xz=turn(hinge.y)*normal.xz;
   }
   v.xz=turn(camera.x)*v.xz;
   normal.xz=turn(camera.x)*normal.xz;
   v.x+=hinge.z;
   v.y+=.02;
   v.yz=turn(camera.y)*v.yz;
   normal.yz=turn(camera.y)*normal.yz;
   v.z-=camera.z;
   pos=v;
   gl_Position=vec4(v.x*3.49/camera.w,v.y*3.49,-v.z-2.,-v.z);
 }`),q(e.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 normal,point,pos;
 varying vec4 col;
 void main(){
   vec3 N=normalize(normal),V=normalize(-pos);
   vec3 R=reflect(-V,N);
   vec3 L=normalize(vec3(-.78,.59,.33));
   float sky=.57+.18*N.y+.27*max(dot(N,L),0.)+.17*max(0.,N.z);
   float rim=pow(1.-abs(dot(N,V)),3.);
   float glint=smoothstep(.94,1.,dot(R,L))+.7*smoothstep(.965,1.,dot(R,normalize(vec3(.9,.52,-.2))));
   float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(.399,1.86)))*492.37)-.5;
   vec3 a=col.rgb*sky*(1.+.14*point.y)+(.07+.24*col.w)*abs(R.y)*vec3(1.,.93,.85);
   a+=vec3(1.,.89,.71)*(.35*glint+.17*rim)*(.3+col.w);
   if(col.w>.8){
     float sheen=smoothstep(.0,.05,abs(R.y))*.7+.2;
     a=mix(vec3(.2,.19,.17),vec3(.94,.93,.9),sheen);
   }
   if(col.w>1.5){
     float panel=1.-smoothstep(.1,.2,abs(R.x+.56+R.y*.32));
     a=mix(vec3(.64,.61,.57),vec3(.29,.27,.25),smoothstep(-.18,.16,R.y))+.24*panel;
   }
   gl_FragColor=vec4(a+grain*.013,1.);
 }`),e.linkProgram(P),!e.getProgramParameter(P,e.LINK_STATUS))throw Error("No graphics program");e.useProgram(P),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL);const a0=e.getUniformLocation(P,"camera"),r0=e.getUniformLocation(P,"hinge"),v=(t,o=.3)=>[(t>>16)/255,(t>>8&255)/255,(t&255)/255,o],T=v(3552826,.46),U=v(2368552),L=v(1052690,.34),n0=v(4276549),C=v(16775663,.07),i0=v(4735809),j=v(12894913,.98),A=v(9012347,.62),c0=v(16777215,2),G=v(591881,.1),K={x:0,y:0,z:0,leaf:0},N=(t,o=0,a=0,h=0)=>({x:t.x+o,y:t.y+a,z:t.z+h,leaf:t===K?0:1});let F=[];const Q=[0,1,2,0,2,3];function n(t,o,a,h,c,r,i,p,s=0){const H=[t.x+a,t.y+h,t.z+c],u=[r/2,i/2,p/2];for(let f=0;f<3;f++)for(const R of[1,-1]){const w=(f+1)%3,l=(f+2)%3,e0=[];for(const[W,h0]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const V=H.slice(),o0=[0,0,0];o0[f]=R,V[f]+=R*u[f],V[w]+=W*u[w],V[l]+=h0*u[l],e0.push([...V,...o0,...o,t.leaf])}for(const W of Q)F.push(...e0[W])}}function I(t,o,a,h,c,r,i,p=!0){const s=(u,f,R)=>{const w=Math.cos(u),l=Math.sin(u);return[t.x+a+r*w,t.y+h+(p?r*l:f*i/2),t.z+c+(p?f*i/2:r*l),...R?p?[0,0,f]:[0,f,0]:p?[w,l,0]:[w,0,l],...o,t.leaf]},H=Array.from({length:16},(u,f)=>Math.PI*f/8);H.forEach((u,f)=>{const R=H[(f+1)%16],w=[s(u,-1),s(R,-1),s(R,1),s(u,1)];for(const l of Q)F.push(...w[l]);for(const l of[-1,1])F.push(...s(0,l,!0),...s(u,l,!0),...s(R,l,!0))})}function s0(){const t=e.createBuffer(),o=F.length/11;return e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array(F),e.STATIC_DRAW),F=[],{buffer:t,count:o}}function f0(t){e.bindBuffer(e.ARRAY_BUFFER,t.buffer);for(const[o,a,h]of[["p",3,0],["n",3,3],["tint",4,6],["leaf",1,10]]){const c=e.getAttribLocation(P,o);e.enableVertexAttribArray(c),e.vertexAttribPointer(c,a,e.FLOAT,!1,44,h*4)}}const l0=[0,1].map(t=>{const o=N(K),a=t?-1:1;for(const r of[-1,1])n(o,U,r*.493,0,0,.079,2.144,.144,.004),n(o,T,r*.505,0,.076,.055,2.144,.018,.003),n(o,U,r*.46,0,.051,.023,2.05,.043,.003);n(o,U,0,1.034,0,.924,.076,.144,.003),n(o,T,0,1.044,.076,.958,.055,.018,.003),n(o,U,0,-1.052,0,.925,.04,.148,.003),n(o,A,0,-1.031,.02,.918,.006,.117);const h=N(o,-a*.453,-.018,.071),c=N(h,a*.453,0,-.071);n(c,G,0,0,0,.897,2.013,.111,.003),n(c,t?i0:T,0,0,.057,.887,2.003,.019,.003),n(c,t?C:T,0,0,-.057,.887,2.003,.019,.003);for(const r of[.87,.38,-.78]){for(const i of[-1,1])I(o,L,-a*.452,r+i*.032,.073,.015,.062,!1);I(o,A,-a*.452,r,.073,.014,.003,!1)}if(t){for(const i of[.65,.33,0,-.33,-.65])n(c,j,.017,i,.068,.515,.017,.004,.002);const r=N(c,.029,0,-.068);n(r,C,0,0,0,.59,1.768,.016,.006),n(r,A,0,0,-.008,.553,1.705,.003),n(r,c0,0,0,-.011,.535,1.691,.006,.002);for(const i of[-1,1])n(r,C,i*.278,0,-.011,.018,1.733,.016,.005),n(r,C,0,i*.858,-.011,.565,.018,.016,.005)}else for(const i of[1,-1]){let p=0;for(let s=-.435;s<.44;s+=.0106)s>.185&&s<.304||n(c,T,s,0,.0668*i,.0079,1.995,.0045);n(c,n0,.244,0,.067*i,.11,1.998,.004,.001)}for(const r of[-1,1]){const i=N(c,t?-.341:.245,-.02,.069*r),p=t?.078:.277;n(i,L,0,0,.009*r,.072,p,.02,.008),I(i,L,0,.018,.046*r,.021,.068),n(i,L,-a*.056,.018,.078*r,.153,.032,.033,.008),t&&(n(i,L,0,.331,.013*r,.076,.095,.026,.009),n(i,A,0,.33,.028*r,.036,.005,.004),n(i,L,0,-.104,.009*r,.069,.078,.02,.007),I(i,A,0,-.106,.021*r,.019,.008),n(i,G,0,-.11,.026*r,.006,.018,.003));const s=t?-.34:0;I(c,A,s,.433,.071*r,.017,.011),I(c,G,s,.433,.077*r,.01,.004)}return n(c,A,a*.45,0,0,.004,.37,.053),n(c,j,a*.453,-.022,0,.008,.036,.02,.002),{dir:a,...s0()}});d.replaceChildren(g);const D=(t,o,a)=>Math.min(a,Math.max(o,t));let x,b=!1,y=null,O=0,J=0,M=0,_=0,B=1,m=0,k=0,z=1,E=0,Z=1;function m0(t){const o=D(t-J,8,52);J=t,O=0;const a=X.matches?1:1-Math.exp(-o/(y?42:122)),h=b?-x.dir*1.26:0;M+=(m-M)*a,_+=(k-_)*a,B+=(z-B)*a,E+=(h-E)*a,e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniform4f(a0,M,_,4.41*Z/B+Math.abs(E)*.44,g.width/g.height),e.uniform3f(r0,-x.dir*.453,E,-Math.sin(M)*.24*Math.abs(Math.sin(E))),e.drawArrays(e.TRIANGLES,0,x.count),Math.abs(h-E)+Math.abs(z-B)+Math.abs(m-M)+Math.abs(k-_)>6e-4&&S()}function S(){!O&&x&&(O=requestAnimationFrame(m0))}function $(){const t=d.clientWidth,o=d.clientHeight;if(!t||!o)return;const a=Math.min(2,window.devicePixelRatio||1);g.width=Math.round(t*a),g.height=Math.round(o*a),e.viewport(0,0,g.width,g.height),Z=Math.max(1,.67*o/t),S()}new ResizeObserver($).observe(d),$(),d.addEventListener("pointerdown",t=>{!t.isPrimary||t.button!==0||(y={x:t.clientX,y:t.clientY,angle:M,height:_},d.setPointerCapture(t.pointerId))}),d.addEventListener("pointermove",t=>{!y||!t.isPrimary||(m=y.angle+(t.clientX-y.x)*.012,k=D(y.height+(t.clientY-y.y)*.004,-.24,.42),S())}),d.addEventListener("lostpointercapture",()=>{y=null,S()});function t0(t=!1){m=-.325+(t?Math.PI:0),z=1,k=.106,b=!1,Y(!1)}return{setModel(t,o){x=l0[t],f0(x),t0(o),E=0,_=k,M=m+(X.matches?0:.38),B=1,S()},control(t){switch(t){case"open":b=!b,Y(b),b&&(m=-x.dir*.67+Math.round((m+x.dir*.67)/(2*Math.PI))*2*Math.PI,z=1,k=.128);break;case"flip":m+=Math.PI,b=!1,Y(b);break;case"left":m-=Math.PI/8;break;case"right":m+=Math.PI/8;break;case"in":z=D(z+.24,.76,2.44);break;case"out":z=D(z-.24,.76,2.44);break;case"reset":t0(),m+=Math.round((M-m)/(2*Math.PI))*2*Math.PI;break}S()}}};
