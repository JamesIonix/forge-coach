var Bs=i=>(i=Math.max(0,Math.min(1,i)),i*i*i*(i*(6*i-15)+10)),dn=i=>(i=Math.max(0,Math.min(1,i)),i*i*(3-2*i)),Fs=(i,t,e)=>Bs((i-t)/(e-t)),mh=(i,t,e)=>{let n={};for(let s in i)n[s]=i[s]+(t[s]-i[s])*e;return n},Os=new Set(["deadlift","swing","goblet","row","carrymarch","lunge","march","airsquat","hinge","squathold","walk"]),wc={carrymarch:1,march:1,walk:1},zs=class{constructor(t){this.s=t,this.rig=t.rig,this.list=[],this.mv=null,this.mode="",this.t0=0,this.zero=0}look(t){let e=f=>{let x=Math.sin(f*127.1+11.7)*43758.5453;return x-Math.floor(x)},s=Math.floor(t/3.3),r=0;for(let f=s-1;f<=s;f++)for(let[x,_]of[[e(f)*2.4,1],[e(f)*2.4+.34,e(f+.5)>.84]]){let g=t-f*3.3-x;_&&g>0&&g<.3&&(r=Math.max(r,g<.075?dn(g/.075):g<.11?1:1-dn((g-.11)/.17)))}let o=1.15,a=Math.floor(t/o+e(7)),c=e(a*1.7),l=dn((t/o+e(7)-a)/.06),h=e((a-1)*1.7),d=this.mode==="rest"?1:.45,u=this.mode==="rest"?.16*Math.sin(t/7.3):0;return{blink:r,x:(h+(c-h)*l-.5)*.22*d+u,y:((e(a*2.9)-.5)*l+(e((a-1)*2.9)-.5)*(1-l))*.12*d-.03}}P(t){return this.rig.pose(t),t}loopOf(t){return e=>this.P(t.pose((e%t.dur+t.dur)%t.dur))}introOf(t){return e=>this.P(t.intro.pose(Math.max(0,Math.min(t.intro.dur,e))))}wait(t,e=.2){return n=>{let s=t.intro?t.intro.pose(0):t.from?t.from():t.pose(0),r=dn(n/1.5),o=.5-.5*Math.cos(n/3.9*6.2832+Math.acos(1-2*Math.max(.02,Math.min(.98,e))));return s.br=(s.br||0)*(1-r)+o*r*.95,s.hq||(s.nf=(s.nf||0)+r*(1.1*Math.sin(n/5.3*6.28)-.8*o)),this.P(s)}}easy(t,e){let n=this.bell,s=this.rig;return r=>{let o=0,a=0,c=r%137;for(let[d,u]of[[7.5,14],[24,32.5],[47,52],[63,73],[86,93.5],[108,118],[127,133]])c>d&&c<u&&(o=Math.min(Fs(c,d,d+1.3),1-Fs(c,u-1.5,u)),a=Math.min(dn((c-d-1)/.5),1-dn((c-d-3.1)/.8))*(d>40&&d<70?0:1));let l=1-dn(r/2.5),h=this.s.moves.easy;if(o<=0)this.P(h(r,0,0,l));else if(o>=1)this.P(h(r,1,a,l));else{this.P(h(r,0,0,l));let d=s.state();this.P(h(r,1,a,l));let u=s.state();s.mix(d,u,o,{out:.7})}n?(s.bp=n.p.clone(),s.bq=n.q.clone()):s.bq=null,s.holds={}}}blend(t,e,n,s={}){let r=this.rig;return o=>{let a=Bs(o/n);if(a>=1)return e(o);t(o);let c=r.state();e(o);let l=r.state(),h=o/n,d=s.step?{f:{L:Fs(h,.05,.55),R:Fs(h,.45,.95)}}:{};r.mix(c,l,d.f?(d.f.L+d.f.R)/2:a,{...s,...d,a:s.step?a:void 0,b:a}),s.bell&&(r.bp=s.bell.p.clone(),r.bq=s.bell.q.clone())}}span(t,e,n=.4,s=1.9){let r=["pelvis","head","hand.L","hand.R","foot.L","foot.R","shin.L","shin.R"],o=l=>(l(0),r.map(h=>this.rig.at(h))),a=o(t),c=o(e);return Math.max(n,Math.min(s,.32+1.15*Math.max(...a.map((l,h)=>l.distanceTo(c[h])))))}frozen(t){return()=>this.rig.mix(t,t,0)}now(t){let e=this.list[0];for(let n of this.list)n.at<=t+1e-9&&(e=n);return e}sample(t){let e=this.now(t);e&&e.f((t-e.at)*(e.rate||1))}stateAt(t){return this.sample(t),this.rig.state()}carry(t){let e=this.now(t);if(e&&!e.busy){let s=(t-e.at)*(e.rate||1),r=e.rate||1;return o=>e.f(s+o*r)}let n=this.stateAt(t);return this.frozen(n)}set(t){this.list=t}shift(t){for(let e of this.list)e.at+=t;this.t0+=t}begin(t,e,n){this.prev={mode:this.mode,mv:this.mv},this.mode=t,this.mv=e,this.t0=n}show(t,e){this.begin("show",t,e);let n=t.intro?t.intro.dur:0;return this.set([...n?[{at:e,f:this.introOf(t)}]:[],{at:e+n,f:this.loopOf(t)}]),this.bell=null,{fade:!0}}rate(t,e){for(let n of this.list){let s=n.rate||1;n.at=e-(e-n.at)*s/t,n.rate=t}}ready(t,e,n){let s=n||{mode:this.mode,mv:this.mv,t:e},r=s.mv===t,o=!r,a=null,c,l=this.wait(t);if(r&&s.mode&&s.mode!=="rest"){a=this.carry(e);let d=this.span(a,l,.6)*(Os.has(t.id)?1.25:1);return this.begin("ready",t,e),this.set([{at:e,f:this.blend(a,l,d,{step:Os.has(t.id),kneel:t.id==="childpose"}),busy:1},{at:e+d,f:u=>l(u+d)}]),{fade:o}}let h=Os.has(t.id);if(s.mode==="rest"&&h&&!(r&&this.rested!==t)){if(!r||!this.bell!=!(t.down||t.intro)){this.bell=this.ground(t),a=this.easy(t),o=!0;let d=a;a=u=>d(u+.2)}else a=this.carry(e);return this.begin("ready",t,e),c=this.pick(t,e,a),this.set(c),{fade:o}}return this.begin("ready",t,e),this.bell=null,this.set([{at:e,f:l}]),{fade:!0}}ground(t){if(t.intro)this.P(t.intro.pose(0));else if(t.down)this.P(t.down());else return null;return{p:this.rig.bp.clone(),q:this.rig.bq.clone()}}posed(t,e){return this.P(t[e]()),this.rig.state()}pick(t,e,n){let s=this.wait(t),r=this.bell;if(!t.down||t.intro)return[{at:e,f:this.blend(n,s,1.1,{step:1,bell:t.intro&&r}),busy:1},{at:e+1.1,f:c=>s(c+1.1)}];let o=this.frozen(this.posed(t,"down")),a={at:e,f:this.blend(n,o,1.25,{step:1,bell:r}),busy:1};if(t.id==="deadlift")return[a,{at:e+1.25,f:this.blend(o,s,.5),busy:1},{at:e+1.75,f:c=>s(c+.5)}];if(t.via){let c=this.frozen(this.posed(t,"via"));return[a,{at:e+1.25,f:this.blend(o,c,1),busy:1},{at:e+2.25,f:this.blend(c,s,.9,{arc:.07}),busy:1},{at:e+3.15,f:l=>s(l+.9)}]}return[a,{at:e+1.25,f:this.blend(o,s,1),busy:1},{at:e+2.25,f:c=>s(c+1)}]}reps(t,e,n,s){if(this.mode==="reps"&&this.mv===t&&Math.abs(this.t0-n)<.08&&s<this.end){let b=this.end;return this.end=this.t0+(t.intro?t.intro.dur:0)+e*(t.rep||t.dur),this.set([...this.list.filter(v=>v.at<b-1e-6),...this.after(t,this.end)]),{fade:!1}}let r=t.intro?t.intro.dur:0,o=t.rep||t.dur,a=n+r+e*o,c=this.mv===t&&this.mode&&this.mode!=="rest",l=this.loopOf(t),h=r&&this.introOf(t),d=!c,u=[],f=c?this.carry(s):null;this.begin("reps",t,n),this.bell=null,this.end=a;let x=b=>b<r?h(b):l(b-r),_=Math.max(s,n),g=c?Math.min(.45,o*.25):0,m=_-n;if(n>s){let b=f||this.wait(t);u.push({at:s,f:b})}if(c&&m<r+e*o-g){let b=n>s?u[0].f:f,v=_-s;u.push({at:_,f:this.blend(M=>b(M+v),M=>x(M+m),g),busy:1})}return u.push({at:c?_+g:_,f:b=>x(b+m+g*(c?1:0))}),u.push(...this.after(t,a)),u=u.filter((b,v)=>v===0||b.at>=u[0].at),this.set(u),{fade:d}}after(t,e){if(!t.intro){let h=t.pose(0).br||0,d=this.wait(t,h);return[{at:e,f:d}]}let n=t.intro,s=n.dur-n.times.tHike,r=this.wait(t),o=this.introOf(t),a=.62,c=2.35;return[{at:e,f:h=>o(h<a?n.dur-s*(h/a):n.times.tHike-n.times.tHike*dn((h-a)/(c-a))),down:c},{at:e+c,f:r}]}hold(t,e,n,s){let r=this.mv===t&&this.mode&&this.mode!=="rest",o=r?this.carry(s):null,a=Math.max(s,n),c=a-n,l=n+e,h;if(t.rep)return this.reps(t,Math.max(1,Math.round(e/t.rep)),n,s);if(wc[t.id]){let x=t.dur/wc[t.id],_=Math.max(1,Math.round(e/x)),g=_*x/e,m=this.loopOf(t),b=V=>m(Math.min(V,e-1e-6)*g),v=this.rig,M=.9,E=t.from&&(()=>this.P(t.from())),C=E&&this.blend(E,b,M,{step:1}),O={lift:.03};h=E?V=>{if(V<M)return C(V);if(V<e-M)return b(V);b(V);let R=v.state();E();let S=v.state();v.mix(R,S,Bs((V-e+M)/M),O)}:b}else if(t.in){let x=t.dur-t.out,_=Math.min(1,e/(t.in+x+2)),g=t.in*_,m=x*_,b=t.T(t.in),v=t.T(t.out),M=4.2,E=Math.max(1,e-g-m);h=C=>{if(C<g)return this.P(t.pose(0,t.T(C/_)));if(C>e-m){let j=t.T(t.out+Math.max(0,C-e+m)/_);return this.P(t.pose(0,j))}let O=C-g,V=O/M,R=Math.floor(V),S=Math.min(1,(R+dn((V-R-.45)/.5))/Math.max(1,E/M-.5)),U=mh(b,v,S),$=b.b??.1,Z=.5-.5*Math.cos(V*6.2832),J=dn(O/1.2)*dn((E-O)/1.2);return"b"in U&&(U.b=(1-J)*(O<E/2?$:v.b)+J*(.06+.9*Z)),this.P(t.pose(C,U))}}else{let x=t.from?()=>this.P(t.from()):this.wait(t),_=this.loopOf(t),g=t.from?Math.min(t.id==="plank"?1.1:1.9,e/4):.5,m={out:.2,kneel:t.id==="childpose",lift:t.id==="childpose"?0:void 0},b=this.blend(x,_,g,m),v=this.rig;h=M=>{if(M<g)return b(M);if(M<e-g)return _(M);_(M);let E=v.state();x(M);let C=v.state();v.mix(E,C,Bs((M-e+g)/g),m)}}this.begin("hold",t,n),this.bell=null,this.end=l;let d=this.wait(t,t.in?t.T(0).b??.2:.2),u=[];n>s&&u.push({at:s,f:o||this.wait(t)});let f=.4;if(r&&c<e-f){let x=n>s?u[0].f:o,_=a-s;u.push({at:a,f:this.blend(g=>x(g+_),g=>h(g+c),f),busy:1},{at:a+f,f:g=>h(g+c+f)})}else u.push({at:a,f:x=>h(x+c)});return u.push({at:l,f:d}),this.set(u),{fade:!r}}rest(t,e){let n=this.mv,s=this.mode;if(s==="rest")return{fade:!1};let r=n&&Os.has(n.id)&&s;if(this.rested=n,!r){this.begin("rest",n,t),this.bell=null;let _=this.easy(n,e);return this.set([{at:t,f:g=>_(g+.1)}]),{fade:!0}}let o=this.now(t),a={at:t},c=this.carry(t),l=[],h=t,d=(this.sample(t),this.rig.bq?{...this.rig.holds}:{});this.bell=n.down||n.intro?this.ground(n):null;let u=this.bell;if(n.intro){if(d.R&&o.down){let _=t-o.at;l.push({at:h,f:g=>o.f(_+g)}),h+=o.down-_,c=this.wait(n)}else if(d.R){let _=this.after(n,0)[0];l.push({at:h,f:this.blend(c,_.f,.25),busy:1},{at:h+.25,f:g=>_.f(g+.25)}),h+=_.down,c=this.wait(n)}}else if(n.down&&d.R){let _=this.frozen(this.posed(n,"down"));if(n.via){let m=this.frozen(this.posed(n,"via")),b=this.span(c,m,.8);l.push({at:h,f:this.blend(c,m,b,{arc:.07}),busy:1}),h+=b,c=m}let g=this.span(c,_,n.id==="deadlift"?.35:1);l.push({at:h,f:this.blend(c,_,g),busy:1}),h+=g,c=_}let f=this.easy(n,e),x=this.span(c,f,1.1,2.4)*1.15;return l.push({at:h,f:this.blend(c,f,x,{step:1,bell:u,a:void 0}),busy:1},{at:h+x,f:_=>f(_+x)}),this.begin("rest",n,t),this.set(l),{fade:!1}}};var gh=0,Ac=1,xh=2;var Rl=1,_h=2,Dn=3,ti=0,Ye=1,on=2,jn=0,ki=1,Ec=2,Tc=3,Rc=4,yh=5,fi=100,vh=101,Mh=102,bh=103,Sh=104,wh=200,Ah=201,Eh=202,Th=203,Oo=204,Bo=205,Rh=206,Ch=207,Ph=208,Ih=209,Lh=210,Dh=211,Uh=212,Nh=213,Fh=214,zo=0,ko=1,Vo=2,Wi=3,Ho=4,Go=5,Wo=6,Xo=7,Cl=0,Oh=1,Bh=2,wn=0,zh=1,kh=2,Vh=3,Hh=4,Gh=5,Wh=6,Xh=7;var Pl=300,Xi=301,qi=302,qo=303,Yo=304,Hr=306,Zo=1e3,gi=1001,$o=1002,je=1003,qh=1004;var ks=1005;var an=1006,io=1007;var xi=1008;var Bn=1009,Il=1010,Ll=1011,xs=1012,ic=1013,zn=1014,gn=1015,Ts=1016,sc=1017,rc=1018,Yi=1020,Dl=35902,Ul=1021,Nl=1022,Qe=1023,Fl=1024,Ol=1025,Vi=1026,Zi=1027,Bl=1028,oc=1029,zl=1030,ac=1031;var cc=1033,ur=33776,dr=33777,fr=33778,pr=33779,Jo=35840,Ko=35841,Qo=35842,jo=35843,ta=36196,ea=37492,na=37496,ia=37808,sa=37809,ra=37810,oa=37811,aa=37812,ca=37813,la=37814,ha=37815,ua=37816,da=37817,fa=37818,pa=37819,ma=37820,ga=37821,mr=36492,xa=36494,_a=36495,kl=36283,ya=36284,va=36285,Ma=36286;var gr=2300,ba=2301,so=2302,Cc=2400,Pc=2401,Ic=2402;var Yh=3200,Zh=3201;var $h=0,Jh=1,Qn="",rn="srgb",ni="srgb-linear",Gr="linear",ue="srgb";var wi=7680;var Lc=519,Kh=512,Qh=513,jh=514,Wr=515,tu=516,eu=517,nu=518,iu=519,Dc=35044;var xr="300 es",Nn=2e3,_r=2001,ei=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ro=Math.PI/180,Sa=180/Math.PI;function ts(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[i&255]+Ne[i>>8&255]+Ne[i>>16&255]+Ne[i>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function Le(i,t,e){return Math.max(t,Math.min(e,i))}function su(i,t){return(i%t+t)%t}function oo(i,t,e){return(1-e)*i+e*t}function os(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function qe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var bt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},te=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],x=n[8],_=s[0],g=s[3],m=s[6],b=s[1],v=s[4],M=s[7],E=s[2],C=s[5],O=s[8];return r[0]=o*_+a*b+c*E,r[3]=o*g+a*v+c*C,r[6]=o*m+a*M+c*O,r[1]=l*_+h*b+d*E,r[4]=l*g+h*v+d*C,r[7]=l*m+h*M+d*O,r[2]=u*_+f*b+x*E,r[5]=u*g+f*v+x*C,r[8]=u*m+f*M+x*O,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,u=a*c-h*r,f=l*r-o*c,x=e*d+n*u+s*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/x;return t[0]=d*_,t[1]=(s*l-h*n)*_,t[2]=(a*n-s*o)*_,t[3]=u*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=f*_,t[7]=(n*c-l*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ao.makeScale(t,e)),this}rotate(t){return this.premultiply(ao.makeRotation(-t)),this}translate(t,e){return this.premultiply(ao.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ao=new te;function Vl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function yr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ru(){let i=yr("canvas");return i.style.display="block",i}var Uc={};function us(i){i in Uc||(Uc[i]=!0,console.warn(i))}function ou(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function au(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function cu(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var re={enabled:!0,workingColorSpace:ni,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ue&&(i.r=On(i.r),i.g=On(i.g),i.b=On(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ue&&(i.r=Hi(i.r),i.g=Hi(i.g),i.b=Hi(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Qn?Gr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function On(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Hi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Nc=[.64,.33,.3,.6,.15,.06],Fc=[.2126,.7152,.0722],Oc=[.3127,.329],Bc=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zc=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);re.define({[ni]:{primaries:Nc,whitePoint:Oc,transfer:Gr,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:Fc,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:Nc,whitePoint:Oc,transfer:ue,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:Fc,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}});var Ai,wa=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ai===void 0&&(Ai=yr("canvas")),Ai.width=t.width,Ai.height=t.height;let n=Ai.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ai}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=yr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=On(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(On(e[n]/255)*255):e[n]=On(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},lu=0,vr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=ts(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(co(s[o].image)):r.push(co(s[o]))}else r=co(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function co(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?wa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var hu=0,tn=class i extends ei{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=gi,s=gi,r=an,o=xi,a=Qe,c=Bn,l=i.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hu++}),this.uuid=ts(),this.name="",this.source=new vr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new bt(0,0),this.repeat=new bt(1,1),this.center=new bt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Pl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Zo:t.x=t.x-Math.floor(t.x);break;case gi:t.x=t.x<0?0:1;break;case $o:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Zo:t.y=t.y-Math.floor(t.y);break;case gi:t.y=t.y<0?0:1;break;case $o:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=Pl;tn.DEFAULT_ANISOTROPY=1;var xe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],x=c[9],_=c[2],g=c[6],m=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(x+g)<.1&&Math.abs(l+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,M=(f+1)/2,E=(m+1)/2,C=(h+u)/4,O=(d+_)/4,V=(x+g)/4;return v>M&&v>E?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=C/n,r=O/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=C/s,r=V/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=O/r,s=V/r),this.set(n,s,r,e),this}let b=Math.sqrt((g-x)*(g-x)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(b)<.001&&(b=1),this.x=(g-x)/b,this.y=(d-_)/b,this.z=(u-h)/b,this.w=Math.acos((l+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Aa=class extends ei{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:an,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new tn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new vr(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},xn=class extends Aa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Mr=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ea=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var we=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],d=n[s+3],u=r[o+0],f=r[o+1],x=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=x,t[e+3]=_;return}if(d!==_||c!==u||l!==f||h!==x){let g=1-a,m=c*u+l*f+h*x+d*_,b=m>=0?1:-1,v=1-m*m;if(v>Number.EPSILON){let E=Math.sqrt(v),C=Math.atan2(E,m*b);g=Math.sin(g*C)/E,a=Math.sin(a*C)/E}let M=a*b;if(c=c*g+u*M,l=l*g+f*M,h=h*g+x*M,d=d*g+_*M,g===1-a){let E=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=E,l*=E,h*=E,d*=E}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],d=r[o],u=r[o+1],f=r[o+2],x=r[o+3];return t[e]=a*x+h*d+c*f-l*u,t[e+1]=c*x+h*u+l*d-a*f,t[e+2]=l*x+h*f+a*u-c*d,t[e+3]=h*x-a*d-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),d=a(r/2),u=c(n/2),f=c(s/2),x=c(r/2);switch(o){case"XYZ":this._x=u*h*d+l*f*x,this._y=l*f*d-u*h*x,this._z=l*h*x+u*f*d,this._w=l*h*d-u*f*x;break;case"YXZ":this._x=u*h*d+l*f*x,this._y=l*f*d-u*h*x,this._z=l*h*x-u*f*d,this._w=l*h*d+u*f*x;break;case"ZXY":this._x=u*h*d-l*f*x,this._y=l*f*d+u*h*x,this._z=l*h*x+u*f*d,this._w=l*h*d-u*f*x;break;case"ZYX":this._x=u*h*d-l*f*x,this._y=l*f*d+u*h*x,this._z=l*h*x-u*f*d,this._w=l*h*d+u*f*x;break;case"YZX":this._x=u*h*d+l*f*x,this._y=l*f*d+u*h*x,this._z=l*h*x-u*f*d,this._w=l*h*d-u*f*x;break;case"XZY":this._x=u*h*d-l*f*x,this._y=l*f*d-u*h*x,this._z=l*h*x+u*f*d,this._w=l*h*d+u*f*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>d){let f=2*Math.sqrt(1+n-a-d);this._w=(h-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>d){let f=2*Math.sqrt(1+a-n-d);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+d-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Le(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-e)*h)/l,u=Math.sin(e*h)/l;return this._w=o*d+this._w*u,this._x=n*d+this._x*u,this._y=s*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(kc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(kc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),d=2*(r*n-o*e);return this.x=e+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return lo.copy(this).projectOnVector(t),this.sub(lo)}reflect(t){return this.sub(lo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},lo=new G,kc=new we,_i=class{constructor(t=new G(1/0,1/0,1/0),e=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(fn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(fn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=fn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,fn):fn.fromBufferAttribute(r,o),fn.applyMatrix4(t.matrixWorld),this.expandByPoint(fn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Vs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vs.copy(n.boundingBox)),Vs.applyMatrix4(t.matrixWorld),this.union(Vs)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,fn),fn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(as),Hs.subVectors(this.max,as),Ei.subVectors(t.a,as),Ti.subVectors(t.b,as),Ri.subVectors(t.c,as),qn.subVectors(Ti,Ei),Yn.subVectors(Ri,Ti),oi.subVectors(Ei,Ri);let e=[0,-qn.z,qn.y,0,-Yn.z,Yn.y,0,-oi.z,oi.y,qn.z,0,-qn.x,Yn.z,0,-Yn.x,oi.z,0,-oi.x,-qn.y,qn.x,0,-Yn.y,Yn.x,0,-oi.y,oi.x,0];return!ho(e,Ei,Ti,Ri,Hs)||(e=[1,0,0,0,1,0,0,0,1],!ho(e,Ei,Ti,Ri,Hs))?!1:(Gs.crossVectors(qn,Yn),e=[Gs.x,Gs.y,Gs.z],ho(e,Ei,Ti,Ri,Hs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,fn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(fn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Rn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Rn=[new G,new G,new G,new G,new G,new G,new G,new G],fn=new G,Vs=new _i,Ei=new G,Ti=new G,Ri=new G,qn=new G,Yn=new G,oi=new G,as=new G,Hs=new G,Gs=new G,ai=new G;function ho(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ai.fromArray(i,r);let a=s.x*Math.abs(ai.x)+s.y*Math.abs(ai.y)+s.z*Math.abs(ai.z),c=t.dot(ai),l=e.dot(ai),h=n.dot(ai);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var uu=new _i,cs=new G,uo=new G,_s=class{constructor(t=new G,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):uu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;cs.subVectors(t,this.center);let e=cs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(cs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(uo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(cs.copy(t.center).add(uo)),this.expandByPoint(cs.copy(t.center).sub(uo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Cn=new G,fo=new G,Ws=new G,Zn=new G,po=new G,Xs=new G,mo=new G,Ta=class{constructor(t=new G,e=new G(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Cn.copy(this.origin).addScaledVector(this.direction,e),Cn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){fo.copy(t).add(e).multiplyScalar(.5),Ws.copy(e).sub(t).normalize(),Zn.copy(this.origin).sub(fo);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Ws),a=Zn.dot(this.direction),c=-Zn.dot(Ws),l=Zn.lengthSq(),h=Math.abs(1-o*o),d,u,f,x;if(h>0)if(d=o*c-a,u=o*a-c,x=r*h,d>=0)if(u>=-x)if(u<=x){let _=1/h;d*=_,u*=_,f=d*(d+o*u+2*a)+u*(o*d+u+2*c)+l}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u<=-x?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l):u<=x?(d=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(fo).addScaledVector(Ws,u),f}intersectSphere(t,e){Cn.subVectors(t.center,this.origin);let n=Cn.dot(this.direction),s=Cn.dot(Cn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-u.z)*d,c=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,c=(t.min.z-u.z)*d),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Cn)!==null}intersectTriangle(t,e,n,s,r){po.subVectors(e,t),Xs.subVectors(n,t),mo.crossVectors(po,Xs);let o=this.direction.dot(mo),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Zn.subVectors(this.origin,t);let c=a*this.direction.dot(Xs.crossVectors(Zn,Xs));if(c<0)return null;let l=a*this.direction.dot(po.cross(Zn));if(l<0||c+l>o)return null;let h=-a*Zn.dot(mo);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ye=class i{constructor(t,e,n,s,r,o,a,c,l,h,d,u,f,x,_,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,d,u,f,x,_,g)}set(t,e,n,s,r,o,a,c,l,h,d,u,f,x,_,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=x,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Ci.setFromMatrixColumn(t,0).length(),r=1/Ci.setFromMatrixColumn(t,1).length(),o=1/Ci.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=o*h,f=o*d,x=a*h,_=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=f+x*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=x+f*l,e[10]=o*c}else if(t.order==="YXZ"){let u=c*h,f=c*d,x=l*h,_=l*d;e[0]=u+_*a,e[4]=x*a-f,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=f*a-x,e[6]=_+u*a,e[10]=o*c}else if(t.order==="ZXY"){let u=c*h,f=c*d,x=l*h,_=l*d;e[0]=u-_*a,e[4]=-o*d,e[8]=x+f*a,e[1]=f+x*a,e[5]=o*h,e[9]=_-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let u=o*h,f=o*d,x=a*h,_=a*d;e[0]=c*h,e[4]=x*l-f,e[8]=u*l+_,e[1]=c*d,e[5]=_*l+u,e[9]=f*l-x,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let u=o*c,f=o*l,x=a*c,_=a*l;e[0]=c*h,e[4]=_-u*d,e[8]=x*d+f,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*d+x,e[10]=u-_*d}else if(t.order==="XZY"){let u=o*c,f=o*l,x=a*c,_=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=u*d+_,e[5]=o*h,e[9]=f*d-x,e[2]=x*d-f,e[6]=a*h,e[10]=_*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(du,t,fu)}lookAt(t,e,n){let s=this.elements;return Je.subVectors(t,e),Je.lengthSq()===0&&(Je.z=1),Je.normalize(),$n.crossVectors(n,Je),$n.lengthSq()===0&&(Math.abs(n.z)===1?Je.x+=1e-4:Je.z+=1e-4,Je.normalize(),$n.crossVectors(n,Je)),$n.normalize(),qs.crossVectors(Je,$n),s[0]=$n.x,s[4]=qs.x,s[8]=Je.x,s[1]=$n.y,s[5]=qs.y,s[9]=Je.y,s[2]=$n.z,s[6]=qs.z,s[10]=Je.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],x=n[2],_=n[6],g=n[10],m=n[14],b=n[3],v=n[7],M=n[11],E=n[15],C=s[0],O=s[4],V=s[8],R=s[12],S=s[1],U=s[5],$=s[9],Z=s[13],J=s[2],j=s[6],tt=s[10],dt=s[14],et=s[3],xt=s[7],St=s[11],Rt=s[15];return r[0]=o*C+a*S+c*J+l*et,r[4]=o*O+a*U+c*j+l*xt,r[8]=o*V+a*$+c*tt+l*St,r[12]=o*R+a*Z+c*dt+l*Rt,r[1]=h*C+d*S+u*J+f*et,r[5]=h*O+d*U+u*j+f*xt,r[9]=h*V+d*$+u*tt+f*St,r[13]=h*R+d*Z+u*dt+f*Rt,r[2]=x*C+_*S+g*J+m*et,r[6]=x*O+_*U+g*j+m*xt,r[10]=x*V+_*$+g*tt+m*St,r[14]=x*R+_*Z+g*dt+m*Rt,r[3]=b*C+v*S+M*J+E*et,r[7]=b*O+v*U+M*j+E*xt,r[11]=b*V+v*$+M*tt+E*St,r[15]=b*R+v*Z+M*dt+E*Rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],u=t[10],f=t[14],x=t[3],_=t[7],g=t[11],m=t[15];return x*(+r*c*d-s*l*d-r*a*u+n*l*u+s*a*f-n*c*f)+_*(+e*c*f-e*l*u+r*o*u-s*o*f+s*l*h-r*c*h)+g*(+e*l*d-e*a*f-r*o*d+n*o*f+r*a*h-n*l*h)+m*(-s*a*h-e*c*d+e*a*u+s*o*d-n*o*u+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],u=t[10],f=t[11],x=t[12],_=t[13],g=t[14],m=t[15],b=d*g*l-_*u*l+_*c*f-a*g*f-d*c*m+a*u*m,v=x*u*l-h*g*l-x*c*f+o*g*f+h*c*m-o*u*m,M=h*_*l-x*d*l+x*a*f-o*_*f-h*a*m+o*d*m,E=x*d*c-h*_*c-x*a*u+o*_*u+h*a*g-o*d*g,C=e*b+n*v+s*M+r*E;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/C;return t[0]=b*O,t[1]=(_*u*r-d*g*r-_*s*f+n*g*f+d*s*m-n*u*m)*O,t[2]=(a*g*r-_*c*r+_*s*l-n*g*l-a*s*m+n*c*m)*O,t[3]=(d*c*r-a*u*r-d*s*l+n*u*l+a*s*f-n*c*f)*O,t[4]=v*O,t[5]=(h*g*r-x*u*r+x*s*f-e*g*f-h*s*m+e*u*m)*O,t[6]=(x*c*r-o*g*r-x*s*l+e*g*l+o*s*m-e*c*m)*O,t[7]=(o*u*r-h*c*r+h*s*l-e*u*l-o*s*f+e*c*f)*O,t[8]=M*O,t[9]=(x*d*r-h*_*r-x*n*f+e*_*f+h*n*m-e*d*m)*O,t[10]=(o*_*r-x*a*r+x*n*l-e*_*l-o*n*m+e*a*m)*O,t[11]=(h*a*r-o*d*r-h*n*l+e*d*l+o*n*f-e*a*f)*O,t[12]=E*O,t[13]=(h*_*s-x*d*s+x*n*u-e*_*u-h*n*g+e*d*g)*O,t[14]=(x*a*s-o*_*s-x*n*c+e*_*c+o*n*g-e*a*g)*O,t[15]=(o*d*s-h*a*s+h*n*c-e*d*c-o*n*u+e*a*u)*O,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,u=r*l,f=r*h,x=r*d,_=o*h,g=o*d,m=a*d,b=c*l,v=c*h,M=c*d,E=n.x,C=n.y,O=n.z;return s[0]=(1-(_+m))*E,s[1]=(f+M)*E,s[2]=(x-v)*E,s[3]=0,s[4]=(f-M)*C,s[5]=(1-(u+m))*C,s[6]=(g+b)*C,s[7]=0,s[8]=(x+v)*O,s[9]=(g-b)*O,s[10]=(1-(u+_))*O,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Ci.set(s[0],s[1],s[2]).length(),o=Ci.set(s[4],s[5],s[6]).length(),a=Ci.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],pn.copy(this);let l=1/r,h=1/o,d=1/a;return pn.elements[0]*=l,pn.elements[1]*=l,pn.elements[2]*=l,pn.elements[4]*=h,pn.elements[5]*=h,pn.elements[6]*=h,pn.elements[8]*=d,pn.elements[9]*=d,pn.elements[10]*=d,e.setFromRotationMatrix(pn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Nn){let c=this.elements,l=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),u=(n+s)/(n-s),f,x;if(a===Nn)f=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===_r)f=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Nn){let c=this.elements,l=1/(e-t),h=1/(n-s),d=1/(o-r),u=(e+t)*l,f=(n+s)*h,x,_;if(a===Nn)x=(o+r)*d,_=-2*d;else if(a===_r)x=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ci=new G,pn=new ye,du=new G(0,0,0),fu=new G(1,1,1),$n=new G,qs=new G,Je=new G,Vc=new ye,Hc=new we,kn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Le(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Le(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Le(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Vc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Vc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hc.setFromEuler(this),this.setFromQuaternion(Hc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var br=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},pu=0,Gc=new G,Pi=new we,Pn=new ye,Ys=new G,ls=new G,mu=new G,gu=new we,Wc=new G(1,0,0),Xc=new G(0,1,0),qc=new G(0,0,1),Yc={type:"added"},xu={type:"removed"},Ii={type:"childadded",child:null},go={type:"childremoved",child:null},_n=class i extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=ts(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new G,e=new kn,n=new we,s=new G(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ye},normalMatrix:{value:new te}}),this.matrix=new ye,this.matrixWorld=new ye,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Pi.setFromAxisAngle(t,e),this.quaternion.multiply(Pi),this}rotateOnWorldAxis(t,e){return Pi.setFromAxisAngle(t,e),this.quaternion.premultiply(Pi),this}rotateX(t){return this.rotateOnAxis(Wc,t)}rotateY(t){return this.rotateOnAxis(Xc,t)}rotateZ(t){return this.rotateOnAxis(qc,t)}translateOnAxis(t,e){return Gc.copy(t).applyQuaternion(this.quaternion),this.position.add(Gc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wc,t)}translateY(t){return this.translateOnAxis(Xc,t)}translateZ(t){return this.translateOnAxis(qc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Pn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ys.copy(t):Ys.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Pn.lookAt(ls,Ys,this.up):Pn.lookAt(Ys,ls,this.up),this.quaternion.setFromRotationMatrix(Pn),s&&(Pn.extractRotation(s.matrixWorld),Pi.setFromRotationMatrix(Pn),this.quaternion.premultiply(Pi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Yc),Ii.child=t,this.dispatchEvent(Ii),Ii.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(xu),go.child=t,this.dispatchEvent(go),go.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Pn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Pn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Pn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Yc),Ii.child=t,this.dispatchEvent(Ii),Ii.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,t,mu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,gu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),f=o(t.animations),x=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};_n.DEFAULT_UP=new G(0,1,0);_n.DEFAULT_MATRIX_AUTO_UPDATE=!0;_n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var mn=new G,In=new G,xo=new G,Ln=new G,Li=new G,Di=new G,Zc=new G,_o=new G,yo=new G,vo=new G,Mo=new xe,bo=new xe,So=new xe,pi=class i{constructor(t=new G,e=new G,n=new G){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),mn.subVectors(t,e),s.cross(mn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){mn.subVectors(s,e),In.subVectors(n,e),xo.subVectors(t,e);let o=mn.dot(mn),a=mn.dot(In),c=mn.dot(xo),l=In.dot(In),h=In.dot(xo),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(l*c-a*h)*u,x=(o*h-a*c)*u;return r.set(1-f-x,x,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,Ln)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ln.x),c.addScaledVector(o,Ln.y),c.addScaledVector(a,Ln.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return Mo.setScalar(0),bo.setScalar(0),So.setScalar(0),Mo.fromBufferAttribute(t,e),bo.fromBufferAttribute(t,n),So.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Mo,r.x),o.addScaledVector(bo,r.y),o.addScaledVector(So,r.z),o}static isFrontFacing(t,e,n,s){return mn.subVectors(n,e),In.subVectors(t,e),mn.cross(In).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mn.subVectors(this.c,this.b),In.subVectors(this.a,this.b),mn.cross(In).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Li.subVectors(s,n),Di.subVectors(r,n),_o.subVectors(t,n);let c=Li.dot(_o),l=Di.dot(_o);if(c<=0&&l<=0)return e.copy(n);yo.subVectors(t,s);let h=Li.dot(yo),d=Di.dot(yo);if(h>=0&&d<=h)return e.copy(s);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(Li,o);vo.subVectors(t,r);let f=Li.dot(vo),x=Di.dot(vo);if(x>=0&&f<=x)return e.copy(r);let _=f*l-c*x;if(_<=0&&l>=0&&x<=0)return a=l/(l-x),e.copy(n).addScaledVector(Di,a);let g=h*x-f*d;if(g<=0&&d-h>=0&&f-x>=0)return Zc.subVectors(r,s),a=(d-h)/(d-h+(f-x)),e.copy(s).addScaledVector(Zc,a);let m=1/(g+_+u);return o=_*m,a=u*m,e.copy(n).addScaledVector(Li,o).addScaledVector(Di,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Hl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Jn={h:0,s:0,l:0},Zs={h:0,s:0,l:0};function wo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ne=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=rn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=n,re.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=re.workingColorSpace){if(t=su(t,1),e=Le(e,0,1),n=Le(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=wo(o,r,t+1/3),this.g=wo(o,r,t),this.b=wo(o,r,t-1/3)}return re.toWorkingColorSpace(this,s),this}setStyle(t,e=rn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=rn){let n=Hl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=On(t.r),this.g=On(t.g),this.b=On(t.b),this}copyLinearToSRGB(t){return this.r=Hi(t.r),this.g=Hi(t.g),this.b=Hi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=rn){return re.fromWorkingColorSpace(Fe.copy(this),t),Math.round(Le(Fe.r*255,0,255))*65536+Math.round(Le(Fe.g*255,0,255))*256+Math.round(Le(Fe.b*255,0,255))}getHexString(t=rn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.fromWorkingColorSpace(Fe.copy(this),e);let n=Fe.r,s=Fe.g,r=Fe.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=re.workingColorSpace){return re.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=rn){re.fromWorkingColorSpace(Fe.copy(this),t);let e=Fe.r,n=Fe.g,s=Fe.b;return t!==rn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Jn),this.setHSL(Jn.h+t,Jn.s+e,Jn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Jn),t.getHSL(Zs);let n=oo(Jn.h,Zs.h,e),s=oo(Jn.s,Zs.s,e),r=oo(Jn.l,Zs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Fe=new ne;ne.NAMES=Hl;var _u=0,$i=class extends ei{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=ts(),this.name="",this.blending=ki,this.side=ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Oo,this.blendDst=Bo,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ne(0,0,0),this.blendAlpha=0,this.depthFunc=Wi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wi,this.stencilZFail=wi,this.stencilZPass=wi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ki&&(n.blending=this.blending),this.side!==ti&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Oo&&(n.blendSrc=this.blendSrc),this.blendDst!==Bo&&(n.blendDst=this.blendDst),this.blendEquation!==fi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Wi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Lc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==wi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==wi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==wi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ji=class extends $i{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Cl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ae=new G,$s=new bt,De=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Dc,this.updateRanges=[],this.gpuType=gn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$s.fromBufferAttribute(this,e),$s.applyMatrix3(t),this.setXY(e,$s.x,$s.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=os(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=qe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=os(e,this.array)),e}setX(t,e){return this.normalized&&(e=qe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=os(e,this.array)),e}setY(t,e){return this.normalized&&(e=qe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=os(e,this.array)),e}setZ(t,e){return this.normalized&&(e=qe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=os(e,this.array)),e}setW(t,e){return this.normalized&&(e=qe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=qe(e,this.array),n=qe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=qe(e,this.array),n=qe(n,this.array),s=qe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=qe(e,this.array),n=qe(n,this.array),s=qe(s,this.array),r=qe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Dc&&(t.usage=this.usage),t}};var Sr=class extends De{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var wr=class extends De{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var be=class extends De{constructor(t,e,n){super(new Float32Array(t),e,n)}},yu=0,sn=new ye,Ao=new _n,Ui=new G,Ke=new _i,hs=new _i,Ce=new G,He=class i extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yu++}),this.uuid=ts(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Vl(t)?wr:Sr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new te().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return sn.makeRotationFromQuaternion(t),this.applyMatrix4(sn),this}rotateX(t){return sn.makeRotationX(t),this.applyMatrix4(sn),this}rotateY(t){return sn.makeRotationY(t),this.applyMatrix4(sn),this}rotateZ(t){return sn.makeRotationZ(t),this.applyMatrix4(sn),this}translate(t,e,n){return sn.makeTranslation(t,e,n),this.applyMatrix4(sn),this}scale(t,e,n){return sn.makeScale(t,e,n),this.applyMatrix4(sn),this}lookAt(t){return Ao.lookAt(t),Ao.updateMatrix(),this.applyMatrix4(Ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ui).negate(),this.translate(Ui.x,Ui.y,Ui.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new be(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _i);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ke.setFromBufferAttribute(r),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,Ke.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,Ke.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint(Ke.min),this.boundingBox.expandByPoint(Ke.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _s);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(t){let n=this.boundingSphere.center;if(Ke.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];hs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ce.addVectors(Ke.min,hs.min),Ke.expandByPoint(Ce),Ce.addVectors(Ke.max,hs.max),Ke.expandByPoint(Ce)):(Ke.expandByPoint(hs.min),Ke.expandByPoint(hs.max))}Ke.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ce.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ce));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Ce.fromBufferAttribute(a,l),c&&(Ui.fromBufferAttribute(t,l),Ce.add(Ui)),s=Math.max(s,n.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new De(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let V=0;V<n.count;V++)a[V]=new G,c[V]=new G;let l=new G,h=new G,d=new G,u=new bt,f=new bt,x=new bt,_=new G,g=new G;function m(V,R,S){l.fromBufferAttribute(n,V),h.fromBufferAttribute(n,R),d.fromBufferAttribute(n,S),u.fromBufferAttribute(r,V),f.fromBufferAttribute(r,R),x.fromBufferAttribute(r,S),h.sub(l),d.sub(l),f.sub(u),x.sub(u);let U=1/(f.x*x.y-x.x*f.y);isFinite(U)&&(_.copy(h).multiplyScalar(x.y).addScaledVector(d,-f.y).multiplyScalar(U),g.copy(d).multiplyScalar(f.x).addScaledVector(h,-x.x).multiplyScalar(U),a[V].add(_),a[R].add(_),a[S].add(_),c[V].add(g),c[R].add(g),c[S].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let V=0,R=b.length;V<R;++V){let S=b[V],U=S.start,$=S.count;for(let Z=U,J=U+$;Z<J;Z+=3)m(t.getX(Z+0),t.getX(Z+1),t.getX(Z+2))}let v=new G,M=new G,E=new G,C=new G;function O(V){E.fromBufferAttribute(s,V),C.copy(E);let R=a[V];v.copy(R),v.sub(E.multiplyScalar(E.dot(R))).normalize(),M.crossVectors(C,R);let U=M.dot(c[V])<0?-1:1;o.setXYZW(V,v.x,v.y,v.z,U)}for(let V=0,R=b.length;V<R;++V){let S=b[V],U=S.start,$=S.count;for(let Z=U,J=U+$;Z<J;Z+=3)O(t.getX(Z+0)),O(t.getX(Z+1)),O(t.getX(Z+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new De(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new G,r=new G,o=new G,a=new G,c=new G,l=new G,h=new G,d=new G;if(t)for(let u=0,f=t.count;u<f;u+=3){let x=t.getX(u+0),_=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,g),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,d=a.normalized,u=new l.constructor(c.length*h),f=0,x=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*h;for(let m=0;m<h;m++)u[x++]=l[f++]}return new De(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let u=l[h],f=t(u,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let f=l[d];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],d=r[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$c=new ye,ci=new Ta,Js=new _s,Jc=new G,Ks=new G,Qs=new G,js=new G,Eo=new G,tr=new G,Kc=new G,er=new G,Pe=class extends _n{constructor(t=new He,e=new Ji){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){tr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],d=r[c];h!==0&&(Eo.fromBufferAttribute(d,t),o?tr.addScaledVector(Eo,h):tr.addScaledVector(Eo.sub(e),h))}e.add(tr)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Js.copy(n.boundingSphere),Js.applyMatrix4(r),ci.copy(t.ray).recast(t.near),!(Js.containsPoint(ci.origin)===!1&&(ci.intersectSphere(Js,Jc)===null||ci.origin.distanceToSquared(Jc)>(t.far-t.near)**2))&&($c.copy(r).invert(),ci.copy(t.ray).applyMatrix4($c),!(n.boundingBox!==null&&ci.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ci)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let g=u[x],m=o[g.materialIndex],b=Math.max(g.start,f.start),v=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let M=b,E=v;M<E;M+=3){let C=a.getX(M),O=a.getX(M+1),V=a.getX(M+2);s=nr(this,m,t,n,l,h,d,C,O,V),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let g=x,m=_;g<m;g+=3){let b=a.getX(g),v=a.getX(g+1),M=a.getX(g+2);s=nr(this,o,t,n,l,h,d,b,v,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let g=u[x],m=o[g.materialIndex],b=Math.max(g.start,f.start),v=Math.min(c.count,Math.min(g.start+g.count,f.start+f.count));for(let M=b,E=v;M<E;M+=3){let C=M,O=M+1,V=M+2;s=nr(this,m,t,n,l,h,d,C,O,V),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let g=x,m=_;g<m;g+=3){let b=g,v=g+1,M=g+2;s=nr(this,o,t,n,l,h,d,b,v,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function vu(i,t,e,n,s,r,o,a){let c;if(t.side===Ye?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===ti,a),c===null)return null;er.copy(a),er.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(er);return l<e.near||l>e.far?null:{distance:l,point:er.clone(),object:i}}function nr(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Ks),i.getVertexPosition(c,Qs),i.getVertexPosition(l,js);let h=vu(i,t,e,n,Ks,Qs,js,Kc);if(h){let d=new G;pi.getBarycoord(Kc,Ks,Qs,js,d),s&&(h.uv=pi.getInterpolatedAttribute(s,a,c,l,d,new bt)),r&&(h.uv1=pi.getInterpolatedAttribute(r,a,c,l,d,new bt)),o&&(h.normal=pi.getInterpolatedAttribute(o,a,c,l,d,new G),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new G,materialIndex:0};pi.getNormal(Ks,Qs,js,u.normal),h.face=u,h.barycoord=d}return h}var An=class i extends He{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],u=0,f=0;x("z","y","x",-1,-1,n,e,t,o,r,0),x("z","y","x",1,-1,n,e,-t,o,r,1),x("x","z","y",1,1,t,n,e,s,o,2),x("x","z","y",1,-1,t,n,-e,s,o,3),x("x","y","z",1,-1,t,e,n,s,r,4),x("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new be(l,3)),this.setAttribute("normal",new be(h,3)),this.setAttribute("uv",new be(d,2));function x(_,g,m,b,v,M,E,C,O,V,R){let S=M/O,U=E/V,$=M/2,Z=E/2,J=C/2,j=O+1,tt=V+1,dt=0,et=0,xt=new G;for(let St=0;St<tt;St++){let Rt=St*U-Z;for(let Gt=0;Gt<j;Gt++){let Kt=Gt*S-$;xt[_]=Kt*b,xt[g]=Rt*v,xt[m]=J,l.push(xt.x,xt.y,xt.z),xt[_]=0,xt[g]=0,xt[m]=C>0?1:-1,h.push(xt.x,xt.y,xt.z),d.push(Gt/O),d.push(1-St/V),dt+=1}}for(let St=0;St<V;St++)for(let Rt=0;Rt<O;Rt++){let Gt=u+Rt+j*St,Kt=u+Rt+j*(St+1),rt=u+(Rt+1)+j*(St+1),ht=u+(Rt+1)+j*St;c.push(Gt,Kt,ht),c.push(Kt,rt,ht),et+=6}a.addGroup(f,et,R),f+=et,u+=dt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ki(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function ke(i){let t={};for(let e=0;e<i.length;e++){let n=Ki(i[e]);for(let s in n)t[s]=n[s]}return t}function Mu(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Gl(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}var bu={clone:Ki,merge:ke},Su=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,wu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,cn=class extends $i{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Su,this.fragmentShader=wu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ki(t.uniforms),this.uniformsGroups=Mu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Ar=class extends _n{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ye,this.projectionMatrix=new ye,this.projectionMatrixInverse=new ye,this.coordinateSystem=Nn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Kn=new G,Qc=new bt,jc=new bt,Ve=class extends Ar{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Sa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ro*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Sa*2*Math.atan(Math.tan(ro*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z),Kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z)}getViewSize(t,e){return this.getViewBounds(t,Qc,jc),e.subVectors(jc,Qc)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ro*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ni=-90,Fi=1,Ra=class extends _n{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ve(Ni,Fi,t,e);s.layers=this.layers,this.add(s);let r=new Ve(Ni,Fi,t,e);r.layers=this.layers,this.add(r);let o=new Ve(Ni,Fi,t,e);o.layers=this.layers,this.add(o);let a=new Ve(Ni,Fi,t,e);a.layers=this.layers,this.add(a);let c=new Ve(Ni,Fi,t,e);c.layers=this.layers,this.add(c);let l=new Ve(Ni,Fi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===_r)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Er=class extends tn{constructor(t,e,n,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:Xi,super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ca=class extends xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Er(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:an}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new An(5,5,5),r=new cn({name:"CubemapFromEquirect",uniforms:Ki(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ye,blending:jn});r.uniforms.tEquirect.value=e;let o=new Pe(s,r),a=e.minFilter;return e.minFilter===xi&&(e.minFilter=an),new Ra(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},To=new G,Au=new G,Eu=new te,Un=class{constructor(t=new G(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=To.subVectors(n,e).cross(Au.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(To),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Eu.getNormalMatrix(t),s=this.coplanarPoint(To).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},li=new _s,ir=new G,Tr=class{constructor(t=new Un,e=new Un,n=new Un,s=new Un,r=new Un,o=new Un){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Nn){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],u=s[7],f=s[8],x=s[9],_=s[10],g=s[11],m=s[12],b=s[13],v=s[14],M=s[15];if(n[0].setComponents(c-r,u-l,g-f,M-m).normalize(),n[1].setComponents(c+r,u+l,g+f,M+m).normalize(),n[2].setComponents(c+o,u+h,g+x,M+b).normalize(),n[3].setComponents(c-o,u-h,g-x,M-b).normalize(),n[4].setComponents(c-a,u-d,g-_,M-v).normalize(),e===Nn)n[5].setComponents(c+a,u+d,g+_,M+v).normalize();else if(e===_r)n[5].setComponents(a,d,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),li.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),li.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(li)}intersectsSprite(t){return li.center.set(0,0,0),li.radius=.7071067811865476,li.applyMatrix4(t.matrixWorld),this.intersectsSphere(li)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ir.x=s.normal.x>0?t.max.x:t.min.x,ir.y=s.normal.y>0?t.max.y:t.min.y,ir.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ir)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Wl(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Tu(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,d=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){let h=c.array,d=c.updateRanges;if(i.bindBuffer(l,a),d.length===0)i.bufferSubData(l,0,h);else{d.sort((f,x)=>f.start-x.start);let u=0;for(let f=1;f<d.length;f++){let x=d[u],_=d[f];_.start<=x.start+x.count+1?x.count=Math.max(x.count,_.start+_.count-x.start):(++u,d[u]=_)}d.length=u+1;for(let f=0,x=d.length;f<x;f++){let _=d[f];i.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var yi=class i extends He{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,d=t/a,u=e/c,f=[],x=[],_=[],g=[];for(let m=0;m<h;m++){let b=m*u-o;for(let v=0;v<l;v++){let M=v*d-r;x.push(M,-b,0),_.push(0,0,1),g.push(v/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let b=0;b<a;b++){let v=b+l*m,M=b+l*(m+1),E=b+1+l*(m+1),C=b+1+l*m;f.push(v,M,C),f.push(M,E,C)}this.setIndex(f),this.setAttribute("position",new be(x,3)),this.setAttribute("normal",new be(_,3)),this.setAttribute("uv",new be(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Ru=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Pu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Iu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Lu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Du=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Nu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Fu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ou=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ku=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Vu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Hu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Gu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Wu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,qu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Yu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Zu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$u=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ju=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ku=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ju=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,td=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ed=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,nd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,id=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sd="gl_FragColor = linearToOutputTexel( gl_FragColor );",rd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,od=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ad=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ld=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ud=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,pd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,md=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,gd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_d=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,vd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Md=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Sd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ad=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ed=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Td=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Cd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Id=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ld=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ud=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Nd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Fd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Od=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,kd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Vd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Wd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,qd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Yd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$d=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Jd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Kd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,jd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,tf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ef=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,of=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,af=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,cf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,uf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,df=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ff=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_f=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,yf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,vf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,bf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Af=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ef=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Tf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Rf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Cf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,If=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Df=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Nf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ff=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Of=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,$f=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Jf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,jf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ep=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,np=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ip=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,op=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ap=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ee={alphahash_fragment:Ru,alphahash_pars_fragment:Cu,alphamap_fragment:Pu,alphamap_pars_fragment:Iu,alphatest_fragment:Lu,alphatest_pars_fragment:Du,aomap_fragment:Uu,aomap_pars_fragment:Nu,batching_pars_vertex:Fu,batching_vertex:Ou,begin_vertex:Bu,beginnormal_vertex:zu,bsdfs:ku,iridescence_fragment:Vu,bumpmap_pars_fragment:Hu,clipping_planes_fragment:Gu,clipping_planes_pars_fragment:Wu,clipping_planes_pars_vertex:Xu,clipping_planes_vertex:qu,color_fragment:Yu,color_pars_fragment:Zu,color_pars_vertex:$u,color_vertex:Ju,common:Ku,cube_uv_reflection_fragment:Qu,defaultnormal_vertex:ju,displacementmap_pars_vertex:td,displacementmap_vertex:ed,emissivemap_fragment:nd,emissivemap_pars_fragment:id,colorspace_fragment:sd,colorspace_pars_fragment:rd,envmap_fragment:od,envmap_common_pars_fragment:ad,envmap_pars_fragment:cd,envmap_pars_vertex:ld,envmap_physical_pars_fragment:vd,envmap_vertex:hd,fog_vertex:ud,fog_pars_vertex:dd,fog_fragment:fd,fog_pars_fragment:pd,gradientmap_pars_fragment:md,lightmap_pars_fragment:gd,lights_lambert_fragment:xd,lights_lambert_pars_fragment:_d,lights_pars_begin:yd,lights_toon_fragment:Md,lights_toon_pars_fragment:bd,lights_phong_fragment:Sd,lights_phong_pars_fragment:wd,lights_physical_fragment:Ad,lights_physical_pars_fragment:Ed,lights_fragment_begin:Td,lights_fragment_maps:Rd,lights_fragment_end:Cd,logdepthbuf_fragment:Pd,logdepthbuf_pars_fragment:Id,logdepthbuf_pars_vertex:Ld,logdepthbuf_vertex:Dd,map_fragment:Ud,map_pars_fragment:Nd,map_particle_fragment:Fd,map_particle_pars_fragment:Od,metalnessmap_fragment:Bd,metalnessmap_pars_fragment:zd,morphinstance_vertex:kd,morphcolor_vertex:Vd,morphnormal_vertex:Hd,morphtarget_pars_vertex:Gd,morphtarget_vertex:Wd,normal_fragment_begin:Xd,normal_fragment_maps:qd,normal_pars_fragment:Yd,normal_pars_vertex:Zd,normal_vertex:$d,normalmap_pars_fragment:Jd,clearcoat_normal_fragment_begin:Kd,clearcoat_normal_fragment_maps:Qd,clearcoat_pars_fragment:jd,iridescence_pars_fragment:tf,opaque_fragment:ef,packing:nf,premultiplied_alpha_fragment:sf,project_vertex:rf,dithering_fragment:of,dithering_pars_fragment:af,roughnessmap_fragment:cf,roughnessmap_pars_fragment:lf,shadowmap_pars_fragment:hf,shadowmap_pars_vertex:uf,shadowmap_vertex:df,shadowmask_pars_fragment:ff,skinbase_vertex:pf,skinning_pars_vertex:mf,skinning_vertex:gf,skinnormal_vertex:xf,specularmap_fragment:_f,specularmap_pars_fragment:yf,tonemapping_fragment:vf,tonemapping_pars_fragment:Mf,transmission_fragment:bf,transmission_pars_fragment:Sf,uv_pars_fragment:wf,uv_pars_vertex:Af,uv_vertex:Ef,worldpos_vertex:Tf,background_vert:Rf,background_frag:Cf,backgroundCube_vert:Pf,backgroundCube_frag:If,cube_vert:Lf,cube_frag:Df,depth_vert:Uf,depth_frag:Nf,distanceRGBA_vert:Ff,distanceRGBA_frag:Of,equirect_vert:Bf,equirect_frag:zf,linedashed_vert:kf,linedashed_frag:Vf,meshbasic_vert:Hf,meshbasic_frag:Gf,meshlambert_vert:Wf,meshlambert_frag:Xf,meshmatcap_vert:qf,meshmatcap_frag:Yf,meshnormal_vert:Zf,meshnormal_frag:$f,meshphong_vert:Jf,meshphong_frag:Kf,meshphysical_vert:Qf,meshphysical_frag:jf,meshtoon_vert:tp,meshtoon_frag:ep,points_vert:np,points_frag:ip,shadow_vert:sp,shadow_frag:rp,sprite_vert:op,sprite_frag:ap},At={common:{diffuse:{value:new ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new bt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new ne(16777215)},opacity:{value:1},center:{value:new bt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},Sn={basic:{uniforms:ke([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:ke([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new ne(0)}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:ke([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new ne(0)},specular:{value:new ne(1118481)},shininess:{value:30}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:ke([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:ke([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new ne(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:ke([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:ke([At.points,At.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:ke([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:ke([At.common,At.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:ke([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:ke([At.sprite,At.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distanceRGBA:{uniforms:ke([At.common,At.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distanceRGBA_vert,fragmentShader:ee.distanceRGBA_frag},shadow:{uniforms:ke([At.lights,At.fog,{color:{value:new ne(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};Sn.physical={uniforms:ke([Sn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new bt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new bt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new ne(0)},specularColor:{value:new ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new bt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};var sr={r:0,b:0,g:0},hi=new kn,cp=new ye;function lp(i,t,e,n,s,r,o){let a=new ne(0),c=r===!0?0:1,l,h,d=null,u=0,f=null;function x(b){let v=b.isScene===!0?b.background:null;return v&&v.isTexture&&(v=(b.backgroundBlurriness>0?e:t).get(v)),v}function _(b){let v=!1,M=x(b);M===null?m(a,c):M&&M.isColor&&(m(M,1),v=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(b,v){let M=x(v);M&&(M.isCubeTexture||M.mapping===Hr)?(h===void 0&&(h=new Pe(new An(1,1,1),new cn({name:"BackgroundCubeMaterial",uniforms:Ki(Sn.backgroundCube.uniforms),vertexShader:Sn.backgroundCube.vertexShader,fragmentShader:Sn.backgroundCube.fragmentShader,side:Ye,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,C,O){this.matrixWorld.copyPosition(O.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),hi.copy(v.backgroundRotation),hi.x*=-1,hi.y*=-1,hi.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(hi.y*=-1,hi.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(cp.makeRotationFromEuler(hi)),h.material.toneMapped=re.getTransfer(M.colorSpace)!==ue,(d!==M||u!==M.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,d=M,u=M.version,f=i.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new Pe(new yi(2,2),new cn({name:"BackgroundMaterial",uniforms:Ki(Sn.background.uniforms),vertexShader:Sn.background.vertexShader,fragmentShader:Sn.background.fragmentShader,side:ti,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=re.getTransfer(M.colorSpace)!==ue,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(d!==M||u!==M.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,d=M,u=M.version,f=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,v){b.getRGB(sr,Gl(i)),n.buffers.color.setClear(sr.r,sr.g,sr.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(b,v=1){a.set(b),c=v,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(b){c=b,m(a,c)},render:_,addToRenderList:g}}function hp(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(S,U,$,Z,J){let j=!1,tt=d(Z,$,U);r!==tt&&(r=tt,l(r.object)),j=f(S,Z,$,J),j&&x(S,Z,$,J),J!==null&&t.update(J,i.ELEMENT_ARRAY_BUFFER),(j||o)&&(o=!1,M(S,U,$,Z),J!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(J).buffer))}function c(){return i.createVertexArray()}function l(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function d(S,U,$){let Z=$.wireframe===!0,J=n[S.id];J===void 0&&(J={},n[S.id]=J);let j=J[U.id];j===void 0&&(j={},J[U.id]=j);let tt=j[Z];return tt===void 0&&(tt=u(c()),j[Z]=tt),tt}function u(S){let U=[],$=[],Z=[];for(let J=0;J<e;J++)U[J]=0,$[J]=0,Z[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:$,attributeDivisors:Z,object:S,attributes:{},index:null}}function f(S,U,$,Z){let J=r.attributes,j=U.attributes,tt=0,dt=$.getAttributes();for(let et in dt)if(dt[et].location>=0){let St=J[et],Rt=j[et];if(Rt===void 0&&(et==="instanceMatrix"&&S.instanceMatrix&&(Rt=S.instanceMatrix),et==="instanceColor"&&S.instanceColor&&(Rt=S.instanceColor)),St===void 0||St.attribute!==Rt||Rt&&St.data!==Rt.data)return!0;tt++}return r.attributesNum!==tt||r.index!==Z}function x(S,U,$,Z){let J={},j=U.attributes,tt=0,dt=$.getAttributes();for(let et in dt)if(dt[et].location>=0){let St=j[et];St===void 0&&(et==="instanceMatrix"&&S.instanceMatrix&&(St=S.instanceMatrix),et==="instanceColor"&&S.instanceColor&&(St=S.instanceColor));let Rt={};Rt.attribute=St,St&&St.data&&(Rt.data=St.data),J[et]=Rt,tt++}r.attributes=J,r.attributesNum=tt,r.index=Z}function _(){let S=r.newAttributes;for(let U=0,$=S.length;U<$;U++)S[U]=0}function g(S){m(S,0)}function m(S,U){let $=r.newAttributes,Z=r.enabledAttributes,J=r.attributeDivisors;$[S]=1,Z[S]===0&&(i.enableVertexAttribArray(S),Z[S]=1),J[S]!==U&&(i.vertexAttribDivisor(S,U),J[S]=U)}function b(){let S=r.newAttributes,U=r.enabledAttributes;for(let $=0,Z=U.length;$<Z;$++)U[$]!==S[$]&&(i.disableVertexAttribArray($),U[$]=0)}function v(S,U,$,Z,J,j,tt){tt===!0?i.vertexAttribIPointer(S,U,$,J,j):i.vertexAttribPointer(S,U,$,Z,J,j)}function M(S,U,$,Z){_();let J=Z.attributes,j=$.getAttributes(),tt=U.defaultAttributeValues;for(let dt in j){let et=j[dt];if(et.location>=0){let xt=J[dt];if(xt===void 0&&(dt==="instanceMatrix"&&S.instanceMatrix&&(xt=S.instanceMatrix),dt==="instanceColor"&&S.instanceColor&&(xt=S.instanceColor)),xt!==void 0){let St=xt.normalized,Rt=xt.itemSize,Gt=t.get(xt);if(Gt===void 0)continue;let Kt=Gt.buffer,rt=Gt.type,ht=Gt.bytesPerElement,Tt=rt===i.INT||rt===i.UNSIGNED_INT||xt.gpuType===ic;if(xt.isInterleavedBufferAttribute){let _t=xt.data,Vt=_t.stride,Wt=xt.offset;if(_t.isInstancedInterleavedBuffer){for(let Ft=0;Ft<et.locationSize;Ft++)m(et.location+Ft,_t.meshPerAttribute);S.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ft=0;Ft<et.locationSize;Ft++)g(et.location+Ft);i.bindBuffer(i.ARRAY_BUFFER,Kt);for(let Ft=0;Ft<et.locationSize;Ft++)v(et.location+Ft,Rt/et.locationSize,rt,St,Vt*ht,(Wt+Rt/et.locationSize*Ft)*ht,Tt)}else{if(xt.isInstancedBufferAttribute){for(let _t=0;_t<et.locationSize;_t++)m(et.location+_t,xt.meshPerAttribute);S.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let _t=0;_t<et.locationSize;_t++)g(et.location+_t);i.bindBuffer(i.ARRAY_BUFFER,Kt);for(let _t=0;_t<et.locationSize;_t++)v(et.location+_t,Rt/et.locationSize,rt,St,Rt*ht,Rt/et.locationSize*_t*ht,Tt)}}else if(tt!==void 0){let St=tt[dt];if(St!==void 0)switch(St.length){case 2:i.vertexAttrib2fv(et.location,St);break;case 3:i.vertexAttrib3fv(et.location,St);break;case 4:i.vertexAttrib4fv(et.location,St);break;default:i.vertexAttrib1fv(et.location,St)}}}}b()}function E(){V();for(let S in n){let U=n[S];for(let $ in U){let Z=U[$];for(let J in Z)h(Z[J].object),delete Z[J];delete U[$]}delete n[S]}}function C(S){if(n[S.id]===void 0)return;let U=n[S.id];for(let $ in U){let Z=U[$];for(let J in Z)h(Z[J].object),delete Z[J];delete U[$]}delete n[S.id]}function O(S){for(let U in n){let $=n[U];if($[S.id]===void 0)continue;let Z=$[S.id];for(let J in Z)h(Z[J].object),delete Z[J];delete $[S.id]}}function V(){R(),o=!0,r!==s&&(r=s,l(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:V,resetDefaultState:R,dispose:E,releaseStatesOfGeometry:C,releaseStatesOfProgram:O,initAttributes:_,enableAttribute:g,disableUnusedAttributes:b}}function up(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,d){d!==0&&(i.drawArraysInstanced(n,l,h,d),e.update(h,n,d))}function a(l,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,d);let f=0;for(let x=0;x<d;x++)f+=h[x];e.update(f,n,1)}function c(l,h,d,u){if(d===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let x=0;x<l.length;x++)o(l[x],h[x],u[x]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,u,0,d);let x=0;for(let _=0;_<d;_++)x+=h[_]*u[_];e.update(x,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function dp(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let O=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(O.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(O){return!(O!==Qe&&n.convert(O)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(O){let V=O===Ts&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(O!==Bn&&n.convert(O)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&O!==gn&&!V)}function c(O){if(O==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";O="mediump"}return O==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=x>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:v,maxFragmentUniforms:M,vertexTextures:E,maxSamples:C}}function fp(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Un,a=new te,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){let x=d.clippingPlanes,_=d.clipIntersection,g=d.clipShadows,m=i.get(d);if(!s||x===null||x.length===0||r&&!g)r?h(null):l();else{let b=r?0:n,v=b*4,M=m.clippingState||null;c.value=M,M=h(x,u,v,f);for(let E=0;E!==v;++E)M[E]=e[E];m.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,x){let _=d!==null?d.length:0,g=null;if(_!==0){if(g=c.value,x!==!0||g===null){let m=f+_*4,b=u.matrixWorldInverse;a.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let v=0,M=f;v!==_;++v,M+=4)o.copy(d[v]).applyMatrix4(b,a),o.normal.toArray(g,M),g[M+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function pp(i){let t=new WeakMap;function e(o,a){return a===qo?o.mapping=Xi:a===Yo&&(o.mapping=qi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===qo||a===Yo)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new Ca(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var ys=class extends Ar{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Bi=4,tl=[.125,.215,.35,.446,.526,.582],mi=20,Ro=new ys,el=new ne,Co=null,Po=0,Io=0,Lo=!1,di=(1+Math.sqrt(5))/2,Oi=1/di,nl=[new G(-di,Oi,0),new G(di,Oi,0),new G(-Oi,0,di),new G(Oi,0,di),new G(0,di,-Oi),new G(0,di,Oi),new G(-1,1,-1),new G(1,1,-1),new G(-1,1,1),new G(1,1,1)],Rr=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Co=this._renderer.getRenderTarget(),Po=this._renderer.getActiveCubeFace(),Io=this._renderer.getActiveMipmapLevel(),Lo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Co,Po,Io),this._renderer.xr.enabled=Lo,t.scissorTest=!1,rr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Xi||t.mapping===qi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Co=this._renderer.getRenderTarget(),Po=this._renderer.getActiveCubeFace(),Io=this._renderer.getActiveMipmapLevel(),Lo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:an,minFilter:an,generateMipmaps:!1,type:Ts,format:Qe,colorSpace:ni,depthBuffer:!1},s=il(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=il(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=mp(r)),this._blurMaterial=gp(r,t,e)}return s}_compileMaterial(t){let e=new Pe(this._lodPlanes[0],t);this._renderer.compile(e,Ro)}_sceneToCubeUV(t,e,n,s){let a=new Ve(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(el),h.toneMapping=wn,h.autoClear=!1;let f=new Ji({name:"PMREM.Background",side:Ye,depthWrite:!1,depthTest:!1}),x=new Pe(new An,f),_=!1,g=t.background;g?g.isColor&&(f.color.copy(g),t.background=null,_=!0):(f.color.copy(el),_=!0);for(let m=0;m<6;m++){let b=m%3;b===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):b===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));let v=this._cubeSize;rr(s,b*v,m>2?v:0,v,v),h.setRenderTarget(s),_&&h.render(x,a),h.render(t,a)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=g}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Xi||t.mapping===qi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=rl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sl());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Pe(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;rr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Ro)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=nl[(s-r-1)%nl.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new Pe(this._lodPlanes[s],l),u=l.uniforms,f=this._sizeLods[n]-1,x=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*mi-1),_=r/x,g=isFinite(r)?1+Math.floor(h*_):mi;g>mi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${mi}`);let m=[],b=0;for(let O=0;O<mi;++O){let V=O/_,R=Math.exp(-V*V/2);m.push(R),O===0?b+=R:O<g&&(b+=2*R)}for(let O=0;O<m.length;O++)m[O]=m[O]/b;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:v}=this;u.dTheta.value=x,u.mipInt.value=v-n;let M=this._sizeLods[s],E=3*M*(s>v-Bi?s-v+Bi:0),C=4*(this._cubeSize-M);rr(e,E,C,3*M,2*M),c.setRenderTarget(e),c.render(d,Ro)}};function mp(i){let t=[],e=[],n=[],s=i,r=i-Bi+1+tl.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Bi?c=tl[o-i+Bi-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,d=1+l,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,x=6,_=3,g=2,m=1,b=new Float32Array(_*x*f),v=new Float32Array(g*x*f),M=new Float32Array(m*x*f);for(let C=0;C<f;C++){let O=C%3*2/3-1,V=C>2?0:-1,R=[O,V,0,O+2/3,V,0,O+2/3,V+1,0,O,V,0,O+2/3,V+1,0,O,V+1,0];b.set(R,_*x*C),v.set(u,g*x*C);let S=[C,C,C,C,C,C];M.set(S,m*x*C)}let E=new He;E.setAttribute("position",new De(b,_)),E.setAttribute("uv",new De(v,g)),E.setAttribute("faceIndex",new De(M,m)),t.push(E),s>Bi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function il(i,t,e){let n=new xn(i,t,e);return n.texture.mapping=Hr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function rr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function gp(i,t,e){let n=new Float32Array(mi),s=new G(0,1,0);return new cn({name:"SphericalGaussianBlur",defines:{n:mi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:lc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function sl(){return new cn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:lc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function rl(){return new cn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:lc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function lc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xp(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===qo||c===Yo,h=c===Xi||c===qi;if(l||h){let d=t.get(a),u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Rr(i)),d=l?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{let f=a.image;return l&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new Rr(i)),d=l?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function _p(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&us("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function yp(i,t,e,n){let s={},r=new WeakMap;function o(d){let u=d.target;u.index!==null&&t.remove(u.index);for(let x in u.attributes)t.remove(u.attributes[x]);for(let x in u.morphAttributes){let _=u.morphAttributes[x];for(let g=0,m=_.length;g<m;g++)t.remove(_[g])}u.removeEventListener("dispose",o),delete s[u.id];let f=r.get(u);f&&(t.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(d,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(d){let u=d.attributes;for(let x in u)t.update(u[x],i.ARRAY_BUFFER);let f=d.morphAttributes;for(let x in f){let _=f[x];for(let g=0,m=_.length;g<m;g++)t.update(_[g],i.ARRAY_BUFFER)}}function l(d){let u=[],f=d.index,x=d.attributes.position,_=0;if(f!==null){let b=f.array;_=f.version;for(let v=0,M=b.length;v<M;v+=3){let E=b[v+0],C=b[v+1],O=b[v+2];u.push(E,C,C,O,O,E)}}else if(x!==void 0){let b=x.array;_=x.version;for(let v=0,M=b.length/3-1;v<M;v+=3){let E=v+0,C=v+1,O=v+2;u.push(E,C,C,O,O,E)}}else return;let g=new(Vl(u)?wr:Sr)(u,1);g.version=_;let m=r.get(d);m&&t.remove(m),r.set(d,g)}function h(d){let u=r.get(d);if(u){let f=d.index;f!==null&&u.version<f.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function vp(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*o),e.update(f,n,1)}function l(u,f,x){x!==0&&(i.drawElementsInstanced(n,f,r,u*o,x),e.update(f,n,x))}function h(u,f,x){if(x===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,x);let g=0;for(let m=0;m<x;m++)g+=f[m];e.update(g,n,1)}function d(u,f,x,_){if(x===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)l(u[m]/o,f[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,u,0,_,0,x);let m=0;for(let b=0;b<x;b++)m+=f[b]*_[b];e.update(m,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Mp(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function bp(i,t,e){let n=new WeakMap,s=new xe;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==d){let R=function(){O.dispose(),n.delete(a),a.removeEventListener("dispose",R)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],v=0;f===!0&&(v=1),x===!0&&(v=2),_===!0&&(v=3);let M=a.attributes.position.count*v,E=1;M>t.maxTextureSize&&(E=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let C=new Float32Array(M*E*4*d),O=new Mr(C,M,E,d);O.type=gn,O.needsUpdate=!0;let V=v*4;for(let S=0;S<d;S++){let U=g[S],$=m[S],Z=b[S],J=M*E*4*S;for(let j=0;j<U.count;j++){let tt=j*V;f===!0&&(s.fromBufferAttribute(U,j),C[J+tt+0]=s.x,C[J+tt+1]=s.y,C[J+tt+2]=s.z,C[J+tt+3]=0),x===!0&&(s.fromBufferAttribute($,j),C[J+tt+4]=s.x,C[J+tt+5]=s.y,C[J+tt+6]=s.z,C[J+tt+7]=0),_===!0&&(s.fromBufferAttribute(Z,j),C[J+tt+8]=s.x,C[J+tt+9]=s.y,C[J+tt+10]=s.z,C[J+tt+11]=Z.itemSize===4?s.w:1)}}u={count:d,texture:O,size:new bt(M,E)},n.set(a,u),a.addEventListener("dispose",R)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let _=0;_<l.length;_++)f+=l[_];let x=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Sp(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,d=t.get(c,h);if(s.get(d)!==l&&(t.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return d}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var Qi=class extends tn{constructor(t,e,n,s,r,o,a,c,l,h=Vi){if(h!==Vi&&h!==Zi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Vi&&(n=zn),n===void 0&&h===Zi&&(n=Yi),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:je,this.minFilter=c!==void 0?c:je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Xl=new tn,ol=new Qi(1,1),ql=new Mr,Yl=new Ea,Zl=new Er,al=[],cl=[],ll=new Float32Array(16),hl=new Float32Array(9),ul=new Float32Array(4);function es(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=al[s];if(r===void 0&&(r=new Float32Array(s),al[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ee(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Te(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Xr(i,t){let e=cl[t];e===void 0&&(e=new Int32Array(t),cl[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function wp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Ap(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2fv(this.addr,t),Te(e,t)}}function Ep(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ee(e,t))return;i.uniform3fv(this.addr,t),Te(e,t)}}function Tp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4fv(this.addr,t),Te(e,t)}}function Rp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Te(e,t)}else{if(Ee(e,n))return;ul.set(n),i.uniformMatrix2fv(this.addr,!1,ul),Te(e,n)}}function Cp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Te(e,t)}else{if(Ee(e,n))return;hl.set(n),i.uniformMatrix3fv(this.addr,!1,hl),Te(e,n)}}function Pp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Te(e,t)}else{if(Ee(e,n))return;ll.set(n),i.uniformMatrix4fv(this.addr,!1,ll),Te(e,n)}}function Ip(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Lp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2iv(this.addr,t),Te(e,t)}}function Dp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3iv(this.addr,t),Te(e,t)}}function Up(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4iv(this.addr,t),Te(e,t)}}function Np(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Fp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2uiv(this.addr,t),Te(e,t)}}function Op(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3uiv(this.addr,t),Te(e,t)}}function Bp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4uiv(this.addr,t),Te(e,t)}}function zp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ol.compareFunction=Wr,r=ol):r=Xl,e.setTexture2D(t||r,s)}function kp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Yl,s)}function Vp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Zl,s)}function Hp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ql,s)}function Gp(i){switch(i){case 5126:return wp;case 35664:return Ap;case 35665:return Ep;case 35666:return Tp;case 35674:return Rp;case 35675:return Cp;case 35676:return Pp;case 5124:case 35670:return Ip;case 35667:case 35671:return Lp;case 35668:case 35672:return Dp;case 35669:case 35673:return Up;case 5125:return Np;case 36294:return Fp;case 36295:return Op;case 36296:return Bp;case 35678:case 36198:case 36298:case 36306:case 35682:return zp;case 35679:case 36299:case 36307:return kp;case 35680:case 36300:case 36308:case 36293:return Vp;case 36289:case 36303:case 36311:case 36292:return Hp}}function Wp(i,t){i.uniform1fv(this.addr,t)}function Xp(i,t){let e=es(t,this.size,2);i.uniform2fv(this.addr,e)}function qp(i,t){let e=es(t,this.size,3);i.uniform3fv(this.addr,e)}function Yp(i,t){let e=es(t,this.size,4);i.uniform4fv(this.addr,e)}function Zp(i,t){let e=es(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function $p(i,t){let e=es(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Jp(i,t){let e=es(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Kp(i,t){i.uniform1iv(this.addr,t)}function Qp(i,t){i.uniform2iv(this.addr,t)}function jp(i,t){i.uniform3iv(this.addr,t)}function tm(i,t){i.uniform4iv(this.addr,t)}function em(i,t){i.uniform1uiv(this.addr,t)}function nm(i,t){i.uniform2uiv(this.addr,t)}function im(i,t){i.uniform3uiv(this.addr,t)}function sm(i,t){i.uniform4uiv(this.addr,t)}function rm(i,t,e){let n=this.cache,s=t.length,r=Xr(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Te(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Xl,r[o])}function om(i,t,e){let n=this.cache,s=t.length,r=Xr(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Te(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Yl,r[o])}function am(i,t,e){let n=this.cache,s=t.length,r=Xr(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Te(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Zl,r[o])}function cm(i,t,e){let n=this.cache,s=t.length,r=Xr(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Te(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||ql,r[o])}function lm(i){switch(i){case 5126:return Wp;case 35664:return Xp;case 35665:return qp;case 35666:return Yp;case 35674:return Zp;case 35675:return $p;case 35676:return Jp;case 5124:case 35670:return Kp;case 35667:case 35671:return Qp;case 35668:case 35672:return jp;case 35669:case 35673:return tm;case 5125:return em;case 36294:return nm;case 36295:return im;case 36296:return sm;case 35678:case 36198:case 36298:case 36306:case 35682:return rm;case 35679:case 36299:case 36307:return om;case 35680:case 36300:case 36308:case 36293:return am;case 36289:case 36303:case 36311:case 36292:return cm}}var Pa=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Gp(e.type)}},Ia=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=lm(e.type)}},La=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Do=/(\w+)(\])?(\[|\.)?/g;function dl(i,t){i.seq.push(t),i.map[t.id]=t}function hm(i,t,e){let n=i.name,s=n.length;for(Do.lastIndex=0;;){let r=Do.exec(n),o=Do.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){dl(e,l===void 0?new Pa(a,i,t):new Ia(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new La(a),dl(e,d)),e=d}}}var Gi=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);hm(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function fl(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var um=37297,dm=0;function fm(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var pl=new te;function pm(i){re._getMatrix(pl,re.workingColorSpace,i);let t=`mat3( ${pl.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(i)){case Gr:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function ml(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+fm(i.getShaderSource(t),o)}else return s}function mm(i,t){let e=pm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function gm(i,t){let e;switch(t){case zh:e="Linear";break;case kh:e="Reinhard";break;case Vh:e="Cineon";break;case Hh:e="ACESFilmic";break;case Wh:e="AgX";break;case Xh:e="Neutral";break;case Gh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var or=new G;function xm(){re.getLuminanceCoefficients(or);let i=or.x.toFixed(4),t=or.y.toFixed(4),e=or.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function _m(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ds).join(`
`)}function ym(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function vm(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ds(i){return i!==""}function gl(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xl(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Da(i){return i.replace(Mm,Sm)}var bm=new Map;function Sm(i,t){let e=ee[t];if(e===void 0){let n=bm.get(t);if(n!==void 0)e=ee[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Da(e)}var wm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _l(i){return i.replace(wm,Am)}function Am(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yl(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Em(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Rl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===_h?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Dn&&(t="SHADOWMAP_TYPE_VSM"),t}function Tm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Xi:case qi:t="ENVMAP_TYPE_CUBE";break;case Hr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Rm(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===qi&&(t="ENVMAP_MODE_REFRACTION"),t}function Cm(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Cl:t="ENVMAP_BLENDING_MULTIPLY";break;case Oh:t="ENVMAP_BLENDING_MIX";break;case Bh:t="ENVMAP_BLENDING_ADD";break}return t}function Pm(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Im(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=Em(e),l=Tm(e),h=Rm(e),d=Cm(e),u=Pm(e),f=_m(e),x=ym(r),_=s.createProgram(),g,m,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ds).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ds).join(`
`),m.length>0&&(m+=`
`)):(g=[yl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ds).join(`
`),m=[yl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==wn?"#define TONE_MAPPING":"",e.toneMapping!==wn?ee.tonemapping_pars_fragment:"",e.toneMapping!==wn?gm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,mm("linearToOutputTexel",e.outputColorSpace),xm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ds).join(`
`)),o=Da(o),o=gl(o,e),o=xl(o,e),a=Da(a),a=gl(a,e),a=xl(a,e),o=_l(o),a=_l(a),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===xr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=b+g+o,M=b+m+a,E=fl(s,s.VERTEX_SHADER,v),C=fl(s,s.FRAGMENT_SHADER,M);s.attachShader(_,E),s.attachShader(_,C),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function O(U){if(i.debug.checkShaderErrors){let $=s.getProgramInfoLog(_).trim(),Z=s.getShaderInfoLog(E).trim(),J=s.getShaderInfoLog(C).trim(),j=!0,tt=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(j=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,E,C);else{let dt=ml(s,E,"vertex"),et=ml(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+$+`
`+dt+`
`+et)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(Z===""||J==="")&&(tt=!1);tt&&(U.diagnostics={runnable:j,programLog:$,vertexShader:{log:Z,prefix:g},fragmentShader:{log:J,prefix:m}})}s.deleteShader(E),s.deleteShader(C),V=new Gi(s,_),R=vm(s,_)}let V;this.getUniforms=function(){return V===void 0&&O(this),V};let R;this.getAttributes=function(){return R===void 0&&O(this),R};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(_,um)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=dm++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=E,this.fragmentShader=C,this}var Lm=0,Ua=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Na(t),e.set(t,n)),n}},Na=class{constructor(t){this.id=Lm++,this.code=t,this.usedTimes=0}};function Dm(i,t,e,n,s,r,o){let a=new br,c=new Ua,l=new Set,h=[],d=s.logarithmicDepthBuffer,u=s.vertexTextures,f=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(R){return l.add(R),R===0?"uv":`uv${R}`}function g(R,S,U,$,Z){let J=$.fog,j=Z.geometry,tt=R.isMeshStandardMaterial?$.environment:null,dt=(R.isMeshStandardMaterial?e:t).get(R.envMap||tt),et=dt&&dt.mapping===Hr?dt.image.height:null,xt=x[R.type];R.precision!==null&&(f=s.getMaxPrecision(R.precision),f!==R.precision&&console.warn("THREE.WebGLProgram.getParameters:",R.precision,"not supported, using",f,"instead."));let St=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,Rt=St!==void 0?St.length:0,Gt=0;j.morphAttributes.position!==void 0&&(Gt=1),j.morphAttributes.normal!==void 0&&(Gt=2),j.morphAttributes.color!==void 0&&(Gt=3);let Kt,rt,ht,Tt;if(xt){let vt=Sn[xt];Kt=vt.vertexShader,rt=vt.fragmentShader}else Kt=R.vertexShader,rt=R.fragmentShader,c.update(R),ht=c.getVertexShaderID(R),Tt=c.getFragmentShaderID(R);let _t=i.getRenderTarget(),Vt=i.state.buffers.depth.getReversed(),Wt=Z.isInstancedMesh===!0,Ft=Z.isBatchedMesh===!0,$t=!!R.map,ct=!!R.matcap,mt=!!dt,B=!!R.aoMap,It=!!R.lightMap,pt=!!R.bumpMap,N=!!R.normalMap,L=!!R.displacementMap,D=!!R.emissiveMap,F=!!R.metalnessMap,y=!!R.roughnessMap,p=R.anisotropy>0,w=R.clearcoat>0,T=R.dispersion>0,A=R.iridescence>0,I=R.sheen>0,k=R.transmission>0,H=p&&!!R.anisotropyMap,z=w&&!!R.clearcoatMap,st=w&&!!R.clearcoatNormalMap,X=w&&!!R.clearcoatRoughnessMap,at=A&&!!R.iridescenceMap,lt=A&&!!R.iridescenceThicknessMap,gt=I&&!!R.sheenColorMap,ut=I&&!!R.sheenRoughnessMap,Nt=!!R.specularMap,Lt=!!R.specularColorMap,Xt=!!R.specularIntensityMap,W=k&&!!R.transmissionMap,yt=k&&!!R.thicknessMap,nt=!!R.gradientMap,ot=!!R.alphaMap,wt=R.alphaTest>0,Et=!!R.alphaHash,ft=!!R.extensions,Ot=wn;R.toneMapped&&(_t===null||_t.isXRRenderTarget===!0)&&(Ot=i.toneMapping);let se={shaderID:xt,shaderType:R.type,shaderName:R.name,vertexShader:Kt,fragmentShader:rt,defines:R.defines,customVertexShaderID:ht,customFragmentShaderID:Tt,isRawShaderMaterial:R.isRawShaderMaterial===!0,glslVersion:R.glslVersion,precision:f,batching:Ft,batchingColor:Ft&&Z._colorsTexture!==null,instancing:Wt,instancingColor:Wt&&Z.instanceColor!==null,instancingMorph:Wt&&Z.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:_t===null?i.outputColorSpace:_t.isXRRenderTarget===!0?_t.texture.colorSpace:ni,alphaToCoverage:!!R.alphaToCoverage,map:$t,matcap:ct,envMap:mt,envMapMode:mt&&dt.mapping,envMapCubeUVHeight:et,aoMap:B,lightMap:It,bumpMap:pt,normalMap:N,displacementMap:u&&L,emissiveMap:D,normalMapObjectSpace:N&&R.normalMapType===Jh,normalMapTangentSpace:N&&R.normalMapType===$h,metalnessMap:F,roughnessMap:y,anisotropy:p,anisotropyMap:H,clearcoat:w,clearcoatMap:z,clearcoatNormalMap:st,clearcoatRoughnessMap:X,dispersion:T,iridescence:A,iridescenceMap:at,iridescenceThicknessMap:lt,sheen:I,sheenColorMap:gt,sheenRoughnessMap:ut,specularMap:Nt,specularColorMap:Lt,specularIntensityMap:Xt,transmission:k,transmissionMap:W,thicknessMap:yt,gradientMap:nt,opaque:R.transparent===!1&&R.blending===ki&&R.alphaToCoverage===!1,alphaMap:ot,alphaTest:wt,alphaHash:Et,combine:R.combine,mapUv:$t&&_(R.map.channel),aoMapUv:B&&_(R.aoMap.channel),lightMapUv:It&&_(R.lightMap.channel),bumpMapUv:pt&&_(R.bumpMap.channel),normalMapUv:N&&_(R.normalMap.channel),displacementMapUv:L&&_(R.displacementMap.channel),emissiveMapUv:D&&_(R.emissiveMap.channel),metalnessMapUv:F&&_(R.metalnessMap.channel),roughnessMapUv:y&&_(R.roughnessMap.channel),anisotropyMapUv:H&&_(R.anisotropyMap.channel),clearcoatMapUv:z&&_(R.clearcoatMap.channel),clearcoatNormalMapUv:st&&_(R.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&_(R.clearcoatRoughnessMap.channel),iridescenceMapUv:at&&_(R.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&_(R.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&_(R.sheenColorMap.channel),sheenRoughnessMapUv:ut&&_(R.sheenRoughnessMap.channel),specularMapUv:Nt&&_(R.specularMap.channel),specularColorMapUv:Lt&&_(R.specularColorMap.channel),specularIntensityMapUv:Xt&&_(R.specularIntensityMap.channel),transmissionMapUv:W&&_(R.transmissionMap.channel),thicknessMapUv:yt&&_(R.thicknessMap.channel),alphaMapUv:ot&&_(R.alphaMap.channel),vertexTangents:!!j.attributes.tangent&&(N||p),vertexColors:R.vertexColors,vertexAlphas:R.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,pointsUvs:Z.isPoints===!0&&!!j.attributes.uv&&($t||ot),fog:!!J,useFog:R.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:R.flatShading===!0,sizeAttenuation:R.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Vt,skinning:Z.isSkinnedMesh===!0,morphTargets:j.morphAttributes.position!==void 0,morphNormals:j.morphAttributes.normal!==void 0,morphColors:j.morphAttributes.color!==void 0,morphTargetsCount:Rt,morphTextureStride:Gt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:R.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ot,decodeVideoTexture:$t&&R.map.isVideoTexture===!0&&re.getTransfer(R.map.colorSpace)===ue,decodeVideoTextureEmissive:D&&R.emissiveMap.isVideoTexture===!0&&re.getTransfer(R.emissiveMap.colorSpace)===ue,premultipliedAlpha:R.premultipliedAlpha,doubleSided:R.side===on,flipSided:R.side===Ye,useDepthPacking:R.depthPacking>=0,depthPacking:R.depthPacking||0,index0AttributeName:R.index0AttributeName,extensionClipCullDistance:ft&&R.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ft&&R.extensions.multiDraw===!0||Ft)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:R.customProgramCacheKey()};return se.vertexUv1s=l.has(1),se.vertexUv2s=l.has(2),se.vertexUv3s=l.has(3),l.clear(),se}function m(R){let S=[];if(R.shaderID?S.push(R.shaderID):(S.push(R.customVertexShaderID),S.push(R.customFragmentShaderID)),R.defines!==void 0)for(let U in R.defines)S.push(U),S.push(R.defines[U]);return R.isRawShaderMaterial===!1&&(b(S,R),v(S,R),S.push(i.outputColorSpace)),S.push(R.customProgramCacheKey),S.join()}function b(R,S){R.push(S.precision),R.push(S.outputColorSpace),R.push(S.envMapMode),R.push(S.envMapCubeUVHeight),R.push(S.mapUv),R.push(S.alphaMapUv),R.push(S.lightMapUv),R.push(S.aoMapUv),R.push(S.bumpMapUv),R.push(S.normalMapUv),R.push(S.displacementMapUv),R.push(S.emissiveMapUv),R.push(S.metalnessMapUv),R.push(S.roughnessMapUv),R.push(S.anisotropyMapUv),R.push(S.clearcoatMapUv),R.push(S.clearcoatNormalMapUv),R.push(S.clearcoatRoughnessMapUv),R.push(S.iridescenceMapUv),R.push(S.iridescenceThicknessMapUv),R.push(S.sheenColorMapUv),R.push(S.sheenRoughnessMapUv),R.push(S.specularMapUv),R.push(S.specularColorMapUv),R.push(S.specularIntensityMapUv),R.push(S.transmissionMapUv),R.push(S.thicknessMapUv),R.push(S.combine),R.push(S.fogExp2),R.push(S.sizeAttenuation),R.push(S.morphTargetsCount),R.push(S.morphAttributeCount),R.push(S.numDirLights),R.push(S.numPointLights),R.push(S.numSpotLights),R.push(S.numSpotLightMaps),R.push(S.numHemiLights),R.push(S.numRectAreaLights),R.push(S.numDirLightShadows),R.push(S.numPointLightShadows),R.push(S.numSpotLightShadows),R.push(S.numSpotLightShadowsWithMaps),R.push(S.numLightProbes),R.push(S.shadowMapType),R.push(S.toneMapping),R.push(S.numClippingPlanes),R.push(S.numClipIntersection),R.push(S.depthPacking)}function v(R,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),R.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),R.push(a.mask)}function M(R){let S=x[R.type],U;if(S){let $=Sn[S];U=bu.clone($.uniforms)}else U=R.uniforms;return U}function E(R,S){let U;for(let $=0,Z=h.length;$<Z;$++){let J=h[$];if(J.cacheKey===S){U=J,++U.usedTimes;break}}return U===void 0&&(U=new Im(i,S,R,r),h.push(U)),U}function C(R){if(--R.usedTimes===0){let S=h.indexOf(R);h[S]=h[h.length-1],h.pop(),R.destroy()}}function O(R){c.remove(R)}function V(){c.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:M,acquireProgram:E,releaseProgram:C,releaseShaderCache:O,programs:h,dispose:V}}function Um(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Nm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function vl(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ml(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d,u,f,x,_,g){let m=i[t];return m===void 0?(m={id:d.id,object:d,geometry:u,material:f,groupOrder:x,renderOrder:d.renderOrder,z:_,group:g},i[t]=m):(m.id=d.id,m.object=d,m.geometry=u,m.material=f,m.groupOrder=x,m.renderOrder=d.renderOrder,m.z=_,m.group=g),t++,m}function a(d,u,f,x,_,g){let m=o(d,u,f,x,_,g);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):e.push(m)}function c(d,u,f,x,_,g){let m=o(d,u,f,x,_,g);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):e.unshift(m)}function l(d,u){e.length>1&&e.sort(d||Nm),n.length>1&&n.sort(u||vl),s.length>1&&s.sort(u||vl)}function h(){for(let d=t,u=i.length;d<u;d++){let f=i[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Fm(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Ml,i.set(n,[o])):s>=r.length?(o=new Ml,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Om(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new G,color:new ne};break;case"SpotLight":e={position:new G,direction:new G,color:new ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new G,color:new ne,distance:0,decay:0};break;case"HemisphereLight":e={direction:new G,skyColor:new ne,groundColor:new ne};break;case"RectAreaLight":e={color:new ne,position:new G,halfWidth:new G,halfHeight:new G};break}return i[t.id]=e,e}}}function Bm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var zm=0;function km(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Vm(i){let t=new Om,e=Bm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new G);let s=new G,r=new ye,o=new ye;function a(l){let h=0,d=0,u=0;for(let R=0;R<9;R++)n.probe[R].set(0,0,0);let f=0,x=0,_=0,g=0,m=0,b=0,v=0,M=0,E=0,C=0,O=0;l.sort(km);for(let R=0,S=l.length;R<S;R++){let U=l[R],$=U.color,Z=U.intensity,J=U.distance,j=U.shadow&&U.shadow.map?U.shadow.map.texture:null;if(U.isAmbientLight)h+=$.r*Z,d+=$.g*Z,u+=$.b*Z;else if(U.isLightProbe){for(let tt=0;tt<9;tt++)n.probe[tt].addScaledVector(U.sh.coefficients[tt],Z);O++}else if(U.isDirectionalLight){let tt=t.get(U);if(tt.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let dt=U.shadow,et=e.get(U);et.shadowIntensity=dt.intensity,et.shadowBias=dt.bias,et.shadowNormalBias=dt.normalBias,et.shadowRadius=dt.radius,et.shadowMapSize=dt.mapSize,n.directionalShadow[f]=et,n.directionalShadowMap[f]=j,n.directionalShadowMatrix[f]=U.shadow.matrix,b++}n.directional[f]=tt,f++}else if(U.isSpotLight){let tt=t.get(U);tt.position.setFromMatrixPosition(U.matrixWorld),tt.color.copy($).multiplyScalar(Z),tt.distance=J,tt.coneCos=Math.cos(U.angle),tt.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),tt.decay=U.decay,n.spot[_]=tt;let dt=U.shadow;if(U.map&&(n.spotLightMap[E]=U.map,E++,dt.updateMatrices(U),U.castShadow&&C++),n.spotLightMatrix[_]=dt.matrix,U.castShadow){let et=e.get(U);et.shadowIntensity=dt.intensity,et.shadowBias=dt.bias,et.shadowNormalBias=dt.normalBias,et.shadowRadius=dt.radius,et.shadowMapSize=dt.mapSize,n.spotShadow[_]=et,n.spotShadowMap[_]=j,M++}_++}else if(U.isRectAreaLight){let tt=t.get(U);tt.color.copy($).multiplyScalar(Z),tt.halfWidth.set(U.width*.5,0,0),tt.halfHeight.set(0,U.height*.5,0),n.rectArea[g]=tt,g++}else if(U.isPointLight){let tt=t.get(U);if(tt.color.copy(U.color).multiplyScalar(U.intensity),tt.distance=U.distance,tt.decay=U.decay,U.castShadow){let dt=U.shadow,et=e.get(U);et.shadowIntensity=dt.intensity,et.shadowBias=dt.bias,et.shadowNormalBias=dt.normalBias,et.shadowRadius=dt.radius,et.shadowMapSize=dt.mapSize,et.shadowCameraNear=dt.camera.near,et.shadowCameraFar=dt.camera.far,n.pointShadow[x]=et,n.pointShadowMap[x]=j,n.pointShadowMatrix[x]=U.shadow.matrix,v++}n.point[x]=tt,x++}else if(U.isHemisphereLight){let tt=t.get(U);tt.skyColor.copy(U.color).multiplyScalar(Z),tt.groundColor.copy(U.groundColor).multiplyScalar(Z),n.hemi[m]=tt,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let V=n.hash;(V.directionalLength!==f||V.pointLength!==x||V.spotLength!==_||V.rectAreaLength!==g||V.hemiLength!==m||V.numDirectionalShadows!==b||V.numPointShadows!==v||V.numSpotShadows!==M||V.numSpotMaps!==E||V.numLightProbes!==O)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=x,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=M+E-C,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=O,V.directionalLength=f,V.pointLength=x,V.spotLength=_,V.rectAreaLength=g,V.hemiLength=m,V.numDirectionalShadows=b,V.numPointShadows=v,V.numSpotShadows=M,V.numSpotMaps=E,V.numLightProbes=O,n.version=zm++)}function c(l,h){let d=0,u=0,f=0,x=0,_=0,g=h.matrixWorldInverse;for(let m=0,b=l.length;m<b;m++){let v=l[m];if(v.isDirectionalLight){let M=n.directional[d];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),d++}else if(v.isSpotLight){let M=n.spot[f];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),f++}else if(v.isRectAreaLight){let M=n.rectArea[x];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let M=n.point[u];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),u++}else if(v.isHemisphereLight){let M=n.hemi[_];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:n}}function bl(i){let t=new Vm(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Hm(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new bl(i),t.set(s,[a])):r>=o.length?(a=new bl(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Fa=class extends $i{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Yh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Oa=class extends $i{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Gm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Xm(i,t,e){let n=new Tr,s=new bt,r=new bt,o=new xe,a=new Fa({depthPacking:Zh}),c=new Oa,l={},h=e.maxTextureSize,d={[ti]:Ye,[Ye]:ti,[on]:on},u=new cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new bt},radius:{value:4}},vertexShader:Gm,fragmentShader:Wm}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let x=new He;x.setAttribute("position",new De(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Pe(x,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rl;let m=this.type;this.render=function(C,O,V){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;let R=i.getRenderTarget(),S=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),$=i.state;$.setBlending(jn),$.buffers.color.setClear(1,1,1,1),$.buffers.depth.setTest(!0),$.setScissorTest(!1);let Z=m!==Dn&&this.type===Dn,J=m===Dn&&this.type!==Dn;for(let j=0,tt=C.length;j<tt;j++){let dt=C[j],et=dt.shadow;if(et===void 0){console.warn("THREE.WebGLShadowMap:",dt,"has no shadow.");continue}if(et.autoUpdate===!1&&et.needsUpdate===!1)continue;s.copy(et.mapSize);let xt=et.getFrameExtents();if(s.multiply(xt),r.copy(et.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/xt.x),s.x=r.x*xt.x,et.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/xt.y),s.y=r.y*xt.y,et.mapSize.y=r.y)),et.map===null||Z===!0||J===!0){let Rt=this.type!==Dn?{minFilter:je,magFilter:je}:{};et.map!==null&&et.map.dispose(),et.map=new xn(s.x,s.y,Rt),et.map.texture.name=dt.name+".shadowMap",et.camera.updateProjectionMatrix()}i.setRenderTarget(et.map),i.clear();let St=et.getViewportCount();for(let Rt=0;Rt<St;Rt++){let Gt=et.getViewport(Rt);o.set(r.x*Gt.x,r.y*Gt.y,r.x*Gt.z,r.y*Gt.w),$.viewport(o),et.updateMatrices(dt,Rt),n=et.getFrustum(),M(O,V,et.camera,dt,this.type)}et.isPointLightShadow!==!0&&this.type===Dn&&b(et,V),et.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(R,S,U)};function b(C,O){let V=t.update(_);u.defines.VSM_SAMPLES!==C.blurSamples&&(u.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new xn(s.x,s.y)),u.uniforms.shadow_pass.value=C.map.texture,u.uniforms.resolution.value=C.mapSize,u.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(O,null,V,u,_,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(O,null,V,f,_,null)}function v(C,O,V,R){let S=null,U=V.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(U!==void 0)S=U;else if(S=V.isPointLight===!0?c:a,i.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0){let $=S.uuid,Z=O.uuid,J=l[$];J===void 0&&(J={},l[$]=J);let j=J[Z];j===void 0&&(j=S.clone(),J[Z]=j,O.addEventListener("dispose",E)),S=j}if(S.visible=O.visible,S.wireframe=O.wireframe,R===Dn?S.side=O.shadowSide!==null?O.shadowSide:O.side:S.side=O.shadowSide!==null?O.shadowSide:d[O.side],S.alphaMap=O.alphaMap,S.alphaTest=O.alphaTest,S.map=O.map,S.clipShadows=O.clipShadows,S.clippingPlanes=O.clippingPlanes,S.clipIntersection=O.clipIntersection,S.displacementMap=O.displacementMap,S.displacementScale=O.displacementScale,S.displacementBias=O.displacementBias,S.wireframeLinewidth=O.wireframeLinewidth,S.linewidth=O.linewidth,V.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let $=i.properties.get(S);$.light=V}return S}function M(C,O,V,R,S){if(C.visible===!1)return;if(C.layers.test(O.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&S===Dn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,C.matrixWorld);let Z=t.update(C),J=C.material;if(Array.isArray(J)){let j=Z.groups;for(let tt=0,dt=j.length;tt<dt;tt++){let et=j[tt],xt=J[et.materialIndex];if(xt&&xt.visible){let St=v(C,xt,R,S);C.onBeforeShadow(i,C,O,V,Z,St,et),i.renderBufferDirect(V,null,Z,St,C,et),C.onAfterShadow(i,C,O,V,Z,St,et)}}}else if(J.visible){let j=v(C,J,R,S);C.onBeforeShadow(i,C,O,V,Z,j,null),i.renderBufferDirect(V,null,Z,j,C,null),C.onAfterShadow(i,C,O,V,Z,j,null)}}let $=C.children;for(let Z=0,J=$.length;Z<J;Z++)M($[Z],O,V,R,S)}function E(C){C.target.removeEventListener("dispose",E);for(let V in l){let R=l[V],S=C.target.uuid;S in R&&(R[S].dispose(),delete R[S])}}}var qm={[zo]:ko,[Vo]:Wo,[Ho]:Xo,[Wi]:Go,[ko]:zo,[Wo]:Vo,[Xo]:Ho,[Go]:Wi};function Ym(i,t){function e(){let W=!1,yt=new xe,nt=null,ot=new xe(0,0,0,0);return{setMask:function(wt){nt!==wt&&!W&&(i.colorMask(wt,wt,wt,wt),nt=wt)},setLocked:function(wt){W=wt},setClear:function(wt,Et,ft,Ot,se){se===!0&&(wt*=Ot,Et*=Ot,ft*=Ot),yt.set(wt,Et,ft,Ot),ot.equals(yt)===!1&&(i.clearColor(wt,Et,ft,Ot),ot.copy(yt))},reset:function(){W=!1,nt=null,ot.set(-1,0,0,0)}}}function n(){let W=!1,yt=!1,nt=null,ot=null,wt=null;return{setReversed:function(Et){if(yt!==Et){let ft=t.get("EXT_clip_control");yt?ft.clipControlEXT(ft.LOWER_LEFT_EXT,ft.ZERO_TO_ONE_EXT):ft.clipControlEXT(ft.LOWER_LEFT_EXT,ft.NEGATIVE_ONE_TO_ONE_EXT);let Ot=wt;wt=null,this.setClear(Ot)}yt=Et},getReversed:function(){return yt},setTest:function(Et){Et?_t(i.DEPTH_TEST):Vt(i.DEPTH_TEST)},setMask:function(Et){nt!==Et&&!W&&(i.depthMask(Et),nt=Et)},setFunc:function(Et){if(yt&&(Et=qm[Et]),ot!==Et){switch(Et){case zo:i.depthFunc(i.NEVER);break;case ko:i.depthFunc(i.ALWAYS);break;case Vo:i.depthFunc(i.LESS);break;case Wi:i.depthFunc(i.LEQUAL);break;case Ho:i.depthFunc(i.EQUAL);break;case Go:i.depthFunc(i.GEQUAL);break;case Wo:i.depthFunc(i.GREATER);break;case Xo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ot=Et}},setLocked:function(Et){W=Et},setClear:function(Et){wt!==Et&&(yt&&(Et=1-Et),i.clearDepth(Et),wt=Et)},reset:function(){W=!1,nt=null,ot=null,wt=null,yt=!1}}}function s(){let W=!1,yt=null,nt=null,ot=null,wt=null,Et=null,ft=null,Ot=null,se=null;return{setTest:function(vt){W||(vt?_t(i.STENCIL_TEST):Vt(i.STENCIL_TEST))},setMask:function(vt){yt!==vt&&!W&&(i.stencilMask(vt),yt=vt)},setFunc:function(vt,pe,Ie){(nt!==vt||ot!==pe||wt!==Ie)&&(i.stencilFunc(vt,pe,Ie),nt=vt,ot=pe,wt=Ie)},setOp:function(vt,pe,Ie){(Et!==vt||ft!==pe||Ot!==Ie)&&(i.stencilOp(vt,pe,Ie),Et=vt,ft=pe,Ot=Ie)},setLocked:function(vt){W=vt},setClear:function(vt){se!==vt&&(i.clearStencil(vt),se=vt)},reset:function(){W=!1,yt=null,nt=null,ot=null,wt=null,Et=null,ft=null,Ot=null,se=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},d={},u=new WeakMap,f=[],x=null,_=!1,g=null,m=null,b=null,v=null,M=null,E=null,C=null,O=new ne(0,0,0),V=0,R=!1,S=null,U=null,$=null,Z=null,J=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),tt=!1,dt=0,et=i.getParameter(i.VERSION);et.indexOf("WebGL")!==-1?(dt=parseFloat(/^WebGL (\d)/.exec(et)[1]),tt=dt>=1):et.indexOf("OpenGL ES")!==-1&&(dt=parseFloat(/^OpenGL ES (\d)/.exec(et)[1]),tt=dt>=2);let xt=null,St={},Rt=i.getParameter(i.SCISSOR_BOX),Gt=i.getParameter(i.VIEWPORT),Kt=new xe().fromArray(Rt),rt=new xe().fromArray(Gt);function ht(W,yt,nt,ot){let wt=new Uint8Array(4),Et=i.createTexture();i.bindTexture(W,Et),i.texParameteri(W,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(W,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ft=0;ft<nt;ft++)W===i.TEXTURE_3D||W===i.TEXTURE_2D_ARRAY?i.texImage3D(yt,0,i.RGBA,1,1,ot,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(yt+ft,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return Et}let Tt={};Tt[i.TEXTURE_2D]=ht(i.TEXTURE_2D,i.TEXTURE_2D,1),Tt[i.TEXTURE_CUBE_MAP]=ht(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Tt[i.TEXTURE_2D_ARRAY]=ht(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Tt[i.TEXTURE_3D]=ht(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),_t(i.DEPTH_TEST),o.setFunc(Wi),pt(!1),N(Ac),_t(i.CULL_FACE),B(jn);function _t(W){h[W]!==!0&&(i.enable(W),h[W]=!0)}function Vt(W){h[W]!==!1&&(i.disable(W),h[W]=!1)}function Wt(W,yt){return d[W]!==yt?(i.bindFramebuffer(W,yt),d[W]=yt,W===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=yt),W===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=yt),!0):!1}function Ft(W,yt){let nt=f,ot=!1;if(W){nt=u.get(yt),nt===void 0&&(nt=[],u.set(yt,nt));let wt=W.textures;if(nt.length!==wt.length||nt[0]!==i.COLOR_ATTACHMENT0){for(let Et=0,ft=wt.length;Et<ft;Et++)nt[Et]=i.COLOR_ATTACHMENT0+Et;nt.length=wt.length,ot=!0}}else nt[0]!==i.BACK&&(nt[0]=i.BACK,ot=!0);ot&&i.drawBuffers(nt)}function $t(W){return x!==W?(i.useProgram(W),x=W,!0):!1}let ct={[fi]:i.FUNC_ADD,[vh]:i.FUNC_SUBTRACT,[Mh]:i.FUNC_REVERSE_SUBTRACT};ct[bh]=i.MIN,ct[Sh]=i.MAX;let mt={[wh]:i.ZERO,[Ah]:i.ONE,[Eh]:i.SRC_COLOR,[Oo]:i.SRC_ALPHA,[Lh]:i.SRC_ALPHA_SATURATE,[Ph]:i.DST_COLOR,[Rh]:i.DST_ALPHA,[Th]:i.ONE_MINUS_SRC_COLOR,[Bo]:i.ONE_MINUS_SRC_ALPHA,[Ih]:i.ONE_MINUS_DST_COLOR,[Ch]:i.ONE_MINUS_DST_ALPHA,[Dh]:i.CONSTANT_COLOR,[Uh]:i.ONE_MINUS_CONSTANT_COLOR,[Nh]:i.CONSTANT_ALPHA,[Fh]:i.ONE_MINUS_CONSTANT_ALPHA};function B(W,yt,nt,ot,wt,Et,ft,Ot,se,vt){if(W===jn){_===!0&&(Vt(i.BLEND),_=!1);return}if(_===!1&&(_t(i.BLEND),_=!0),W!==yh){if(W!==g||vt!==R){if((m!==fi||M!==fi)&&(i.blendEquation(i.FUNC_ADD),m=fi,M=fi),vt)switch(W){case ki:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ec:i.blendFunc(i.ONE,i.ONE);break;case Tc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Rc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}else switch(W){case ki:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ec:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Tc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Rc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}b=null,v=null,E=null,C=null,O.set(0,0,0),V=0,g=W,R=vt}return}wt=wt||yt,Et=Et||nt,ft=ft||ot,(yt!==m||wt!==M)&&(i.blendEquationSeparate(ct[yt],ct[wt]),m=yt,M=wt),(nt!==b||ot!==v||Et!==E||ft!==C)&&(i.blendFuncSeparate(mt[nt],mt[ot],mt[Et],mt[ft]),b=nt,v=ot,E=Et,C=ft),(Ot.equals(O)===!1||se!==V)&&(i.blendColor(Ot.r,Ot.g,Ot.b,se),O.copy(Ot),V=se),g=W,R=!1}function It(W,yt){W.side===on?Vt(i.CULL_FACE):_t(i.CULL_FACE);let nt=W.side===Ye;yt&&(nt=!nt),pt(nt),W.blending===ki&&W.transparent===!1?B(jn):B(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),o.setFunc(W.depthFunc),o.setTest(W.depthTest),o.setMask(W.depthWrite),r.setMask(W.colorWrite);let ot=W.stencilWrite;a.setTest(ot),ot&&(a.setMask(W.stencilWriteMask),a.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),a.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),D(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?_t(i.SAMPLE_ALPHA_TO_COVERAGE):Vt(i.SAMPLE_ALPHA_TO_COVERAGE)}function pt(W){S!==W&&(W?i.frontFace(i.CW):i.frontFace(i.CCW),S=W)}function N(W){W!==gh?(_t(i.CULL_FACE),W!==U&&(W===Ac?i.cullFace(i.BACK):W===xh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Vt(i.CULL_FACE),U=W}function L(W){W!==$&&(tt&&i.lineWidth(W),$=W)}function D(W,yt,nt){W?(_t(i.POLYGON_OFFSET_FILL),(Z!==yt||J!==nt)&&(i.polygonOffset(yt,nt),Z=yt,J=nt)):Vt(i.POLYGON_OFFSET_FILL)}function F(W){W?_t(i.SCISSOR_TEST):Vt(i.SCISSOR_TEST)}function y(W){W===void 0&&(W=i.TEXTURE0+j-1),xt!==W&&(i.activeTexture(W),xt=W)}function p(W,yt,nt){nt===void 0&&(xt===null?nt=i.TEXTURE0+j-1:nt=xt);let ot=St[nt];ot===void 0&&(ot={type:void 0,texture:void 0},St[nt]=ot),(ot.type!==W||ot.texture!==yt)&&(xt!==nt&&(i.activeTexture(nt),xt=nt),i.bindTexture(W,yt||Tt[W]),ot.type=W,ot.texture=yt)}function w(){let W=St[xt];W!==void 0&&W.type!==void 0&&(i.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function T(){try{i.compressedTexImage2D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function A(){try{i.compressedTexImage3D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function I(){try{i.texSubImage2D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function k(){try{i.texSubImage3D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function H(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function z(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function st(){try{i.texStorage2D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function X(){try{i.texStorage3D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function at(){try{i.texImage2D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function lt(){try{i.texImage3D.apply(i,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function gt(W){Kt.equals(W)===!1&&(i.scissor(W.x,W.y,W.z,W.w),Kt.copy(W))}function ut(W){rt.equals(W)===!1&&(i.viewport(W.x,W.y,W.z,W.w),rt.copy(W))}function Nt(W,yt){let nt=l.get(yt);nt===void 0&&(nt=new WeakMap,l.set(yt,nt));let ot=nt.get(W);ot===void 0&&(ot=i.getUniformBlockIndex(yt,W.name),nt.set(W,ot))}function Lt(W,yt){let ot=l.get(yt).get(W);c.get(yt)!==ot&&(i.uniformBlockBinding(yt,ot,W.__bindingPointIndex),c.set(yt,ot))}function Xt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},xt=null,St={},d={},u=new WeakMap,f=[],x=null,_=!1,g=null,m=null,b=null,v=null,M=null,E=null,C=null,O=new ne(0,0,0),V=0,R=!1,S=null,U=null,$=null,Z=null,J=null,Kt.set(0,0,i.canvas.width,i.canvas.height),rt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:_t,disable:Vt,bindFramebuffer:Wt,drawBuffers:Ft,useProgram:$t,setBlending:B,setMaterial:It,setFlipSided:pt,setCullFace:N,setLineWidth:L,setPolygonOffset:D,setScissorTest:F,activeTexture:y,bindTexture:p,unbindTexture:w,compressedTexImage2D:T,compressedTexImage3D:A,texImage2D:at,texImage3D:lt,updateUBOMapping:Nt,uniformBlockBinding:Lt,texStorage2D:st,texStorage3D:X,texSubImage2D:I,texSubImage3D:k,compressedTexSubImage2D:H,compressedTexSubImage3D:z,scissor:gt,viewport:ut,reset:Xt}}function Sl(i,t,e,n){let s=Zm(n);switch(e){case Ul:return i*t;case Fl:return i*t;case Ol:return i*t*2;case Bl:return i*t/s.components*s.byteLength;case oc:return i*t/s.components*s.byteLength;case zl:return i*t*2/s.components*s.byteLength;case ac:return i*t*2/s.components*s.byteLength;case Nl:return i*t*3/s.components*s.byteLength;case Qe:return i*t*4/s.components*s.byteLength;case cc:return i*t*4/s.components*s.byteLength;case ur:case dr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fr:case pr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ko:case jo:return Math.max(i,16)*Math.max(t,8)/4;case Jo:case Qo:return Math.max(i,8)*Math.max(t,8)/2;case ta:case ea:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case na:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ia:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case sa:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ra:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case oa:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case aa:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ca:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case la:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ha:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ua:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case da:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case fa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case pa:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case ma:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ga:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case mr:case xa:case _a:return Math.ceil(i/4)*Math.ceil(t/4)*16;case kl:case ya:return Math.ceil(i/4)*Math.ceil(t/4)*8;case va:case Ma:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Zm(i){switch(i){case Bn:case Il:return{byteLength:1,components:1};case xs:case Ll:case Ts:return{byteLength:2,components:1};case sc:case rc:return{byteLength:2,components:4};case zn:case ic:case gn:return{byteLength:4,components:1};case Dl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function $m(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new bt,h=new WeakMap,d,u=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(y,p){return f?new OffscreenCanvas(y,p):yr("canvas")}function _(y,p,w){let T=1,A=F(y);if((A.width>w||A.height>w)&&(T=w/Math.max(A.width,A.height)),T<1)if(typeof HTMLImageElement<"u"&&y instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&y instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&y instanceof ImageBitmap||typeof VideoFrame<"u"&&y instanceof VideoFrame){let I=Math.floor(T*A.width),k=Math.floor(T*A.height);d===void 0&&(d=x(I,k));let H=p?x(I,k):d;return H.width=I,H.height=k,H.getContext("2d").drawImage(y,0,0,I,k),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+A.width+"x"+A.height+") to ("+I+"x"+k+")."),H}else return"data"in y&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+A.width+"x"+A.height+")."),y;return y}function g(y){return y.generateMipmaps}function m(y){i.generateMipmap(y)}function b(y){return y.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:y.isWebGL3DRenderTarget?i.TEXTURE_3D:y.isWebGLArrayRenderTarget||y.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(y,p,w,T,A=!1){if(y!==null){if(i[y]!==void 0)return i[y];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+y+"'")}let I=p;if(p===i.RED&&(w===i.FLOAT&&(I=i.R32F),w===i.HALF_FLOAT&&(I=i.R16F),w===i.UNSIGNED_BYTE&&(I=i.R8)),p===i.RED_INTEGER&&(w===i.UNSIGNED_BYTE&&(I=i.R8UI),w===i.UNSIGNED_SHORT&&(I=i.R16UI),w===i.UNSIGNED_INT&&(I=i.R32UI),w===i.BYTE&&(I=i.R8I),w===i.SHORT&&(I=i.R16I),w===i.INT&&(I=i.R32I)),p===i.RG&&(w===i.FLOAT&&(I=i.RG32F),w===i.HALF_FLOAT&&(I=i.RG16F),w===i.UNSIGNED_BYTE&&(I=i.RG8)),p===i.RG_INTEGER&&(w===i.UNSIGNED_BYTE&&(I=i.RG8UI),w===i.UNSIGNED_SHORT&&(I=i.RG16UI),w===i.UNSIGNED_INT&&(I=i.RG32UI),w===i.BYTE&&(I=i.RG8I),w===i.SHORT&&(I=i.RG16I),w===i.INT&&(I=i.RG32I)),p===i.RGB_INTEGER&&(w===i.UNSIGNED_BYTE&&(I=i.RGB8UI),w===i.UNSIGNED_SHORT&&(I=i.RGB16UI),w===i.UNSIGNED_INT&&(I=i.RGB32UI),w===i.BYTE&&(I=i.RGB8I),w===i.SHORT&&(I=i.RGB16I),w===i.INT&&(I=i.RGB32I)),p===i.RGBA_INTEGER&&(w===i.UNSIGNED_BYTE&&(I=i.RGBA8UI),w===i.UNSIGNED_SHORT&&(I=i.RGBA16UI),w===i.UNSIGNED_INT&&(I=i.RGBA32UI),w===i.BYTE&&(I=i.RGBA8I),w===i.SHORT&&(I=i.RGBA16I),w===i.INT&&(I=i.RGBA32I)),p===i.RGB&&w===i.UNSIGNED_INT_5_9_9_9_REV&&(I=i.RGB9_E5),p===i.RGBA){let k=A?Gr:re.getTransfer(T);w===i.FLOAT&&(I=i.RGBA32F),w===i.HALF_FLOAT&&(I=i.RGBA16F),w===i.UNSIGNED_BYTE&&(I=k===ue?i.SRGB8_ALPHA8:i.RGBA8),w===i.UNSIGNED_SHORT_4_4_4_4&&(I=i.RGBA4),w===i.UNSIGNED_SHORT_5_5_5_1&&(I=i.RGB5_A1)}return(I===i.R16F||I===i.R32F||I===i.RG16F||I===i.RG32F||I===i.RGBA16F||I===i.RGBA32F)&&t.get("EXT_color_buffer_float"),I}function M(y,p){let w;return y?p===null||p===zn||p===Yi?w=i.DEPTH24_STENCIL8:p===gn?w=i.DEPTH32F_STENCIL8:p===xs&&(w=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):p===null||p===zn||p===Yi?w=i.DEPTH_COMPONENT24:p===gn?w=i.DEPTH_COMPONENT32F:p===xs&&(w=i.DEPTH_COMPONENT16),w}function E(y,p){return g(y)===!0||y.isFramebufferTexture&&y.minFilter!==je&&y.minFilter!==an?Math.log2(Math.max(p.width,p.height))+1:y.mipmaps!==void 0&&y.mipmaps.length>0?y.mipmaps.length:y.isCompressedTexture&&Array.isArray(y.image)?p.mipmaps.length:1}function C(y){let p=y.target;p.removeEventListener("dispose",C),V(p),p.isVideoTexture&&h.delete(p)}function O(y){let p=y.target;p.removeEventListener("dispose",O),S(p)}function V(y){let p=n.get(y);if(p.__webglInit===void 0)return;let w=y.source,T=u.get(w);if(T){let A=T[p.__cacheKey];A.usedTimes--,A.usedTimes===0&&R(y),Object.keys(T).length===0&&u.delete(w)}n.remove(y)}function R(y){let p=n.get(y);i.deleteTexture(p.__webglTexture);let w=y.source,T=u.get(w);delete T[p.__cacheKey],o.memory.textures--}function S(y){let p=n.get(y);if(y.depthTexture&&(y.depthTexture.dispose(),n.remove(y.depthTexture)),y.isWebGLCubeRenderTarget)for(let T=0;T<6;T++){if(Array.isArray(p.__webglFramebuffer[T]))for(let A=0;A<p.__webglFramebuffer[T].length;A++)i.deleteFramebuffer(p.__webglFramebuffer[T][A]);else i.deleteFramebuffer(p.__webglFramebuffer[T]);p.__webglDepthbuffer&&i.deleteRenderbuffer(p.__webglDepthbuffer[T])}else{if(Array.isArray(p.__webglFramebuffer))for(let T=0;T<p.__webglFramebuffer.length;T++)i.deleteFramebuffer(p.__webglFramebuffer[T]);else i.deleteFramebuffer(p.__webglFramebuffer);if(p.__webglDepthbuffer&&i.deleteRenderbuffer(p.__webglDepthbuffer),p.__webglMultisampledFramebuffer&&i.deleteFramebuffer(p.__webglMultisampledFramebuffer),p.__webglColorRenderbuffer)for(let T=0;T<p.__webglColorRenderbuffer.length;T++)p.__webglColorRenderbuffer[T]&&i.deleteRenderbuffer(p.__webglColorRenderbuffer[T]);p.__webglDepthRenderbuffer&&i.deleteRenderbuffer(p.__webglDepthRenderbuffer)}let w=y.textures;for(let T=0,A=w.length;T<A;T++){let I=n.get(w[T]);I.__webglTexture&&(i.deleteTexture(I.__webglTexture),o.memory.textures--),n.remove(w[T])}n.remove(y)}let U=0;function $(){U=0}function Z(){let y=U;return y>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+y+" texture units while this GPU supports only "+s.maxTextures),U+=1,y}function J(y){let p=[];return p.push(y.wrapS),p.push(y.wrapT),p.push(y.wrapR||0),p.push(y.magFilter),p.push(y.minFilter),p.push(y.anisotropy),p.push(y.internalFormat),p.push(y.format),p.push(y.type),p.push(y.generateMipmaps),p.push(y.premultiplyAlpha),p.push(y.flipY),p.push(y.unpackAlignment),p.push(y.colorSpace),p.join()}function j(y,p){let w=n.get(y);if(y.isVideoTexture&&L(y),y.isRenderTargetTexture===!1&&y.version>0&&w.__version!==y.version){let T=y.image;if(T===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(T.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{rt(w,y,p);return}}e.bindTexture(i.TEXTURE_2D,w.__webglTexture,i.TEXTURE0+p)}function tt(y,p){let w=n.get(y);if(y.version>0&&w.__version!==y.version){rt(w,y,p);return}e.bindTexture(i.TEXTURE_2D_ARRAY,w.__webglTexture,i.TEXTURE0+p)}function dt(y,p){let w=n.get(y);if(y.version>0&&w.__version!==y.version){rt(w,y,p);return}e.bindTexture(i.TEXTURE_3D,w.__webglTexture,i.TEXTURE0+p)}function et(y,p){let w=n.get(y);if(y.version>0&&w.__version!==y.version){ht(w,y,p);return}e.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+p)}let xt={[Zo]:i.REPEAT,[gi]:i.CLAMP_TO_EDGE,[$o]:i.MIRRORED_REPEAT},St={[je]:i.NEAREST,[qh]:i.NEAREST_MIPMAP_NEAREST,[ks]:i.NEAREST_MIPMAP_LINEAR,[an]:i.LINEAR,[io]:i.LINEAR_MIPMAP_NEAREST,[xi]:i.LINEAR_MIPMAP_LINEAR},Rt={[Kh]:i.NEVER,[iu]:i.ALWAYS,[Qh]:i.LESS,[Wr]:i.LEQUAL,[jh]:i.EQUAL,[nu]:i.GEQUAL,[tu]:i.GREATER,[eu]:i.NOTEQUAL};function Gt(y,p){if(p.type===gn&&t.has("OES_texture_float_linear")===!1&&(p.magFilter===an||p.magFilter===io||p.magFilter===ks||p.magFilter===xi||p.minFilter===an||p.minFilter===io||p.minFilter===ks||p.minFilter===xi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(y,i.TEXTURE_WRAP_S,xt[p.wrapS]),i.texParameteri(y,i.TEXTURE_WRAP_T,xt[p.wrapT]),(y===i.TEXTURE_3D||y===i.TEXTURE_2D_ARRAY)&&i.texParameteri(y,i.TEXTURE_WRAP_R,xt[p.wrapR]),i.texParameteri(y,i.TEXTURE_MAG_FILTER,St[p.magFilter]),i.texParameteri(y,i.TEXTURE_MIN_FILTER,St[p.minFilter]),p.compareFunction&&(i.texParameteri(y,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(y,i.TEXTURE_COMPARE_FUNC,Rt[p.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(p.magFilter===je||p.minFilter!==ks&&p.minFilter!==xi||p.type===gn&&t.has("OES_texture_float_linear")===!1)return;if(p.anisotropy>1||n.get(p).__currentAnisotropy){let w=t.get("EXT_texture_filter_anisotropic");i.texParameterf(y,w.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(p.anisotropy,s.getMaxAnisotropy())),n.get(p).__currentAnisotropy=p.anisotropy}}}function Kt(y,p){let w=!1;y.__webglInit===void 0&&(y.__webglInit=!0,p.addEventListener("dispose",C));let T=p.source,A=u.get(T);A===void 0&&(A={},u.set(T,A));let I=J(p);if(I!==y.__cacheKey){A[I]===void 0&&(A[I]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,w=!0),A[I].usedTimes++;let k=A[y.__cacheKey];k!==void 0&&(A[y.__cacheKey].usedTimes--,k.usedTimes===0&&R(p)),y.__cacheKey=I,y.__webglTexture=A[I].texture}return w}function rt(y,p,w){let T=i.TEXTURE_2D;(p.isDataArrayTexture||p.isCompressedArrayTexture)&&(T=i.TEXTURE_2D_ARRAY),p.isData3DTexture&&(T=i.TEXTURE_3D);let A=Kt(y,p),I=p.source;e.bindTexture(T,y.__webglTexture,i.TEXTURE0+w);let k=n.get(I);if(I.version!==k.__version||A===!0){e.activeTexture(i.TEXTURE0+w);let H=re.getPrimaries(re.workingColorSpace),z=p.colorSpace===Qn?null:re.getPrimaries(p.colorSpace),st=p.colorSpace===Qn||H===z?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,p.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,p.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,p.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let X=_(p.image,!1,s.maxTextureSize);X=D(p,X);let at=r.convert(p.format,p.colorSpace),lt=r.convert(p.type),gt=v(p.internalFormat,at,lt,p.colorSpace,p.isVideoTexture);Gt(T,p);let ut,Nt=p.mipmaps,Lt=p.isVideoTexture!==!0,Xt=k.__version===void 0||A===!0,W=I.dataReady,yt=E(p,X);if(p.isDepthTexture)gt=M(p.format===Zi,p.type),Xt&&(Lt?e.texStorage2D(i.TEXTURE_2D,1,gt,X.width,X.height):e.texImage2D(i.TEXTURE_2D,0,gt,X.width,X.height,0,at,lt,null));else if(p.isDataTexture)if(Nt.length>0){Lt&&Xt&&e.texStorage2D(i.TEXTURE_2D,yt,gt,Nt[0].width,Nt[0].height);for(let nt=0,ot=Nt.length;nt<ot;nt++)ut=Nt[nt],Lt?W&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,ut.width,ut.height,at,lt,ut.data):e.texImage2D(i.TEXTURE_2D,nt,gt,ut.width,ut.height,0,at,lt,ut.data);p.generateMipmaps=!1}else Lt?(Xt&&e.texStorage2D(i.TEXTURE_2D,yt,gt,X.width,X.height),W&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,X.width,X.height,at,lt,X.data)):e.texImage2D(i.TEXTURE_2D,0,gt,X.width,X.height,0,at,lt,X.data);else if(p.isCompressedTexture)if(p.isCompressedArrayTexture){Lt&&Xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,yt,gt,Nt[0].width,Nt[0].height,X.depth);for(let nt=0,ot=Nt.length;nt<ot;nt++)if(ut=Nt[nt],p.format!==Qe)if(at!==null)if(Lt){if(W)if(p.layerUpdates.size>0){let wt=Sl(ut.width,ut.height,p.format,p.type);for(let Et of p.layerUpdates){let ft=ut.data.subarray(Et*wt/ut.data.BYTES_PER_ELEMENT,(Et+1)*wt/ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,Et,ut.width,ut.height,1,at,ft)}p.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,X.depth,at,ut.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,gt,ut.width,ut.height,X.depth,0,ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Lt?W&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,X.depth,at,lt,ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,gt,ut.width,ut.height,X.depth,0,at,lt,ut.data)}else{Lt&&Xt&&e.texStorage2D(i.TEXTURE_2D,yt,gt,Nt[0].width,Nt[0].height);for(let nt=0,ot=Nt.length;nt<ot;nt++)ut=Nt[nt],p.format!==Qe?at!==null?Lt?W&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,ut.width,ut.height,at,ut.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,gt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Lt?W&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,ut.width,ut.height,at,lt,ut.data):e.texImage2D(i.TEXTURE_2D,nt,gt,ut.width,ut.height,0,at,lt,ut.data)}else if(p.isDataArrayTexture)if(Lt){if(Xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,yt,gt,X.width,X.height,X.depth),W)if(p.layerUpdates.size>0){let nt=Sl(X.width,X.height,p.format,p.type);for(let ot of p.layerUpdates){let wt=X.data.subarray(ot*nt/X.data.BYTES_PER_ELEMENT,(ot+1)*nt/X.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ot,X.width,X.height,1,at,lt,wt)}p.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,at,lt,X.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,gt,X.width,X.height,X.depth,0,at,lt,X.data);else if(p.isData3DTexture)Lt?(Xt&&e.texStorage3D(i.TEXTURE_3D,yt,gt,X.width,X.height,X.depth),W&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,at,lt,X.data)):e.texImage3D(i.TEXTURE_3D,0,gt,X.width,X.height,X.depth,0,at,lt,X.data);else if(p.isFramebufferTexture){if(Xt)if(Lt)e.texStorage2D(i.TEXTURE_2D,yt,gt,X.width,X.height);else{let nt=X.width,ot=X.height;for(let wt=0;wt<yt;wt++)e.texImage2D(i.TEXTURE_2D,wt,gt,nt,ot,0,at,lt,null),nt>>=1,ot>>=1}}else if(Nt.length>0){if(Lt&&Xt){let nt=F(Nt[0]);e.texStorage2D(i.TEXTURE_2D,yt,gt,nt.width,nt.height)}for(let nt=0,ot=Nt.length;nt<ot;nt++)ut=Nt[nt],Lt?W&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,at,lt,ut):e.texImage2D(i.TEXTURE_2D,nt,gt,at,lt,ut);p.generateMipmaps=!1}else if(Lt){if(Xt){let nt=F(X);e.texStorage2D(i.TEXTURE_2D,yt,gt,nt.width,nt.height)}W&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,at,lt,X)}else e.texImage2D(i.TEXTURE_2D,0,gt,at,lt,X);g(p)&&m(T),k.__version=I.version,p.onUpdate&&p.onUpdate(p)}y.__version=p.version}function ht(y,p,w){if(p.image.length!==6)return;let T=Kt(y,p),A=p.source;e.bindTexture(i.TEXTURE_CUBE_MAP,y.__webglTexture,i.TEXTURE0+w);let I=n.get(A);if(A.version!==I.__version||T===!0){e.activeTexture(i.TEXTURE0+w);let k=re.getPrimaries(re.workingColorSpace),H=p.colorSpace===Qn?null:re.getPrimaries(p.colorSpace),z=p.colorSpace===Qn||k===H?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,p.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,p.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,p.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,z);let st=p.isCompressedTexture||p.image[0].isCompressedTexture,X=p.image[0]&&p.image[0].isDataTexture,at=[];for(let ot=0;ot<6;ot++)!st&&!X?at[ot]=_(p.image[ot],!0,s.maxCubemapSize):at[ot]=X?p.image[ot].image:p.image[ot],at[ot]=D(p,at[ot]);let lt=at[0],gt=r.convert(p.format,p.colorSpace),ut=r.convert(p.type),Nt=v(p.internalFormat,gt,ut,p.colorSpace),Lt=p.isVideoTexture!==!0,Xt=I.__version===void 0||T===!0,W=A.dataReady,yt=E(p,lt);Gt(i.TEXTURE_CUBE_MAP,p);let nt;if(st){Lt&&Xt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,yt,Nt,lt.width,lt.height);for(let ot=0;ot<6;ot++){nt=at[ot].mipmaps;for(let wt=0;wt<nt.length;wt++){let Et=nt[wt];p.format!==Qe?gt!==null?Lt?W&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt,0,0,Et.width,Et.height,gt,Et.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt,Nt,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Lt?W&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt,0,0,Et.width,Et.height,gt,ut,Et.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt,Nt,Et.width,Et.height,0,gt,ut,Et.data)}}}else{if(nt=p.mipmaps,Lt&&Xt){nt.length>0&&yt++;let ot=F(at[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,yt,Nt,ot.width,ot.height)}for(let ot=0;ot<6;ot++)if(X){Lt?W&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,0,0,at[ot].width,at[ot].height,gt,ut,at[ot].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,Nt,at[ot].width,at[ot].height,0,gt,ut,at[ot].data);for(let wt=0;wt<nt.length;wt++){let ft=nt[wt].image[ot].image;Lt?W&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt+1,0,0,ft.width,ft.height,gt,ut,ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt+1,Nt,ft.width,ft.height,0,gt,ut,ft.data)}}else{Lt?W&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,0,0,gt,ut,at[ot]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,Nt,gt,ut,at[ot]);for(let wt=0;wt<nt.length;wt++){let Et=nt[wt];Lt?W&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt+1,0,0,gt,ut,Et.image[ot]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,wt+1,Nt,gt,ut,Et.image[ot])}}}g(p)&&m(i.TEXTURE_CUBE_MAP),I.__version=A.version,p.onUpdate&&p.onUpdate(p)}y.__version=p.version}function Tt(y,p,w,T,A,I){let k=r.convert(w.format,w.colorSpace),H=r.convert(w.type),z=v(w.internalFormat,k,H,w.colorSpace),st=n.get(p),X=n.get(w);if(X.__renderTarget=p,!st.__hasExternalTextures){let at=Math.max(1,p.width>>I),lt=Math.max(1,p.height>>I);A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY?e.texImage3D(A,I,z,at,lt,p.depth,0,k,H,null):e.texImage2D(A,I,z,at,lt,0,k,H,null)}e.bindFramebuffer(i.FRAMEBUFFER,y),N(p)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,T,A,X.__webglTexture,0,pt(p)):(A===i.TEXTURE_2D||A>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&A<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,T,A,X.__webglTexture,I),e.bindFramebuffer(i.FRAMEBUFFER,null)}function _t(y,p,w){if(i.bindRenderbuffer(i.RENDERBUFFER,y),p.depthBuffer){let T=p.depthTexture,A=T&&T.isDepthTexture?T.type:null,I=M(p.stencilBuffer,A),k=p.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,H=pt(p);N(p)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,H,I,p.width,p.height):w?i.renderbufferStorageMultisample(i.RENDERBUFFER,H,I,p.width,p.height):i.renderbufferStorage(i.RENDERBUFFER,I,p.width,p.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,k,i.RENDERBUFFER,y)}else{let T=p.textures;for(let A=0;A<T.length;A++){let I=T[A],k=r.convert(I.format,I.colorSpace),H=r.convert(I.type),z=v(I.internalFormat,k,H,I.colorSpace),st=pt(p);w&&N(p)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,st,z,p.width,p.height):N(p)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st,z,p.width,p.height):i.renderbufferStorage(i.RENDERBUFFER,z,p.width,p.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Vt(y,p){if(p&&p.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,y),!(p.depthTexture&&p.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let T=n.get(p.depthTexture);T.__renderTarget=p,(!T.__webglTexture||p.depthTexture.image.width!==p.width||p.depthTexture.image.height!==p.height)&&(p.depthTexture.image.width=p.width,p.depthTexture.image.height=p.height,p.depthTexture.needsUpdate=!0),j(p.depthTexture,0);let A=T.__webglTexture,I=pt(p);if(p.depthTexture.format===Vi)N(p)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,A,0,I):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,A,0);else if(p.depthTexture.format===Zi)N(p)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,A,0,I):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,A,0);else throw new Error("Unknown depthTexture format")}function Wt(y){let p=n.get(y),w=y.isWebGLCubeRenderTarget===!0;if(p.__boundDepthTexture!==y.depthTexture){let T=y.depthTexture;if(p.__depthDisposeCallback&&p.__depthDisposeCallback(),T){let A=()=>{delete p.__boundDepthTexture,delete p.__depthDisposeCallback,T.removeEventListener("dispose",A)};T.addEventListener("dispose",A),p.__depthDisposeCallback=A}p.__boundDepthTexture=T}if(y.depthTexture&&!p.__autoAllocateDepthBuffer){if(w)throw new Error("target.depthTexture not supported in Cube render targets");Vt(p.__webglFramebuffer,y)}else if(w){p.__webglDepthbuffer=[];for(let T=0;T<6;T++)if(e.bindFramebuffer(i.FRAMEBUFFER,p.__webglFramebuffer[T]),p.__webglDepthbuffer[T]===void 0)p.__webglDepthbuffer[T]=i.createRenderbuffer(),_t(p.__webglDepthbuffer[T],y,!1);else{let A=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,I=p.__webglDepthbuffer[T];i.bindRenderbuffer(i.RENDERBUFFER,I),i.framebufferRenderbuffer(i.FRAMEBUFFER,A,i.RENDERBUFFER,I)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,p.__webglFramebuffer),p.__webglDepthbuffer===void 0)p.__webglDepthbuffer=i.createRenderbuffer(),_t(p.__webglDepthbuffer,y,!1);else{let T=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,A=p.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,A),i.framebufferRenderbuffer(i.FRAMEBUFFER,T,i.RENDERBUFFER,A)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ft(y,p,w){let T=n.get(y);p!==void 0&&Tt(T.__webglFramebuffer,y,y.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),w!==void 0&&Wt(y)}function $t(y){let p=y.texture,w=n.get(y),T=n.get(p);y.addEventListener("dispose",O);let A=y.textures,I=y.isWebGLCubeRenderTarget===!0,k=A.length>1;if(k||(T.__webglTexture===void 0&&(T.__webglTexture=i.createTexture()),T.__version=p.version,o.memory.textures++),I){w.__webglFramebuffer=[];for(let H=0;H<6;H++)if(p.mipmaps&&p.mipmaps.length>0){w.__webglFramebuffer[H]=[];for(let z=0;z<p.mipmaps.length;z++)w.__webglFramebuffer[H][z]=i.createFramebuffer()}else w.__webglFramebuffer[H]=i.createFramebuffer()}else{if(p.mipmaps&&p.mipmaps.length>0){w.__webglFramebuffer=[];for(let H=0;H<p.mipmaps.length;H++)w.__webglFramebuffer[H]=i.createFramebuffer()}else w.__webglFramebuffer=i.createFramebuffer();if(k)for(let H=0,z=A.length;H<z;H++){let st=n.get(A[H]);st.__webglTexture===void 0&&(st.__webglTexture=i.createTexture(),o.memory.textures++)}if(y.samples>0&&N(y)===!1){w.__webglMultisampledFramebuffer=i.createFramebuffer(),w.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,w.__webglMultisampledFramebuffer);for(let H=0;H<A.length;H++){let z=A[H];w.__webglColorRenderbuffer[H]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,w.__webglColorRenderbuffer[H]);let st=r.convert(z.format,z.colorSpace),X=r.convert(z.type),at=v(z.internalFormat,st,X,z.colorSpace,y.isXRRenderTarget===!0),lt=pt(y);i.renderbufferStorageMultisample(i.RENDERBUFFER,lt,at,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+H,i.RENDERBUFFER,w.__webglColorRenderbuffer[H])}i.bindRenderbuffer(i.RENDERBUFFER,null),y.depthBuffer&&(w.__webglDepthRenderbuffer=i.createRenderbuffer(),_t(w.__webglDepthRenderbuffer,y,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(I){e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture),Gt(i.TEXTURE_CUBE_MAP,p);for(let H=0;H<6;H++)if(p.mipmaps&&p.mipmaps.length>0)for(let z=0;z<p.mipmaps.length;z++)Tt(w.__webglFramebuffer[H][z],y,p,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+H,z);else Tt(w.__webglFramebuffer[H],y,p,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+H,0);g(p)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(k){for(let H=0,z=A.length;H<z;H++){let st=A[H],X=n.get(st);e.bindTexture(i.TEXTURE_2D,X.__webglTexture),Gt(i.TEXTURE_2D,st),Tt(w.__webglFramebuffer,y,st,i.COLOR_ATTACHMENT0+H,i.TEXTURE_2D,0),g(st)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let H=i.TEXTURE_2D;if((y.isWebGL3DRenderTarget||y.isWebGLArrayRenderTarget)&&(H=y.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(H,T.__webglTexture),Gt(H,p),p.mipmaps&&p.mipmaps.length>0)for(let z=0;z<p.mipmaps.length;z++)Tt(w.__webglFramebuffer[z],y,p,i.COLOR_ATTACHMENT0,H,z);else Tt(w.__webglFramebuffer,y,p,i.COLOR_ATTACHMENT0,H,0);g(p)&&m(H),e.unbindTexture()}y.depthBuffer&&Wt(y)}function ct(y){let p=y.textures;for(let w=0,T=p.length;w<T;w++){let A=p[w];if(g(A)){let I=b(y),k=n.get(A).__webglTexture;e.bindTexture(I,k),m(I),e.unbindTexture()}}}let mt=[],B=[];function It(y){if(y.samples>0){if(N(y)===!1){let p=y.textures,w=y.width,T=y.height,A=i.COLOR_BUFFER_BIT,I=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,k=n.get(y),H=p.length>1;if(H)for(let z=0;z<p.length;z++)e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+z,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,k.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+z,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,k.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,k.__webglFramebuffer);for(let z=0;z<p.length;z++){if(y.resolveDepthBuffer&&(y.depthBuffer&&(A|=i.DEPTH_BUFFER_BIT),y.stencilBuffer&&y.resolveStencilBuffer&&(A|=i.STENCIL_BUFFER_BIT)),H){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,k.__webglColorRenderbuffer[z]);let st=n.get(p[z]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,st,0)}i.blitFramebuffer(0,0,w,T,0,0,w,T,A,i.NEAREST),c===!0&&(mt.length=0,B.length=0,mt.push(i.COLOR_ATTACHMENT0+z),y.depthBuffer&&y.resolveDepthBuffer===!1&&(mt.push(I),B.push(I),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,B)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,mt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),H)for(let z=0;z<p.length;z++){e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+z,i.RENDERBUFFER,k.__webglColorRenderbuffer[z]);let st=n.get(p[z]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,k.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+z,i.TEXTURE_2D,st,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,k.__webglMultisampledFramebuffer)}else if(y.depthBuffer&&y.resolveDepthBuffer===!1&&c){let p=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[p])}}}function pt(y){return Math.min(s.maxSamples,y.samples)}function N(y){let p=n.get(y);return y.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&p.__useRenderToTexture!==!1}function L(y){let p=o.render.frame;h.get(y)!==p&&(h.set(y,p),y.update())}function D(y,p){let w=y.colorSpace,T=y.format,A=y.type;return y.isCompressedTexture===!0||y.isVideoTexture===!0||w!==ni&&w!==Qn&&(re.getTransfer(w)===ue?(T!==Qe||A!==Bn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",w)),p}function F(y){return typeof HTMLImageElement<"u"&&y instanceof HTMLImageElement?(l.width=y.naturalWidth||y.width,l.height=y.naturalHeight||y.height):typeof VideoFrame<"u"&&y instanceof VideoFrame?(l.width=y.displayWidth,l.height=y.displayHeight):(l.width=y.width,l.height=y.height),l}this.allocateTextureUnit=Z,this.resetTextureUnits=$,this.setTexture2D=j,this.setTexture2DArray=tt,this.setTexture3D=dt,this.setTextureCube=et,this.rebindTextures=Ft,this.setupRenderTarget=$t,this.updateRenderTargetMipmap=ct,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=Wt,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=N}function Jm(i,t){function e(n,s=Qn){let r,o=re.getTransfer(s);if(n===Bn)return i.UNSIGNED_BYTE;if(n===sc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===rc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Dl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Il)return i.BYTE;if(n===Ll)return i.SHORT;if(n===xs)return i.UNSIGNED_SHORT;if(n===ic)return i.INT;if(n===zn)return i.UNSIGNED_INT;if(n===gn)return i.FLOAT;if(n===Ts)return i.HALF_FLOAT;if(n===Ul)return i.ALPHA;if(n===Nl)return i.RGB;if(n===Qe)return i.RGBA;if(n===Fl)return i.LUMINANCE;if(n===Ol)return i.LUMINANCE_ALPHA;if(n===Vi)return i.DEPTH_COMPONENT;if(n===Zi)return i.DEPTH_STENCIL;if(n===Bl)return i.RED;if(n===oc)return i.RED_INTEGER;if(n===zl)return i.RG;if(n===ac)return i.RG_INTEGER;if(n===cc)return i.RGBA_INTEGER;if(n===ur||n===dr||n===fr||n===pr)if(o===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ur)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ur)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jo||n===Ko||n===Qo||n===jo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Qo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===jo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ta||n===ea||n===na)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ta||n===ea)return o===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===na)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ia||n===sa||n===ra||n===oa||n===aa||n===ca||n===la||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ia)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===sa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ra)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===oa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===aa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ca)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===la)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ha)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ua)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===da)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===pa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ma)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ga)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===mr||n===xa||n===_a)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===mr)return o===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===xa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===_a)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kl||n===ya||n===va||n===Ma)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===mr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ya)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===va)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ma)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Yi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Ba=class extends Ve{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Fn=class extends _n{constructor(){super(),this.isGroup=!0,this.type="Group"}},Km={type:"move"},fs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let _ of t.hand.values()){let g=e.getJointPose(_,n),m=this._getHandJoint(l,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,x=.005;l.inputState.pinching&&u>f+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Km)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Fn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Qm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,jm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,za=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new tn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new cn({vertexShader:Qm,fragmentShader:jm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Pe(new yi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ka=class extends ei{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,x=null,_=new za,g=e.getContextAttributes(),m=null,b=null,v=[],M=[],E=new bt,C=null,O=new Ve;O.viewport=new xe;let V=new Ve;V.viewport=new xe;let R=[O,V],S=new Ba,U=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(rt){let ht=v[rt];return ht===void 0&&(ht=new fs,v[rt]=ht),ht.getTargetRaySpace()},this.getControllerGrip=function(rt){let ht=v[rt];return ht===void 0&&(ht=new fs,v[rt]=ht),ht.getGripSpace()},this.getHand=function(rt){let ht=v[rt];return ht===void 0&&(ht=new fs,v[rt]=ht),ht.getHandSpace()};function Z(rt){let ht=M.indexOf(rt.inputSource);if(ht===-1)return;let Tt=v[ht];Tt!==void 0&&(Tt.update(rt.inputSource,rt.frame,l||o),Tt.dispatchEvent({type:rt.type,data:rt.inputSource}))}function J(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",J),s.removeEventListener("inputsourceschange",j);for(let rt=0;rt<v.length;rt++){let ht=M[rt];ht!==null&&(M[rt]=null,v[rt].disconnect(ht))}U=null,$=null,_.reset(),t.setRenderTarget(m),f=null,u=null,d=null,s=null,b=null,Kt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(rt){r=rt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(rt){a=rt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(rt){l=rt},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(rt){if(s=rt,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",J),s.addEventListener("inputsourceschange",j),g.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(E),s.renderState.layers===void 0){let ht={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,ht),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new xn(f.framebufferWidth,f.framebufferHeight,{format:Qe,type:Bn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let ht=null,Tt=null,_t=null;g.depth&&(_t=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=g.stencil?Zi:Vi,Tt=g.stencil?Yi:zn);let Vt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};d=new XRWebGLBinding(s,e),u=d.createProjectionLayer(Vt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new xn(u.textureWidth,u.textureHeight,{format:Qe,type:Bn,depthTexture:new Qi(u.textureWidth,u.textureHeight,Tt,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Kt.setContext(s),Kt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function j(rt){for(let ht=0;ht<rt.removed.length;ht++){let Tt=rt.removed[ht],_t=M.indexOf(Tt);_t>=0&&(M[_t]=null,v[_t].disconnect(Tt))}for(let ht=0;ht<rt.added.length;ht++){let Tt=rt.added[ht],_t=M.indexOf(Tt);if(_t===-1){for(let Wt=0;Wt<v.length;Wt++)if(Wt>=M.length){M.push(Tt),_t=Wt;break}else if(M[Wt]===null){M[Wt]=Tt,_t=Wt;break}if(_t===-1)break}let Vt=v[_t];Vt&&Vt.connect(Tt)}}let tt=new G,dt=new G;function et(rt,ht,Tt){tt.setFromMatrixPosition(ht.matrixWorld),dt.setFromMatrixPosition(Tt.matrixWorld);let _t=tt.distanceTo(dt),Vt=ht.projectionMatrix.elements,Wt=Tt.projectionMatrix.elements,Ft=Vt[14]/(Vt[10]-1),$t=Vt[14]/(Vt[10]+1),ct=(Vt[9]+1)/Vt[5],mt=(Vt[9]-1)/Vt[5],B=(Vt[8]-1)/Vt[0],It=(Wt[8]+1)/Wt[0],pt=Ft*B,N=Ft*It,L=_t/(-B+It),D=L*-B;if(ht.matrixWorld.decompose(rt.position,rt.quaternion,rt.scale),rt.translateX(D),rt.translateZ(L),rt.matrixWorld.compose(rt.position,rt.quaternion,rt.scale),rt.matrixWorldInverse.copy(rt.matrixWorld).invert(),Vt[10]===-1)rt.projectionMatrix.copy(ht.projectionMatrix),rt.projectionMatrixInverse.copy(ht.projectionMatrixInverse);else{let F=Ft+L,y=$t+L,p=pt-D,w=N+(_t-D),T=ct*$t/y*F,A=mt*$t/y*F;rt.projectionMatrix.makePerspective(p,w,T,A,F,y),rt.projectionMatrixInverse.copy(rt.projectionMatrix).invert()}}function xt(rt,ht){ht===null?rt.matrixWorld.copy(rt.matrix):rt.matrixWorld.multiplyMatrices(ht.matrixWorld,rt.matrix),rt.matrixWorldInverse.copy(rt.matrixWorld).invert()}this.updateCamera=function(rt){if(s===null)return;let ht=rt.near,Tt=rt.far;_.texture!==null&&(_.depthNear>0&&(ht=_.depthNear),_.depthFar>0&&(Tt=_.depthFar)),S.near=V.near=O.near=ht,S.far=V.far=O.far=Tt,(U!==S.near||$!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),U=S.near,$=S.far),O.layers.mask=rt.layers.mask|2,V.layers.mask=rt.layers.mask|4,S.layers.mask=O.layers.mask|V.layers.mask;let _t=rt.parent,Vt=S.cameras;xt(S,_t);for(let Wt=0;Wt<Vt.length;Wt++)xt(Vt[Wt],_t);Vt.length===2?et(S,O,V):S.projectionMatrix.copy(O.projectionMatrix),St(rt,S,_t)};function St(rt,ht,Tt){Tt===null?rt.matrix.copy(ht.matrixWorld):(rt.matrix.copy(Tt.matrixWorld),rt.matrix.invert(),rt.matrix.multiply(ht.matrixWorld)),rt.matrix.decompose(rt.position,rt.quaternion,rt.scale),rt.updateMatrixWorld(!0),rt.projectionMatrix.copy(ht.projectionMatrix),rt.projectionMatrixInverse.copy(ht.projectionMatrixInverse),rt.isPerspectiveCamera&&(rt.fov=Sa*2*Math.atan(1/rt.projectionMatrix.elements[5]),rt.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(rt){c=rt,u!==null&&(u.fixedFoveation=rt),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=rt)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(S)};let Rt=null;function Gt(rt,ht){if(h=ht.getViewerPose(l||o),x=ht,h!==null){let Tt=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let _t=!1;Tt.length!==S.cameras.length&&(S.cameras.length=0,_t=!0);for(let Wt=0;Wt<Tt.length;Wt++){let Ft=Tt[Wt],$t=null;if(f!==null)$t=f.getViewport(Ft);else{let mt=d.getViewSubImage(u,Ft);$t=mt.viewport,Wt===0&&(t.setRenderTargetTextures(b,mt.colorTexture,u.ignoreDepthValues?void 0:mt.depthStencilTexture),t.setRenderTarget(b))}let ct=R[Wt];ct===void 0&&(ct=new Ve,ct.layers.enable(Wt),ct.viewport=new xe,R[Wt]=ct),ct.matrix.fromArray(Ft.transform.matrix),ct.matrix.decompose(ct.position,ct.quaternion,ct.scale),ct.projectionMatrix.fromArray(Ft.projectionMatrix),ct.projectionMatrixInverse.copy(ct.projectionMatrix).invert(),ct.viewport.set($t.x,$t.y,$t.width,$t.height),Wt===0&&(S.matrix.copy(ct.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),_t===!0&&S.cameras.push(ct)}let Vt=s.enabledFeatures;if(Vt&&Vt.includes("depth-sensing")){let Wt=d.getDepthInformation(Tt[0]);Wt&&Wt.isValid&&Wt.texture&&_.init(t,Wt,s.renderState)}}for(let Tt=0;Tt<v.length;Tt++){let _t=M[Tt],Vt=v[Tt];_t!==null&&Vt!==void 0&&Vt.update(_t,ht,l||o)}Rt&&Rt(rt,ht),ht.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ht}),x=null}let Kt=new Wl;Kt.setAnimationLoop(Gt),this.setAnimationLoop=function(rt){Rt=rt},this.dispose=function(){}}},ui=new kn,t0=new ye;function e0(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Gl(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,v,M){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,M)):m.isMeshMatcapMaterial?(r(g,m),x(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,b,v):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ye&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ye&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=t.get(m),v=b.envMap,M=b.envMapRotation;v&&(g.envMap.value=v,ui.copy(M),ui.x*=-1,ui.y*=-1,ui.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ui.y*=-1,ui.z*=-1),g.envMapRotation.value.setFromMatrix4(t0.makeRotationFromEuler(ui)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,b,v){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=v*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ye&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){let b=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function n0(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(b,v){let M=v.program;n.uniformBlockBinding(b,M)}function l(b,v){let M=s[b.id];M===void 0&&(x(b),M=h(b),s[b.id]=M,b.addEventListener("dispose",g));let E=v.program;n.updateUBOMapping(b,E);let C=t.render.frame;r[b.id]!==C&&(u(b),r[b.id]=C)}function h(b){let v=d();b.__bindingPointIndex=v;let M=i.createBuffer(),E=b.__size,C=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,E,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,M),M}function d(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){let v=s[b.id],M=b.uniforms,E=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let C=0,O=M.length;C<O;C++){let V=Array.isArray(M[C])?M[C]:[M[C]];for(let R=0,S=V.length;R<S;R++){let U=V[R];if(f(U,C,R,E)===!0){let $=U.__offset,Z=Array.isArray(U.value)?U.value:[U.value],J=0;for(let j=0;j<Z.length;j++){let tt=Z[j],dt=_(tt);typeof tt=="number"||typeof tt=="boolean"?(U.__data[0]=tt,i.bufferSubData(i.UNIFORM_BUFFER,$+J,U.__data)):tt.isMatrix3?(U.__data[0]=tt.elements[0],U.__data[1]=tt.elements[1],U.__data[2]=tt.elements[2],U.__data[3]=0,U.__data[4]=tt.elements[3],U.__data[5]=tt.elements[4],U.__data[6]=tt.elements[5],U.__data[7]=0,U.__data[8]=tt.elements[6],U.__data[9]=tt.elements[7],U.__data[10]=tt.elements[8],U.__data[11]=0):(tt.toArray(U.__data,J),J+=dt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,$,U.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(b,v,M,E){let C=b.value,O=v+"_"+M;if(E[O]===void 0)return typeof C=="number"||typeof C=="boolean"?E[O]=C:E[O]=C.clone(),!0;{let V=E[O];if(typeof C=="number"||typeof C=="boolean"){if(V!==C)return E[O]=C,!0}else if(V.equals(C)===!1)return V.copy(C),!0}return!1}function x(b){let v=b.uniforms,M=0,E=16;for(let O=0,V=v.length;O<V;O++){let R=Array.isArray(v[O])?v[O]:[v[O]];for(let S=0,U=R.length;S<U;S++){let $=R[S],Z=Array.isArray($.value)?$.value:[$.value];for(let J=0,j=Z.length;J<j;J++){let tt=Z[J],dt=_(tt),et=M%E,xt=et%dt.boundary,St=et+xt;M+=xt,St!==0&&E-St<dt.storage&&(M+=E-St),$.__data=new Float32Array(dt.storage/Float32Array.BYTES_PER_ELEMENT),$.__offset=M,M+=dt.storage}}}let C=M%E;return C>0&&(M+=E-C),b.__size=M,b.__cache={},this}function _(b){let v={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(v.boundary=4,v.storage=4):b.isVector2?(v.boundary=8,v.storage=8):b.isVector3||b.isColor?(v.boundary=16,v.storage=12):b.isVector4?(v.boundary=16,v.storage=16):b.isMatrix3?(v.boundary=48,v.storage=48):b.isMatrix4?(v.boundary=64,v.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),v}function g(b){let v=b.target;v.removeEventListener("dispose",g);let M=o.indexOf(v.__bindingPointIndex);o.splice(M,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:c,update:l,dispose:m}}var Cr=class{constructor(t={}){let{canvas:e=ru(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let x=new Uint32Array(4),_=new Int32Array(4),g=null,m=null,b=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=rn,this.toneMapping=wn,this.toneMappingExposure=1;let M=this,E=!1,C=0,O=0,V=null,R=-1,S=null,U=new xe,$=new xe,Z=null,J=new ne(0),j=0,tt=e.width,dt=e.height,et=1,xt=null,St=null,Rt=new xe(0,0,tt,dt),Gt=new xe(0,0,tt,dt),Kt=!1,rt=new Tr,ht=!1,Tt=!1,_t=new ye,Vt=new ye,Wt=new G,Ft=new xe,$t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ct=!1;function mt(){return V===null?et:1}let B=n;function It(P,q){return e.getContext(P,q)}try{let P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",ot,!1),e.addEventListener("webglcontextrestored",wt,!1),e.addEventListener("webglcontextcreationerror",Et,!1),B===null){let q="webgl2";if(B=It(q,P),B===null)throw It(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let pt,N,L,D,F,y,p,w,T,A,I,k,H,z,st,X,at,lt,gt,ut,Nt,Lt,Xt,W;function yt(){pt=new _p(B),pt.init(),Lt=new Jm(B,pt),N=new dp(B,pt,t,Lt),L=new Ym(B,pt),N.reverseDepthBuffer&&u&&L.buffers.depth.setReversed(!0),D=new Mp(B),F=new Um,y=new $m(B,pt,L,F,N,Lt,D),p=new pp(M),w=new xp(M),T=new Tu(B),Xt=new hp(B,T),A=new yp(B,T,D,Xt),I=new Sp(B,A,T,D),gt=new bp(B,N,y),X=new fp(F),k=new Dm(M,p,w,pt,N,Xt,X),H=new e0(M,F),z=new Fm,st=new Hm(pt),lt=new lp(M,p,w,L,I,f,c),at=new Xm(M,I,N),W=new n0(B,D,N,L),ut=new up(B,pt,D),Nt=new vp(B,pt,D),D.programs=k.programs,M.capabilities=N,M.extensions=pt,M.properties=F,M.renderLists=z,M.shadowMap=at,M.state=L,M.info=D}yt();let nt=new ka(M,B);this.xr=nt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let P=pt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=pt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return et},this.setPixelRatio=function(P){P!==void 0&&(et=P,this.setSize(tt,dt,!1))},this.getSize=function(P){return P.set(tt,dt)},this.setSize=function(P,q,K=!0){if(nt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}tt=P,dt=q,e.width=Math.floor(P*et),e.height=Math.floor(q*et),K===!0&&(e.style.width=P+"px",e.style.height=q+"px"),this.setViewport(0,0,P,q)},this.getDrawingBufferSize=function(P){return P.set(tt*et,dt*et).floor()},this.setDrawingBufferSize=function(P,q,K){tt=P,dt=q,et=K,e.width=Math.floor(P*K),e.height=Math.floor(q*K),this.setViewport(0,0,P,q)},this.getCurrentViewport=function(P){return P.copy(U)},this.getViewport=function(P){return P.copy(Rt)},this.setViewport=function(P,q,K,Q){P.isVector4?Rt.set(P.x,P.y,P.z,P.w):Rt.set(P,q,K,Q),L.viewport(U.copy(Rt).multiplyScalar(et).round())},this.getScissor=function(P){return P.copy(Gt)},this.setScissor=function(P,q,K,Q){P.isVector4?Gt.set(P.x,P.y,P.z,P.w):Gt.set(P,q,K,Q),L.scissor($.copy(Gt).multiplyScalar(et).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(P){L.setScissorTest(Kt=P)},this.setOpaqueSort=function(P){xt=P},this.setTransparentSort=function(P){St=P},this.getClearColor=function(P){return P.copy(lt.getClearColor())},this.setClearColor=function(){lt.setClearColor.apply(lt,arguments)},this.getClearAlpha=function(){return lt.getClearAlpha()},this.setClearAlpha=function(){lt.setClearAlpha.apply(lt,arguments)},this.clear=function(P=!0,q=!0,K=!0){let Q=0;if(P){let Y=!1;if(V!==null){let Mt=V.texture.format;Y=Mt===cc||Mt===ac||Mt===oc}if(Y){let Mt=V.texture.type,Ct=Mt===Bn||Mt===zn||Mt===xs||Mt===Yi||Mt===sc||Mt===rc,Bt=lt.getClearColor(),zt=lt.getClearAlpha(),Jt=Bt.r,jt=Bt.g,kt=Bt.b;Ct?(x[0]=Jt,x[1]=jt,x[2]=kt,x[3]=zt,B.clearBufferuiv(B.COLOR,0,x)):(_[0]=Jt,_[1]=jt,_[2]=kt,_[3]=zt,B.clearBufferiv(B.COLOR,0,_))}else Q|=B.COLOR_BUFFER_BIT}q&&(Q|=B.DEPTH_BUFFER_BIT),K&&(Q|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ot,!1),e.removeEventListener("webglcontextrestored",wt,!1),e.removeEventListener("webglcontextcreationerror",Et,!1),z.dispose(),st.dispose(),F.dispose(),p.dispose(),w.dispose(),I.dispose(),Xt.dispose(),W.dispose(),k.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Vn),nt.removeEventListener("sessionend",Hn),We.stop()};function ot(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function wt(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let P=D.autoReset,q=at.enabled,K=at.autoUpdate,Q=at.needsUpdate,Y=at.type;yt(),D.autoReset=P,at.enabled=q,at.autoUpdate=K,at.needsUpdate=Q,at.type=Y}function Et(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function ft(P){let q=P.target;q.removeEventListener("dispose",ft),Ot(q)}function Ot(P){se(P),F.remove(P)}function se(P){let q=F.get(P).programs;q!==void 0&&(q.forEach(function(K){k.releaseProgram(K)}),P.isShaderMaterial&&k.releaseShaderCache(P))}this.renderBufferDirect=function(P,q,K,Q,Y,Mt){q===null&&(q=$t);let Ct=Y.isMesh&&Y.matrixWorld.determinant()<0,Bt=Ns(P,q,K,Q,Y);L.setMaterial(Q,Ct);let zt=K.index,Jt=1;if(Q.wireframe===!0){if(zt=A.getWireframeAttribute(K),zt===void 0)return;Jt=2}let jt=K.drawRange,kt=K.attributes.position,oe=jt.start*Jt,de=(jt.start+jt.count)*Jt;Mt!==null&&(oe=Math.max(oe,Mt.start*Jt),de=Math.min(de,(Mt.start+Mt.count)*Jt)),zt!==null?(oe=Math.max(oe,0),de=Math.min(de,zt.count)):kt!=null&&(oe=Math.max(oe,0),de=Math.min(de,kt.count));let me=de-oe;if(me<0||me===1/0)return;Xt.setup(Y,Q,Bt,K,zt);let Xe,le=ut;if(zt!==null&&(Xe=T.get(zt),le=Nt,le.setIndex(Xe)),Y.isMesh)Q.wireframe===!0?(L.setLineWidth(Q.wireframeLinewidth*mt()),le.setMode(B.LINES)):le.setMode(B.TRIANGLES);else if(Y.isLine){let Ht=Q.linewidth;Ht===void 0&&(Ht=1),L.setLineWidth(Ht*mt()),Y.isLineSegments?le.setMode(B.LINES):Y.isLineLoop?le.setMode(B.LINE_LOOP):le.setMode(B.LINE_STRIP)}else Y.isPoints?le.setMode(B.POINTS):Y.isSprite&&le.setMode(B.TRIANGLES);if(Y.isBatchedMesh)if(Y._multiDrawInstances!==null)le.renderMultiDrawInstances(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount,Y._multiDrawInstances);else if(pt.get("WEBGL_multi_draw"))le.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Ht=Y._multiDrawStarts,Tn=Y._multiDrawCounts,he=Y._multiDrawCount,un=zt?T.get(zt).bytesPerElement:1,Si=F.get(Q).currentProgram.getUniforms();for(let $e=0;$e<he;$e++)Si.setValue(B,"_gl_DrawID",$e),le.render(Ht[$e]/un,Tn[$e])}else if(Y.isInstancedMesh)le.renderInstances(oe,me,Y.count);else if(K.isInstancedBufferGeometry){let Ht=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Tn=Math.min(K.instanceCount,Ht);le.renderInstances(oe,me,Tn)}else le.render(oe,me)};function vt(P,q,K){P.transparent===!0&&P.side===on&&P.forceSinglePass===!1?(P.side=Ye,P.needsUpdate=!0,ze(P,q,K),P.side=ti,P.needsUpdate=!0,ze(P,q,K),P.side=on):ze(P,q,K)}this.compile=function(P,q,K=null){K===null&&(K=P),m=st.get(K),m.init(q),v.push(m),K.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),P!==K&&P.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),m.setupLights();let Q=new Set;return P.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let Mt=Y.material;if(Mt)if(Array.isArray(Mt))for(let Ct=0;Ct<Mt.length;Ct++){let Bt=Mt[Ct];vt(Bt,K,Y),Q.add(Bt)}else vt(Mt,K,Y),Q.add(Mt)}),v.pop(),m=null,Q},this.compileAsync=function(P,q,K=null){let Q=this.compile(P,q,K);return new Promise(Y=>{function Mt(){if(Q.forEach(function(Ct){F.get(Ct).currentProgram.isReady()&&Q.delete(Ct)}),Q.size===0){Y(P);return}setTimeout(Mt,10)}pt.get("KHR_parallel_shader_compile")!==null?Mt():setTimeout(Mt,10)})};let pe=null;function Ie(P){pe&&pe(P)}function Vn(){We.stop()}function Hn(){We.start()}let We=new Wl;We.setAnimationLoop(Ie),typeof self<"u"&&We.setContext(self),this.setAnimationLoop=function(P){pe=P,nt.setAnimationLoop(P),P===null?We.stop():We.start()},nt.addEventListener("sessionstart",Vn),nt.addEventListener("sessionend",Hn),this.render=function(P,q){if(q!==void 0&&q.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(q),q=nt.getCamera()),P.isScene===!0&&P.onBeforeRender(M,P,q,V),m=st.get(P,v.length),m.init(q),v.push(m),Vt.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),rt.setFromProjectionMatrix(Vt),Tt=this.localClippingEnabled,ht=X.init(this.clippingPlanes,Tt),g=z.get(P,b.length),g.init(),b.push(g),nt.enabled===!0&&nt.isPresenting===!0){let Mt=M.xr.getDepthSensingMesh();Mt!==null&&hn(Mt,q,-1/0,M.sortObjects)}hn(P,q,0,M.sortObjects),g.finish(),M.sortObjects===!0&&g.sort(xt,St),ct=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,ct&&lt.addToRenderList(g,P),this.info.render.frame++,ht===!0&&X.beginShadows();let K=m.state.shadowsArray;at.render(K,P,q),ht===!0&&X.endShadows(),this.info.autoReset===!0&&this.info.reset();let Q=g.opaque,Y=g.transmissive;if(m.setupLights(),q.isArrayCamera){let Mt=q.cameras;if(Y.length>0)for(let Ct=0,Bt=Mt.length;Ct<Bt;Ct++){let zt=Mt[Ct];Gn(Q,Y,P,zt)}ct&&lt.render(P);for(let Ct=0,Bt=Mt.length;Ct<Bt;Ct++){let zt=Mt[Ct];ri(g,P,zt,zt.viewport)}}else Y.length>0&&Gn(Q,Y,P,q),ct&&lt.render(P),ri(g,P,q);V!==null&&(y.updateMultisampleRenderTarget(V),y.updateRenderTargetMipmap(V)),P.isScene===!0&&P.onAfterRender(M,P,q),Xt.resetDefaultState(),R=-1,S=null,v.pop(),v.length>0?(m=v[v.length-1],ht===!0&&X.setGlobalState(M.clippingPlanes,m.state.camera)):m=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function hn(P,q,K,Q){if(P.visible===!1)return;if(P.layers.test(q.layers)){if(P.isGroup)K=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(q);else if(P.isLight)m.pushLight(P),P.castShadow&&m.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||rt.intersectsSprite(P)){Q&&Ft.setFromMatrixPosition(P.matrixWorld).applyMatrix4(Vt);let Ct=I.update(P),Bt=P.material;Bt.visible&&g.push(P,Ct,Bt,K,Ft.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||rt.intersectsObject(P))){let Ct=I.update(P),Bt=P.material;if(Q&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Ft.copy(P.boundingSphere.center)):(Ct.boundingSphere===null&&Ct.computeBoundingSphere(),Ft.copy(Ct.boundingSphere.center)),Ft.applyMatrix4(P.matrixWorld).applyMatrix4(Vt)),Array.isArray(Bt)){let zt=Ct.groups;for(let Jt=0,jt=zt.length;Jt<jt;Jt++){let kt=zt[Jt],oe=Bt[kt.materialIndex];oe&&oe.visible&&g.push(P,Ct,oe,K,Ft.z,kt)}}else Bt.visible&&g.push(P,Ct,Bt,K,Ft.z,null)}}let Mt=P.children;for(let Ct=0,Bt=Mt.length;Ct<Bt;Ct++)hn(Mt[Ct],q,K,Q)}function ri(P,q,K,Q){let Y=P.opaque,Mt=P.transmissive,Ct=P.transparent;m.setupLightsView(K),ht===!0&&X.setGlobalState(M.clippingPlanes,K),Q&&L.viewport(U.copy(Q)),Y.length>0&&Be(Y,q,K),Mt.length>0&&Be(Mt,q,K),Ct.length>0&&Be(Ct,q,K),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function Gn(P,q,K,Q){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[Q.id]===void 0&&(m.state.transmissionRenderTarget[Q.id]=new xn(1,1,{generateMipmaps:!0,type:pt.has("EXT_color_buffer_half_float")||pt.has("EXT_color_buffer_float")?Ts:Bn,minFilter:xi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:re.workingColorSpace}));let Mt=m.state.transmissionRenderTarget[Q.id],Ct=Q.viewport||U;Mt.setSize(Ct.z,Ct.w);let Bt=M.getRenderTarget();M.setRenderTarget(Mt),M.getClearColor(J),j=M.getClearAlpha(),j<1&&M.setClearColor(16777215,.5),M.clear(),ct&&lt.render(K);let zt=M.toneMapping;M.toneMapping=wn;let Jt=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),m.setupLightsView(Q),ht===!0&&X.setGlobalState(M.clippingPlanes,Q),Be(P,K,Q),y.updateMultisampleRenderTarget(Mt),y.updateRenderTargetMipmap(Mt),pt.has("WEBGL_multisampled_render_to_texture")===!1){let jt=!1;for(let kt=0,oe=q.length;kt<oe;kt++){let de=q[kt],me=de.object,Xe=de.geometry,le=de.material,Ht=de.group;if(le.side===on&&me.layers.test(Q.layers)){let Tn=le.side;le.side=Ye,le.needsUpdate=!0,Re(me,K,Q,Xe,le,Ht),le.side=Tn,le.needsUpdate=!0,jt=!0}}jt===!0&&(y.updateMultisampleRenderTarget(Mt),y.updateRenderTargetMipmap(Mt))}M.setRenderTarget(Bt),M.setClearColor(J,j),Jt!==void 0&&(Q.viewport=Jt),M.toneMapping=zt}function Be(P,q,K){let Q=q.isScene===!0?q.overrideMaterial:null;for(let Y=0,Mt=P.length;Y<Mt;Y++){let Ct=P[Y],Bt=Ct.object,zt=Ct.geometry,Jt=Q===null?Ct.material:Q,jt=Ct.group;Bt.layers.test(K.layers)&&Re(Bt,q,K,zt,Jt,jt)}}function Re(P,q,K,Q,Y,Mt){P.onBeforeRender(M,q,K,Q,Y,Mt),P.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),Y.onBeforeRender(M,q,K,Q,P,Mt),Y.transparent===!0&&Y.side===on&&Y.forceSinglePass===!1?(Y.side=Ye,Y.needsUpdate=!0,M.renderBufferDirect(K,q,Q,Y,P,Mt),Y.side=ti,Y.needsUpdate=!0,M.renderBufferDirect(K,q,Q,Y,P,Mt),Y.side=on):M.renderBufferDirect(K,q,Q,Y,P,Mt),P.onAfterRender(M,q,K,Q,Y,Mt)}function ze(P,q,K){q.isScene!==!0&&(q=$t);let Q=F.get(P),Y=m.state.lights,Mt=m.state.shadowsArray,Ct=Y.state.version,Bt=k.getParameters(P,Y.state,Mt,q,K),zt=k.getProgramCacheKey(Bt),Jt=Q.programs;Q.environment=P.isMeshStandardMaterial?q.environment:null,Q.fog=q.fog,Q.envMap=(P.isMeshStandardMaterial?w:p).get(P.envMap||Q.environment),Q.envMapRotation=Q.environment!==null&&P.envMap===null?q.environmentRotation:P.envMapRotation,Jt===void 0&&(P.addEventListener("dispose",ft),Jt=new Map,Q.programs=Jt);let jt=Jt.get(zt);if(jt!==void 0){if(Q.currentProgram===jt&&Q.lightsStateVersion===Ct)return Us(P,Bt),jt}else Bt.uniforms=k.getUniforms(P),P.onBeforeCompile(Bt,M),jt=k.acquireProgram(Bt,zt),Jt.set(zt,jt),Q.uniforms=Bt.uniforms;let kt=Q.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(kt.clippingPlanes=X.uniform),Us(P,Bt),Q.needsLights=ph(P),Q.lightsStateVersion=Ct,Q.needsLights&&(kt.ambientLightColor.value=Y.state.ambient,kt.lightProbe.value=Y.state.probe,kt.directionalLights.value=Y.state.directional,kt.directionalLightShadows.value=Y.state.directionalShadow,kt.spotLights.value=Y.state.spot,kt.spotLightShadows.value=Y.state.spotShadow,kt.rectAreaLights.value=Y.state.rectArea,kt.ltc_1.value=Y.state.rectAreaLTC1,kt.ltc_2.value=Y.state.rectAreaLTC2,kt.pointLights.value=Y.state.point,kt.pointLightShadows.value=Y.state.pointShadow,kt.hemisphereLights.value=Y.state.hemi,kt.directionalShadowMap.value=Y.state.directionalShadowMap,kt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,kt.spotShadowMap.value=Y.state.spotShadowMap,kt.spotLightMatrix.value=Y.state.spotLightMatrix,kt.spotLightMap.value=Y.state.spotLightMap,kt.pointShadowMap.value=Y.state.pointShadowMap,kt.pointShadowMatrix.value=Y.state.pointShadowMatrix),Q.currentProgram=jt,Q.uniformsList=null,jt}function Ze(P){if(P.uniformsList===null){let q=P.currentProgram.getUniforms();P.uniformsList=Gi.seqWithValue(q.seq,P.uniforms)}return P.uniformsList}function Us(P,q){let K=F.get(P);K.outputColorSpace=q.outputColorSpace,K.batching=q.batching,K.batchingColor=q.batchingColor,K.instancing=q.instancing,K.instancingColor=q.instancingColor,K.instancingMorph=q.instancingMorph,K.skinning=q.skinning,K.morphTargets=q.morphTargets,K.morphNormals=q.morphNormals,K.morphColors=q.morphColors,K.morphTargetsCount=q.morphTargetsCount,K.numClippingPlanes=q.numClippingPlanes,K.numIntersection=q.numClipIntersection,K.vertexAlphas=q.vertexAlphas,K.vertexTangents=q.vertexTangents,K.toneMapping=q.toneMapping}function Ns(P,q,K,Q,Y){q.isScene!==!0&&(q=$t),y.resetTextureUnits();let Mt=q.fog,Ct=Q.isMeshStandardMaterial?q.environment:null,Bt=V===null?M.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:ni,zt=(Q.isMeshStandardMaterial?w:p).get(Q.envMap||Ct),Jt=Q.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,jt=!!K.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),kt=!!K.morphAttributes.position,oe=!!K.morphAttributes.normal,de=!!K.morphAttributes.color,me=wn;Q.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(me=M.toneMapping);let Xe=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,le=Xe!==void 0?Xe.length:0,Ht=F.get(Q),Tn=m.state.lights;if(ht===!0&&(Tt===!0||P!==S)){let nn=P===S&&Q.id===R;X.setState(Q,P,nn)}let he=!1;Q.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==Tn.state.version||Ht.outputColorSpace!==Bt||Y.isBatchedMesh&&Ht.batching===!1||!Y.isBatchedMesh&&Ht.batching===!0||Y.isBatchedMesh&&Ht.batchingColor===!0&&Y.colorTexture===null||Y.isBatchedMesh&&Ht.batchingColor===!1&&Y.colorTexture!==null||Y.isInstancedMesh&&Ht.instancing===!1||!Y.isInstancedMesh&&Ht.instancing===!0||Y.isSkinnedMesh&&Ht.skinning===!1||!Y.isSkinnedMesh&&Ht.skinning===!0||Y.isInstancedMesh&&Ht.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ht.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ht.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ht.instancingMorph===!1&&Y.morphTexture!==null||Ht.envMap!==zt||Q.fog===!0&&Ht.fog!==Mt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==X.numPlanes||Ht.numIntersection!==X.numIntersection)||Ht.vertexAlphas!==Jt||Ht.vertexTangents!==jt||Ht.morphTargets!==kt||Ht.morphNormals!==oe||Ht.morphColors!==de||Ht.toneMapping!==me||Ht.morphTargetsCount!==le)&&(he=!0):(he=!0,Ht.__version=Q.version);let un=Ht.currentProgram;he===!0&&(un=ze(Q,q,Y));let Si=!1,$e=!1,ss=!1,ge=un.getUniforms(),bn=Ht.uniforms;if(L.useProgram(un.program)&&(Si=!0,$e=!0,ss=!0),Q.id!==R&&(R=Q.id,$e=!0),Si||S!==P){L.buffers.depth.getReversed()?(_t.copy(P.projectionMatrix),au(_t),cu(_t),ge.setValue(B,"projectionMatrix",_t)):ge.setValue(B,"projectionMatrix",P.projectionMatrix),ge.setValue(B,"viewMatrix",P.matrixWorldInverse);let Wn=ge.map.cameraPosition;Wn!==void 0&&Wn.setValue(B,Wt.setFromMatrixPosition(P.matrixWorld)),N.logarithmicDepthBuffer&&ge.setValue(B,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&ge.setValue(B,"isOrthographic",P.isOrthographicCamera===!0),S!==P&&(S=P,$e=!0,ss=!0)}if(Y.isSkinnedMesh){ge.setOptional(B,Y,"bindMatrix"),ge.setOptional(B,Y,"bindMatrixInverse");let nn=Y.skeleton;nn&&(nn.boneTexture===null&&nn.computeBoneTexture(),ge.setValue(B,"boneTexture",nn.boneTexture,y))}Y.isBatchedMesh&&(ge.setOptional(B,Y,"batchingTexture"),ge.setValue(B,"batchingTexture",Y._matricesTexture,y),ge.setOptional(B,Y,"batchingIdTexture"),ge.setValue(B,"batchingIdTexture",Y._indirectTexture,y),ge.setOptional(B,Y,"batchingColorTexture"),Y._colorsTexture!==null&&ge.setValue(B,"batchingColorTexture",Y._colorsTexture,y));let rs=K.morphAttributes;if((rs.position!==void 0||rs.normal!==void 0||rs.color!==void 0)&&gt.update(Y,K,un),($e||Ht.receiveShadow!==Y.receiveShadow)&&(Ht.receiveShadow=Y.receiveShadow,ge.setValue(B,"receiveShadow",Y.receiveShadow)),Q.isMeshGouraudMaterial&&Q.envMap!==null&&(bn.envMap.value=zt,bn.flipEnvMap.value=zt.isCubeTexture&&zt.isRenderTargetTexture===!1?-1:1),Q.isMeshStandardMaterial&&Q.envMap===null&&q.environment!==null&&(bn.envMapIntensity.value=q.environmentIntensity),$e&&(ge.setValue(B,"toneMappingExposure",M.toneMappingExposure),Ht.needsLights&&no(bn,ss),Mt&&Q.fog===!0&&H.refreshFogUniforms(bn,Mt),H.refreshMaterialUniforms(bn,Q,et,dt,m.state.transmissionRenderTarget[P.id]),Gi.upload(B,Ze(Ht),bn,y)),Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(Gi.upload(B,Ze(Ht),bn,y),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&ge.setValue(B,"center",Y.center),ge.setValue(B,"modelViewMatrix",Y.modelViewMatrix),ge.setValue(B,"normalMatrix",Y.normalMatrix),ge.setValue(B,"modelMatrix",Y.matrixWorld),Q.isShaderMaterial||Q.isRawShaderMaterial){let nn=Q.uniformsGroups;for(let Wn=0,Xn=nn.length;Wn<Xn;Wn++){let Sc=nn[Wn];W.update(Sc,un),W.bind(Sc,un)}}return un}function no(P,q){P.ambientLightColor.needsUpdate=q,P.lightProbe.needsUpdate=q,P.directionalLights.needsUpdate=q,P.directionalLightShadows.needsUpdate=q,P.pointLights.needsUpdate=q,P.pointLightShadows.needsUpdate=q,P.spotLights.needsUpdate=q,P.spotLightShadows.needsUpdate=q,P.rectAreaLights.needsUpdate=q,P.hemisphereLights.needsUpdate=q}function ph(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(P,q,K){F.get(P.texture).__webglTexture=q,F.get(P.depthTexture).__webglTexture=K;let Q=F.get(P);Q.__hasExternalTextures=!0,Q.__autoAllocateDepthBuffer=K===void 0,Q.__autoAllocateDepthBuffer||pt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,q){let K=F.get(P);K.__webglFramebuffer=q,K.__useDefaultFramebuffer=q===void 0},this.setRenderTarget=function(P,q=0,K=0){V=P,C=q,O=K;let Q=!0,Y=null,Mt=!1,Ct=!1;if(P){let zt=F.get(P);if(zt.__useDefaultFramebuffer!==void 0)L.bindFramebuffer(B.FRAMEBUFFER,null),Q=!1;else if(zt.__webglFramebuffer===void 0)y.setupRenderTarget(P);else if(zt.__hasExternalTextures)y.rebindTextures(P,F.get(P.texture).__webglTexture,F.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){let kt=P.depthTexture;if(zt.__boundDepthTexture!==kt){if(kt!==null&&F.has(kt)&&(P.width!==kt.image.width||P.height!==kt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");y.setupDepthRenderbuffer(P)}}let Jt=P.texture;(Jt.isData3DTexture||Jt.isDataArrayTexture||Jt.isCompressedArrayTexture)&&(Ct=!0);let jt=F.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(jt[q])?Y=jt[q][K]:Y=jt[q],Mt=!0):P.samples>0&&y.useMultisampledRTT(P)===!1?Y=F.get(P).__webglMultisampledFramebuffer:Array.isArray(jt)?Y=jt[K]:Y=jt,U.copy(P.viewport),$.copy(P.scissor),Z=P.scissorTest}else U.copy(Rt).multiplyScalar(et).floor(),$.copy(Gt).multiplyScalar(et).floor(),Z=Kt;if(L.bindFramebuffer(B.FRAMEBUFFER,Y)&&Q&&L.drawBuffers(P,Y),L.viewport(U),L.scissor($),L.setScissorTest(Z),Mt){let zt=F.get(P.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+q,zt.__webglTexture,K)}else if(Ct){let zt=F.get(P.texture),Jt=q||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,zt.__webglTexture,K||0,Jt)}R=-1},this.readRenderTargetPixels=function(P,q,K,Q,Y,Mt,Ct){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Bt=F.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ct!==void 0&&(Bt=Bt[Ct]),Bt){L.bindFramebuffer(B.FRAMEBUFFER,Bt);try{let zt=P.texture,Jt=zt.format,jt=zt.type;if(!N.textureFormatReadable(Jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!N.textureTypeReadable(jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=P.width-Q&&K>=0&&K<=P.height-Y&&B.readPixels(q,K,Q,Y,Lt.convert(Jt),Lt.convert(jt),Mt)}finally{let zt=V!==null?F.get(V).__webglFramebuffer:null;L.bindFramebuffer(B.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(P,q,K,Q,Y,Mt,Ct){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Bt=F.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ct!==void 0&&(Bt=Bt[Ct]),Bt){let zt=P.texture,Jt=zt.format,jt=zt.type;if(!N.textureFormatReadable(Jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!N.textureTypeReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(q>=0&&q<=P.width-Q&&K>=0&&K<=P.height-Y){L.bindFramebuffer(B.FRAMEBUFFER,Bt);let kt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,kt),B.bufferData(B.PIXEL_PACK_BUFFER,Mt.byteLength,B.STREAM_READ),B.readPixels(q,K,Q,Y,Lt.convert(Jt),Lt.convert(jt),0);let oe=V!==null?F.get(V).__webglFramebuffer:null;L.bindFramebuffer(B.FRAMEBUFFER,oe);let de=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await ou(B,de,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,kt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,Mt),B.deleteBuffer(kt),B.deleteSync(de),Mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,q=null,K=0){P.isTexture!==!0&&(us("WebGLRenderer: copyFramebufferToTexture function signature has changed."),q=arguments[0]||null,P=arguments[1]);let Q=Math.pow(2,-K),Y=Math.floor(P.image.width*Q),Mt=Math.floor(P.image.height*Q),Ct=q!==null?q.x:0,Bt=q!==null?q.y:0;y.setTexture2D(P,0),B.copyTexSubImage2D(B.TEXTURE_2D,K,0,0,Ct,Bt,Y,Mt),L.unbindTexture()},this.copyTextureToTexture=function(P,q,K=null,Q=null,Y=0){P.isTexture!==!0&&(us("WebGLRenderer: copyTextureToTexture function signature has changed."),Q=arguments[0]||null,P=arguments[1],q=arguments[2],Y=arguments[3]||0,K=null);let Mt,Ct,Bt,zt,Jt,jt,kt,oe,de,me=P.isCompressedTexture?P.mipmaps[Y]:P.image;K!==null?(Mt=K.max.x-K.min.x,Ct=K.max.y-K.min.y,Bt=K.isBox3?K.max.z-K.min.z:1,zt=K.min.x,Jt=K.min.y,jt=K.isBox3?K.min.z:0):(Mt=me.width,Ct=me.height,Bt=me.depth||1,zt=0,Jt=0,jt=0),Q!==null?(kt=Q.x,oe=Q.y,de=Q.z):(kt=0,oe=0,de=0);let Xe=Lt.convert(q.format),le=Lt.convert(q.type),Ht;q.isData3DTexture?(y.setTexture3D(q,0),Ht=B.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(y.setTexture2DArray(q,0),Ht=B.TEXTURE_2D_ARRAY):(y.setTexture2D(q,0),Ht=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,q.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,q.unpackAlignment);let Tn=B.getParameter(B.UNPACK_ROW_LENGTH),he=B.getParameter(B.UNPACK_IMAGE_HEIGHT),un=B.getParameter(B.UNPACK_SKIP_PIXELS),Si=B.getParameter(B.UNPACK_SKIP_ROWS),$e=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,me.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,me.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,zt),B.pixelStorei(B.UNPACK_SKIP_ROWS,Jt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,jt);let ss=P.isDataArrayTexture||P.isData3DTexture,ge=q.isDataArrayTexture||q.isData3DTexture;if(P.isRenderTargetTexture||P.isDepthTexture){let bn=F.get(P),rs=F.get(q),nn=F.get(bn.__renderTarget),Wn=F.get(rs.__renderTarget);L.bindFramebuffer(B.READ_FRAMEBUFFER,nn.__webglFramebuffer),L.bindFramebuffer(B.DRAW_FRAMEBUFFER,Wn.__webglFramebuffer);for(let Xn=0;Xn<Bt;Xn++)ss&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,F.get(P).__webglTexture,Y,jt+Xn),P.isDepthTexture?(ge&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,F.get(q).__webglTexture,Y,de+Xn),B.blitFramebuffer(zt,Jt,Mt,Ct,kt,oe,Mt,Ct,B.DEPTH_BUFFER_BIT,B.NEAREST)):ge?B.copyTexSubImage3D(Ht,Y,kt,oe,de+Xn,zt,Jt,Mt,Ct):B.copyTexSubImage2D(Ht,Y,kt,oe,de+Xn,zt,Jt,Mt,Ct);L.bindFramebuffer(B.READ_FRAMEBUFFER,null),L.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else ge?P.isDataTexture||P.isData3DTexture?B.texSubImage3D(Ht,Y,kt,oe,de,Mt,Ct,Bt,Xe,le,me.data):q.isCompressedArrayTexture?B.compressedTexSubImage3D(Ht,Y,kt,oe,de,Mt,Ct,Bt,Xe,me.data):B.texSubImage3D(Ht,Y,kt,oe,de,Mt,Ct,Bt,Xe,le,me):P.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,Y,kt,oe,Mt,Ct,Xe,le,me.data):P.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,Y,kt,oe,me.width,me.height,Xe,me.data):B.texSubImage2D(B.TEXTURE_2D,Y,kt,oe,Mt,Ct,Xe,le,me);B.pixelStorei(B.UNPACK_ROW_LENGTH,Tn),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,he),B.pixelStorei(B.UNPACK_SKIP_PIXELS,un),B.pixelStorei(B.UNPACK_SKIP_ROWS,Si),B.pixelStorei(B.UNPACK_SKIP_IMAGES,$e),Y===0&&q.generateMipmaps&&B.generateMipmap(Ht),L.unbindTexture()},this.copyTextureToTexture3D=function(P,q,K=null,Q=null,Y=0){return P.isTexture!==!0&&(us("WebGLRenderer: copyTextureToTexture3D function signature has changed."),K=arguments[0]||null,Q=arguments[1]||null,P=arguments[2],q=arguments[3],Y=arguments[4]||0),us('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,q,K,Q,Y)},this.initRenderTarget=function(P){F.get(P).__webglFramebuffer===void 0&&y.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?y.setTextureCube(P,0):P.isData3DTexture?y.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?y.setTexture2DArray(P,0):y.setTexture2D(P,0),L.unbindTexture()},this.resetState=function(){C=0,O=0,V=null,L.reset(),Xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}};var vs=class extends _n{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Pr=class extends tn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=je,h=je,d,u){super(null,o,a,c,l,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ln=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(o-h)/u;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new bt:new G);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new G,s=[],r=[],o=[],a=new G,c=new ye;for(let f=0;f<=t;f++){let x=f/t;s[f]=this.getTangentAt(x,new G)}r[0]=new G,o[0]=new G;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(Le(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,x))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Le(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let x=1;x<=t;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],f*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Ms=class extends ln{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new bt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*h-f*d+this.aX,l=u*d+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Va=class extends Ms{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function hc(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,d){let u=(o-r)/l-(a-r)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+d)+(c-a)/d;u*=h,f*=h,s(o,a,u,f)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var ar=new G,Uo=new hc,No=new hc,Fo=new hc,bs=class extends ln{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new G){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(ar.subVectors(s[0],s[1]).add(s[0]),l=ar);let d=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(ar.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=ar),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,x=Math.pow(l.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(h),f);_<1e-4&&(_=1),x<1e-4&&(x=_),g<1e-4&&(g=_),Uo.initNonuniformCatmullRom(l.x,d.x,u.x,h.x,x,_,g),No.initNonuniformCatmullRom(l.y,d.y,u.y,h.y,x,_,g),Fo.initNonuniformCatmullRom(l.z,d.z,u.z,h.z,x,_,g)}else this.curveType==="catmullrom"&&(Uo.initCatmullRom(l.x,d.x,u.x,h.x,this.tension),No.initCatmullRom(l.y,d.y,u.y,h.y,this.tension),Fo.initCatmullRom(l.z,d.z,u.z,h.z,this.tension));return n.set(Uo.calc(c),No.calc(c),Fo.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new G().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function wl(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function i0(i,t){let e=1-i;return e*e*t}function s0(i,t){return 2*(1-i)*i*t}function r0(i,t){return i*i*t}function ps(i,t,e,n){return i0(i,t)+s0(i,e)+r0(i,n)}function o0(i,t){let e=1-i;return e*e*e*t}function a0(i,t){let e=1-i;return 3*e*e*i*t}function c0(i,t){return 3*(1-i)*i*i*t}function l0(i,t){return i*i*i*t}function ms(i,t,e,n,s){return o0(i,t)+a0(i,e)+c0(i,n)+l0(i,s)}var Ir=class extends ln{constructor(t=new bt,e=new bt,n=new bt,s=new bt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new bt){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ms(t,s.x,r.x,o.x,a.x),ms(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ha=class extends ln{constructor(t=new G,e=new G,n=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new G){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ms(t,s.x,r.x,o.x,a.x),ms(t,s.y,r.y,o.y,a.y),ms(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Lr=class extends ln{constructor(t=new bt,e=new bt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new bt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new bt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ga=class extends ln{constructor(t=new G,e=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new G){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new G){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Dr=class extends ln{constructor(t=new bt,e=new bt,n=new bt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new bt){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ps(t,s.x,r.x,o.x),ps(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ur=class extends ln{constructor(t=new G,e=new G,n=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new G){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ps(t,s.x,r.x,o.x),ps(t,s.y,r.y,o.y),ps(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Nr=class extends ln{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new bt){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return n.set(wl(a,c.x,l.x,h.x,d.x),wl(a,c.y,l.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new bt().fromArray(s))}return this}},Fr=Object.freeze({__proto__:null,ArcCurve:Va,CatmullRomCurve3:bs,CubicBezierCurve:Ir,CubicBezierCurve3:Ha,EllipseCurve:Ms,LineCurve:Lr,LineCurve3:Ga,QuadraticBezierCurve:Dr,QuadraticBezierCurve3:Ur,SplineCurve:Nr}),Wa=class extends ln{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fr[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Fr[s.type]().fromJSON(s))}return this}},Or=class extends Wa{constructor(t){super(),this.type="Path",this.currentPoint=new bt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Lr(this.currentPoint.clone(),new bt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Dr(this.currentPoint.clone(),new bt(t,e),new bt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Ir(this.currentPoint.clone(),new bt(t,e),new bt(n,s),new bt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Nr(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new Ms(t,e,n,s,r,o,a,c);if(this.curves.length>0){let d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Br=class i extends He{constructor(t=[new bt(0,-.5),new bt(.5,0),new bt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Le(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,d=new G,u=new bt,f=new G,x=new G,_=new G,g=0,m=0;for(let b=0;b<=t.length-1;b++)switch(b){case 0:g=t[b+1].x-t[b].x,m=t[b+1].y-t[b].y,f.x=m*1,f.y=-g,f.z=m*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:g=t[b+1].x-t[b].x,m=t[b+1].y-t[b].y,f.x=m*1,f.y=-g,f.z=m*0,x.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(x)}for(let b=0;b<=e;b++){let v=n+b*h*s,M=Math.sin(v),E=Math.cos(v);for(let C=0;C<=t.length-1;C++){d.x=t[C].x*M,d.y=t[C].y,d.z=t[C].x*E,o.push(d.x,d.y,d.z),u.x=b/e,u.y=C/(t.length-1),a.push(u.x,u.y);let O=c[3*C+0]*M,V=c[3*C+1],R=c[3*C+0]*E;l.push(O,V,R)}}for(let b=0;b<e;b++)for(let v=0;v<t.length-1;v++){let M=v+b*t.length,E=M,C=M+t.length,O=M+t.length+1,V=M+1;r.push(E,C,V),r.push(O,V,C)}this.setIndex(r),this.setAttribute("position",new be(o,3)),this.setAttribute("uv",new be(a,2)),this.setAttribute("normal",new be(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var Ss=class extends Or{constructor(t){super(t),this.uuid=ts(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Or().fromJSON(s))}return this}},h0={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=$l(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l,h,d,u,f;if(n&&(r=m0(i,t,r,e)),i.length>80*e){a=l=i[0],c=h=i[1];for(let x=e;x<s;x+=e)d=i[x],u=i[x+1],d<a&&(a=d),u<c&&(c=u),d>l&&(l=d),u>h&&(h=u);f=Math.max(l-a,h-c),f=f!==0?32767/f:0}return ws(r,o,e,a,c,f,0),o}};function $l(i,t,e,n,s){let r,o;if(s===E0(i,t,e,n)>0)for(r=t;r<e;r+=n)o=Al(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=Al(r,i[r],i[r+1],o);return o&&qr(o,o.next)&&(Es(o),o=o.next),o}function vi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(qr(e,e.next)||ve(e.prev,e,e.next)===0)){if(Es(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ws(i,t,e,n,s,r,o){if(!i)return;!o&&r&&v0(i,n,s,r);let a=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,r?d0(i,n,s,r):u0(i)){t.push(c.i/e|0),t.push(i.i/e|0),t.push(l.i/e|0),Es(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=f0(vi(i),t,e),ws(i,t,e,n,s,r,2)):o===2&&p0(i,t,e,n,s,r):ws(vi(i),t,e,n,s,r,1);break}}}function u0(i){let t=i.prev,e=i,n=i.next;if(ve(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=s<r?s<o?s:o:r<o?r:o,d=a<c?a<l?a:l:c<l?c:l,u=s>r?s>o?s:o:r>o?r:o,f=a>c?a>l?a:l:c>l?c:l,x=n.next;for(;x!==t;){if(x.x>=h&&x.x<=u&&x.y>=d&&x.y<=f&&zi(s,a,r,c,o,l,x.x,x.y)&&ve(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function d0(i,t,e,n){let s=i.prev,r=i,o=i.next;if(ve(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,d=r.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,x=h<d?h<u?h:u:d<u?d:u,_=a>c?a>l?a:l:c>l?c:l,g=h>d?h>u?h:u:d>u?d:u,m=Xa(f,x,t,e,n),b=Xa(_,g,t,e,n),v=i.prevZ,M=i.nextZ;for(;v&&v.z>=m&&M&&M.z<=b;){if(v.x>=f&&v.x<=_&&v.y>=x&&v.y<=g&&v!==s&&v!==o&&zi(a,h,c,d,l,u,v.x,v.y)&&ve(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=f&&M.x<=_&&M.y>=x&&M.y<=g&&M!==s&&M!==o&&zi(a,h,c,d,l,u,M.x,M.y)&&ve(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=m;){if(v.x>=f&&v.x<=_&&v.y>=x&&v.y<=g&&v!==s&&v!==o&&zi(a,h,c,d,l,u,v.x,v.y)&&ve(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=b;){if(M.x>=f&&M.x<=_&&M.y>=x&&M.y<=g&&M!==s&&M!==o&&zi(a,h,c,d,l,u,M.x,M.y)&&ve(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function f0(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!qr(s,r)&&Jl(s,n,n.next,r)&&As(s,r)&&As(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Es(n),Es(n.next),n=i=r),n=n.next}while(n!==i);return vi(n)}function p0(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&S0(o,a)){let c=Kl(o,a);o=vi(o,o.next),c=vi(c,c.next),ws(o,t,e,n,s,r,0),ws(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function m0(i,t,e,n){let s=[],r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=$l(i,a,c,n,!1),l===l.next&&(l.steiner=!0),s.push(b0(l));for(s.sort(g0),r=0;r<s.length;r++)e=x0(s[r],e);return e}function g0(i,t){return i.x-t.x}function x0(i,t){let e=_0(i,t);if(!e)return t;let n=Kl(e,i);return vi(n,n.next),vi(e,e.next)}function _0(i,t){let e=t,n=-1/0,s,r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let u=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=r&&u>n&&(n=u,s=e.x<e.next.x?e:e.next,u===r))return s}e=e.next}while(e!==t);if(!s)return null;let a=s,c=s.x,l=s.y,h=1/0,d;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&zi(o<l?r:n,o,c,l,o<l?n:r,o,e.x,e.y)&&(d=Math.abs(o-e.y)/(r-e.x),As(e,i)&&(d<h||d===h&&(e.x>s.x||e.x===s.x&&y0(s,e)))&&(s=e,h=d)),e=e.next;while(e!==a);return s}function y0(i,t){return ve(i.prev,i,t.prev)<0&&ve(t.next,i,i.next)<0}function v0(i,t,e,n){let s=i;do s.z===0&&(s.z=Xa(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,M0(s)}function M0(i){let t,e,n,s,r,o,a,c,l=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<l&&(a++,n=n.nextZ,!!n);t++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,l*=2}while(o>1);return i}function Xa(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function b0(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function zi(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function S0(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!w0(i,t)&&(As(i,t)&&As(t,i)&&A0(i,t)&&(ve(i.prev,i,t.prev)||ve(i,t.prev,t))||qr(i,t)&&ve(i.prev,i,i.next)>0&&ve(t.prev,t,t.next)>0)}function ve(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function qr(i,t){return i.x===t.x&&i.y===t.y}function Jl(i,t,e,n){let s=lr(ve(i,t,e)),r=lr(ve(i,t,n)),o=lr(ve(e,n,i)),a=lr(ve(e,n,t));return!!(s!==r&&o!==a||s===0&&cr(i,e,t)||r===0&&cr(i,n,t)||o===0&&cr(e,i,n)||a===0&&cr(e,t,n))}function cr(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function lr(i){return i>0?1:i<0?-1:0}function w0(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Jl(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function As(i,t){return ve(i.prev,i,i.next)<0?ve(i,t,i.next)>=0&&ve(i,i.prev,t)>=0:ve(i,t,i.prev)<0||ve(i,i.next,t)<0}function A0(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Kl(i,t){let e=new qa(i.i,i.x,i.y),n=new qa(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Al(i,t,e,n){let s=new qa(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Es(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function qa(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function E0(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var gs=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];El(t),Tl(n,t);let o=t.length;e.forEach(El);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,Tl(n,e[c]);let a=h0.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function El(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Tl(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var zr=class i extends He{constructor(t=new Ss([new bt(.5,.5),new bt(-.5,.5),new bt(-.5,-.5),new bt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new be(s,3)),this.setAttribute("uv",new be(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,x=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:T0,v,M=!1,E,C,O,V;m&&(v=m.getSpacedPoints(h),M=!0,u=!1,E=m.computeFrenetFrames(h,!1),C=new G,O=new G,V=new G),u||(g=0,f=0,x=0,_=0);let R=a.extractPoints(l),S=R.shape,U=R.holes;if(!gs.isClockWise(S)){S=S.reverse();for(let ct=0,mt=U.length;ct<mt;ct++){let B=U[ct];gs.isClockWise(B)&&(U[ct]=B.reverse())}}let Z=gs.triangulateShape(S,U),J=S;for(let ct=0,mt=U.length;ct<mt;ct++){let B=U[ct];S=S.concat(B)}function j(ct,mt,B){return mt||console.error("THREE.ExtrudeGeometry: vec does not exist"),ct.clone().addScaledVector(mt,B)}let tt=S.length,dt=Z.length;function et(ct,mt,B){let It,pt,N,L=ct.x-mt.x,D=ct.y-mt.y,F=B.x-ct.x,y=B.y-ct.y,p=L*L+D*D,w=L*y-D*F;if(Math.abs(w)>Number.EPSILON){let T=Math.sqrt(p),A=Math.sqrt(F*F+y*y),I=mt.x-D/T,k=mt.y+L/T,H=B.x-y/A,z=B.y+F/A,st=((H-I)*y-(z-k)*F)/(L*y-D*F);It=I+L*st-ct.x,pt=k+D*st-ct.y;let X=It*It+pt*pt;if(X<=2)return new bt(It,pt);N=Math.sqrt(X/2)}else{let T=!1;L>Number.EPSILON?F>Number.EPSILON&&(T=!0):L<-Number.EPSILON?F<-Number.EPSILON&&(T=!0):Math.sign(D)===Math.sign(y)&&(T=!0),T?(It=-D,pt=L,N=Math.sqrt(p)):(It=L,pt=D,N=Math.sqrt(p/2))}return new bt(It/N,pt/N)}let xt=[];for(let ct=0,mt=J.length,B=mt-1,It=ct+1;ct<mt;ct++,B++,It++)B===mt&&(B=0),It===mt&&(It=0),xt[ct]=et(J[ct],J[B],J[It]);let St=[],Rt,Gt=xt.concat();for(let ct=0,mt=U.length;ct<mt;ct++){let B=U[ct];Rt=[];for(let It=0,pt=B.length,N=pt-1,L=It+1;It<pt;It++,N++,L++)N===pt&&(N=0),L===pt&&(L=0),Rt[It]=et(B[It],B[N],B[L]);St.push(Rt),Gt=Gt.concat(Rt)}for(let ct=0;ct<g;ct++){let mt=ct/g,B=f*Math.cos(mt*Math.PI/2),It=x*Math.sin(mt*Math.PI/2)+_;for(let pt=0,N=J.length;pt<N;pt++){let L=j(J[pt],xt[pt],It);_t(L.x,L.y,-B)}for(let pt=0,N=U.length;pt<N;pt++){let L=U[pt];Rt=St[pt];for(let D=0,F=L.length;D<F;D++){let y=j(L[D],Rt[D],It);_t(y.x,y.y,-B)}}}let Kt=x+_;for(let ct=0;ct<tt;ct++){let mt=u?j(S[ct],Gt[ct],Kt):S[ct];M?(O.copy(E.normals[0]).multiplyScalar(mt.x),C.copy(E.binormals[0]).multiplyScalar(mt.y),V.copy(v[0]).add(O).add(C),_t(V.x,V.y,V.z)):_t(mt.x,mt.y,0)}for(let ct=1;ct<=h;ct++)for(let mt=0;mt<tt;mt++){let B=u?j(S[mt],Gt[mt],Kt):S[mt];M?(O.copy(E.normals[ct]).multiplyScalar(B.x),C.copy(E.binormals[ct]).multiplyScalar(B.y),V.copy(v[ct]).add(O).add(C),_t(V.x,V.y,V.z)):_t(B.x,B.y,d/h*ct)}for(let ct=g-1;ct>=0;ct--){let mt=ct/g,B=f*Math.cos(mt*Math.PI/2),It=x*Math.sin(mt*Math.PI/2)+_;for(let pt=0,N=J.length;pt<N;pt++){let L=j(J[pt],xt[pt],It);_t(L.x,L.y,d+B)}for(let pt=0,N=U.length;pt<N;pt++){let L=U[pt];Rt=St[pt];for(let D=0,F=L.length;D<F;D++){let y=j(L[D],Rt[D],It);M?_t(y.x,y.y+v[h-1].y,v[h-1].x+B):_t(y.x,y.y,d+B)}}}rt(),ht();function rt(){let ct=s.length/3;if(u){let mt=0,B=tt*mt;for(let It=0;It<dt;It++){let pt=Z[It];Vt(pt[2]+B,pt[1]+B,pt[0]+B)}mt=h+g*2,B=tt*mt;for(let It=0;It<dt;It++){let pt=Z[It];Vt(pt[0]+B,pt[1]+B,pt[2]+B)}}else{for(let mt=0;mt<dt;mt++){let B=Z[mt];Vt(B[2],B[1],B[0])}for(let mt=0;mt<dt;mt++){let B=Z[mt];Vt(B[0]+tt*h,B[1]+tt*h,B[2]+tt*h)}}n.addGroup(ct,s.length/3-ct,0)}function ht(){let ct=s.length/3,mt=0;Tt(J,mt),mt+=J.length;for(let B=0,It=U.length;B<It;B++){let pt=U[B];Tt(pt,mt),mt+=pt.length}n.addGroup(ct,s.length/3-ct,1)}function Tt(ct,mt){let B=ct.length;for(;--B>=0;){let It=B,pt=B-1;pt<0&&(pt=ct.length-1);for(let N=0,L=h+g*2;N<L;N++){let D=tt*N,F=tt*(N+1),y=mt+It+D,p=mt+pt+D,w=mt+pt+F,T=mt+It+F;Wt(y,p,w,T)}}}function _t(ct,mt,B){c.push(ct),c.push(mt),c.push(B)}function Vt(ct,mt,B){Ft(ct),Ft(mt),Ft(B);let It=s.length/3,pt=b.generateTopUV(n,s,It-3,It-2,It-1);$t(pt[0]),$t(pt[1]),$t(pt[2])}function Wt(ct,mt,B,It){Ft(ct),Ft(mt),Ft(It),Ft(mt),Ft(B),Ft(It);let pt=s.length/3,N=b.generateSideWallUV(n,s,pt-6,pt-3,pt-2,pt-1);$t(N[0]),$t(N[1]),$t(N[3]),$t(N[1]),$t(N[2]),$t(N[3])}function Ft(ct){s.push(c[ct*3+0]),s.push(c[ct*3+1]),s.push(c[ct*3+2])}function $t(ct){r.push(ct.x),r.push(ct.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return R0(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Fr[s.type]().fromJSON(s)),new i(n,t.options)}},T0={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new bt(r,o),new bt(a,c),new bt(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],d=t[n*3+2],u=t[s*3],f=t[s*3+1],x=t[s*3+2],_=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new bt(o,1-c),new bt(l,1-d),new bt(u,1-x),new bt(_,1-m)]:[new bt(a,1-c),new bt(h,1-d),new bt(f,1-x),new bt(g,1-m)]}};function R0(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var kr=class i extends He{constructor(t=new Ur(new G(-1,-1,0),new G(-1,1,0),new G(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new G,c=new G,l=new bt,h=new G,d=[],u=[],f=[],x=[];_(),this.setIndex(x),this.setAttribute("position",new be(d,3)),this.setAttribute("normal",new be(u,3)),this.setAttribute("uv",new be(f,2));function _(){for(let v=0;v<e;v++)g(v);g(r===!1?e:0),b(),m()}function g(v){h=t.getPointAt(v/e,h);let M=o.normals[v],E=o.binormals[v];for(let C=0;C<=s;C++){let O=C/s*Math.PI*2,V=Math.sin(O),R=-Math.cos(O);c.x=R*M.x+V*E.x,c.y=R*M.y+V*E.y,c.z=R*M.z+V*E.z,c.normalize(),u.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,d.push(a.x,a.y,a.z)}}function m(){for(let v=1;v<=e;v++)for(let M=1;M<=s;M++){let E=(s+1)*(v-1)+(M-1),C=(s+1)*v+(M-1),O=(s+1)*v+M,V=(s+1)*(v-1)+M;x.push(E,C,V),x.push(C,O,V)}}function b(){for(let v=0;v<=e;v++)for(let M=0;M<=s;M++)l.x=v/e,l.y=M/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Fr[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function hr(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function C0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ji=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ya=class extends ji{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Cc,endingEnd:Cc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Pc:r=t,a=2*e-n;break;case Ic:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Pc:o=t,c=2*n-e;break;case Ic:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,x=(n-e)/(s-e),_=x*x,g=_*x,m=-u*g+2*u*_-u*x,b=(1+u)*g+(-1.5-2*u)*_+(-.5+u)*x+1,v=(-1-f)*g+(1.5+f)*_+.5*x,M=f*g-f*_;for(let E=0;E!==a;++E)r[E]=m*o[h+E]+b*o[l+E]+v*o[c+E]+M*o[d+E];return r}},Za=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*d+o[c+u]*h;return r}},$a=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},yn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=hr(e,this.TimeBufferType),this.values=hr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:hr(t.times,Array),values:hr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new $a(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Za(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ya(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case gr:e=this.InterpolantFactoryMethodDiscrete;break;case ba:e=this.InterpolantFactoryMethodLinear;break;case so:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return gr;case this.InterpolantFactoryMethodLinear:return ba;case this.InterpolantFactoryMethodSmooth:return so}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&C0(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===so,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let d=a*n,u=d-n,f=d+n;for(let x=0;x!==n;++x){let _=e[d+x];if(_!==e[u+x]||_!==e[f+x]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let d=a*n,u=o*n;for(let f=0;f!==n;++f)e[u+f]=e[d+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};yn.prototype.TimeBufferType=Float32Array;yn.prototype.ValueBufferType=Float32Array;yn.prototype.DefaultInterpolation=ba;var Mi=class extends yn{constructor(t,e,n){super(t,e,n)}};Mi.prototype.ValueTypeName="bool";Mi.prototype.ValueBufferType=Array;Mi.prototype.DefaultInterpolation=gr;Mi.prototype.InterpolantFactoryMethodLinear=void 0;Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends yn{};Ja.prototype.ValueTypeName="color";var Ka=class extends yn{};Ka.prototype.ValueTypeName="number";var Qa=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)we.slerpFlat(r,0,o,l-a,o,l,c);return r}},Vr=class extends yn{InterpolantFactoryMethodLinear(t){return new Qa(this.times,this.values,this.getValueSize(),t)}};Vr.prototype.ValueTypeName="quaternion";Vr.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends yn{constructor(t,e,n){super(t,e,n)}};bi.prototype.ValueTypeName="string";bi.prototype.ValueBufferType=Array;bi.prototype.DefaultInterpolation=gr;bi.prototype.InterpolantFactoryMethodLinear=void 0;bi.prototype.InterpolantFactoryMethodSmooth=void 0;var ja=class extends yn{};ja.prototype.ValueTypeName="vector";var tc=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let f=l[d],x=l[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return x}return null}}},P0=new tc,ec=class{constructor(t){this.manager=t!==void 0?t:P0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};ec.DEFAULT_MATERIAL_NAME="__DEFAULT";var uc="\\[\\]\\.:\\/",I0=new RegExp("["+uc+"]","g"),dc="[^"+uc+"]",L0="[^"+uc.replace("\\.","")+"]",D0=/((?:WC+[\/:])*)/.source.replace("WC",dc),U0=/(WCOD+)?/.source.replace("WCOD",L0),N0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",dc),F0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",dc),O0=new RegExp("^"+D0+U0+N0+F0+"$"),B0=["material","materials","bones","map"],nc=class{constructor(t,e,n){let s=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(I0,"")}static parseTrackName(t){let e=O0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);B0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=nc;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ig=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var Se=Math.PI/180,it=(i,t,e)=>new G(i,t,e),pc=it(1,0,0),z0=it(0,1,0),Yr=it(0,0,1),ii=(i,t)=>new we().setFromAxisAngle(i,t*Se),Ge=i=>ii(pc,i),Ue=i=>ii(z0,i),vn=i=>ii(Yr,i),ae=(...i)=>i.reduce((t,e)=>t.clone().multiply(e)),Ut=(i,t)=>t.clone().applyQuaternion(i),fe=i=>i.isVector3?i.clone():it(i[0],i[1],i[2]),Zt=(i,t,e)=>{let n=Math.min(1,Math.max(0,(i-t)/(e-t)));return n*n*(3-2*n)},k0=new ye;function en(i,t){let e=i.clone().normalize(),n=e.clone().cross(t).normalize(),s=n.clone().cross(e);return new we().setFromRotationMatrix(k0.makeBasis(e,s,n))}var Qt=["L","R"],V0={L:1,R:-1},Zr=class{constructor(t){this.names=t.names,this.n=t.names.length,this.i=Object.fromEntries(t.names.map((e,n)=>[e,n])),this.parent=t.parents,this.rest=t.bones.map(e=>it(...e)),this.pos=this.rest.map(e=>e.clone()),this.q=this.rest.map(()=>new we),this.scale=this.rest.map(()=>null),this.hipMid=this.r("thighB.L").clone().add(this.r("thighB.R")).multiplyScalar(.5),this.S={},Qt.forEach((e,n)=>{let s=m=>this.r(m+"."+e),r=this.S[e]={m:V0[e]};r.lt=s("thighB").distanceTo(s("shin")),r.ls=s("shin").distanceTo(s("foot")),r.lu=s("uarmB").distanceTo(s("farmA")),r.lf=s("farmA").distanceTo(s("hand")),r.toeYaw=Math.atan2(s("toe").x-s("foot").x,s("toe").z-s("foot").z)/Se;let o=s("toe");r.ball=it(o.x,0,o.z);let a=s("shin").sub(s("thighB")).normalize(),c=s("foot").sub(s("shin")).normalize();r.thighB=en(a,pc),r.shinB=en(c,pc);let l=s("farmA").sub(s("uarmB")).normalize(),h=s("hand").sub(s("farmA")).normalize(),d=l.clone().cross(h).normalize();r.uB=en(l,d),r.fB=en(h,d),r.ud=l,r.td=a,r.fd=h;let u=s("hand"),f=s("f31").add(s("f41")).multiplyScalar(.5),x=f.clone().sub(u).normalize(),_=s("f21").sub(s("f51"));_.addScaledVector(x,-_.dot(x)).normalize();let g=x.clone().cross(_).multiplyScalar(r.m);r.D=x,r.N=g,r.K=_,r.hB=en(x,g),r.grip=f.clone().sub(u).addScaledVector(g,.03).addScaledVector(x,-.004),r.palm=f.clone().sub(u).multiplyScalar(.72).addScaledVector(g,.017),r.wrist=it(0,0,0),r.fing=[];for(let m=1;m<6;m++)for(let b=1;b<4;b++){let v=s(`f${m}${b}`),E=(b<3?s(`f${m}${b+1}`):it(...t.tips[n*5+m-1])).sub(v).normalize();r.fing.push({i:this.i[`f${m}${b}.${e}`],f:m,k:b,d:E,l:it(E.dot(x),E.dot(g),E.dot(_))})}}),this.mat=new Float32Array(this.n*12)}r(t){return this.rest[this.i[t]].clone()}set(t,e,n){let s=this.i[t];this.pos[s].copy(e),this.q[s].copy(n)}child(t,e){let n=this.i[t],s=this.parent[n],r=this.rest[n].clone().sub(this.rest[s]);return this.scale[s]&&r.multiply(this.scale[s]),this.pos[n].copy(r.applyQuaternion(this.q[s]).add(this.pos[s])),this.q[n].copy(e),this.pos[n]}at(t){return this.pos[this.i[t]].clone()}Q(t){return this.q[this.i[t]].clone()}torso(t){let e=ae(Ue(t.y||0),Ge(t.p||0),vn(t.r||0));this.set("pelvis",Ut(e,this.r("pelvis").sub(this.hipMid)).add(fe(t.H)),e);let n=t.sd||[.3,.37,.33],s=t.sf||0,r=t.sl||0,o=t.st||0,a=e;["spine1","spine2","chest"].forEach((d,u)=>{let f=t.sv?t.sv[u]:s*n[u];a=ae(a,Ge(f),vn(r*n[u]),Ue(o*[.1,.4,.5][u])),this.child(d,a)});let c=1+(t.br||0)*.022;this.scale[this.i.chest]=it(1+(c-1)*.5,1,c),this.scale[this.i.spine2]=it(1+(c-1)*.4,1,1+(c-1)*.7);let l=ae(a,Ge((t.nf||0)*.5),vn((t.nl||0)*.5),Ue((t.nt||0)*.4)),h=ae(l,Ge((t.nf||0)*.5),vn((t.nl||0)*.5),Ue((t.nt||0)*.6));t.hq&&(h.slerp(t.hq,t.hw),l.slerp(a.clone().slerp(h,.5),t.hw)),this.child("neck",l),this.child("head",h)}leg(t,e,n){let s=this.S[t],r=s.m,o=this.Q("pelvis"),a=r*(e.to??8)+(e.yaw||0),c=ae(Ue(a),Ge(e.pitch||0),vn(e.roll||0)),l=Ue(-s.toeYaw),h=ae(c,l),d=ae(Ue(a),Ge((e.pitch||0)+(e.hl||0)),vn(e.roll||0),l),u,f,x=this.r("toe."+t).sub(this.r("foot."+t));e.ank?(u=fe(e.p),f=u.clone().add(Ut(d,x))):(f=fe(e.p).add(Ut(h,this.r("toe."+t).sub(s.ball))),u=f.clone().sub(Ut(d,x)));let _=Ut(Ue(a),Yr),g=Ut(o,Yr);this.legTo(t,u,d,h,e.k?fe(e.k):e.lying?g:_,e)}legTo(t,e,n,s,r,o){let a=this.S[t],c=a.m,l=this.Q("pelvis"),h=this.pos[this.i.pelvis].clone().add(Ut(l,this.r("thighB."+t).sub(this.r("pelvis")))),{mid:d,h:u,err:f}=Ql(h,e,a.lt,a.ls,r,o.ko?o.ko*c:0);a.legErr=f;let x=d;a.ankTarget=e;let _=x.clone().sub(h).normalize(),g=e.clone().sub(x).normalize(),m=ae(en(_,u),a.thighB.clone().invert()),b=ae(en(g,u),a.shinB.clone().invert());o.rel!==void 0&&(n.copy(ae(b,Ue(o.turn||0),Ge(o.rel))),s.copy(n));let v=ae(new we().setFromUnitVectors(Ut(l,a.td),_),l);this.child("thighA."+t,v.clone().slerp(m,.5)),this.set("thighB."+t,h,m),this.set("shin."+t,x,b),this.set("foot."+t,x.clone().addScaledVector(g,a.ls),n),this.child("toe."+t,ae(s,Ge(o.tc||0)))}arm(t,e){let n=this.S[t],s=n.m,r=this.Q("chest"),o=r.clone().invert(),a=u=>{let f=Math.max(0,Math.asin(Math.max(-1,Math.min(1,u.y)))/Se+60),x=Math.min(1,Math.hypot(u.x,u.y)+0),_=Math.pow(Math.min(1,f/150),1.6),g=_*34+(e.cu||0),m=Math.max(-1,u.z)*9*(1-.5*_)+(e.cf||0),b=ae(r,Ue(-s*m),vn(s*g));return this.child("clav."+t,b),this.child("uarmA."+t,b).clone()},c,l,h,d;if(e.fk){let u=e.f||0,f=e.a||0,x=e.e||0,_=ae(Ge(-u),vn(s*f),Ue(-s*(e.r||0))),g=Ut(_,it(0,-1,0));c=a(g);let m=Ut(_,it(0,-Math.cos(x*Se),Math.sin(x*Se))),b=Ut(r,g),v=Ut(r,m),M=Ut(ae(ii(m,s*(e.t||0)),_),it(-s,0,0)),E=c.clone().addScaledVector(b,n.lu);l=E.clone().addScaledVector(v,n.lf),h=this.handQ(n,v,Ut(r,M),e.wf||0),d=Ut(r,Ut(_,it(0,-Math.sin((x||0)*Se/2)-.001,-1))),n.fkElbow=E}else{h=this.handQ(n,fe(e.d),fe(e.n),0),l=fe(e.p).sub(Ut(h,n[e.ref||"grip"]));let u=a(it(0,-1,0));c=a(Ut(o,l.clone().sub(u).normalize())),c=a(Ut(o,l.clone().sub(c).normalize())),d=fe(e.e||[s*.3,-.3,-1])}this.armTo(t,c,l,h,d),this.fingers(n,h,e)}armTo(t,e,n,s,r){let o=this.S[t],a=o.m,c=this.Q("chest"),{mid:l,h,err:d}=Ql(e,n,o.lu,o.lf,r.clone(),0);o.armErr=d,o.hinge=h;let u=l.clone().sub(e).normalize(),f=n.clone().sub(l).normalize(),x=ae(en(u,h),o.uB.clone().invert()),_=ae(en(f,h),o.fB.clone().invert()),g=this.Q("clav."+t),m=ae(new we().setFromUnitVectors(Ut(c,o.ud),u),c),b=ae(new we().setFromUnitVectors(Ut(g,o.ud),u),g);m.slerp(b,.5),this.set("uarmA."+t,e,m.slerp(x,.55)),this.set("uarmB."+t,e,x);let v=ae(_.clone().invert(),s),M=o.fd,E=2*Math.atan2(it(v.x,v.y,v.z).dot(M),v.w)/Se;E=(E+540)%360-180,o.twist=E*a,this.set("farmA."+t,l,ae(_,ii(M,E*.22))),this.set("farmB."+t,l,ae(_,ii(M,E*.68)));let C=l.clone().addScaledVector(f,o.lf);this.set("hand."+t,C,s),o.wristBend=f.angleTo(Ut(s,o.D))/Se,o.elbow=u.angleTo(f)/Se}handQ(t,e,n,s){let r=e.clone().normalize(),o=n.clone();o.addScaledVector(r,-o.dot(r)).normalize();let a=ae(en(r,o),t.hB.clone().invert());return s?ae(ii(Ut(a,r.clone().cross(o)),s),a):a}fingers(t,e,n){let s=n.g||{relax:1};for(let r of t.fing){let o=it(0,0,0),a=0;for(let h in s){let d=G0[h](r);o.addScaledVector(d.normalize(),s[h]),a+=s[h]}o.normalize();let c=t.D.clone().multiplyScalar(o.x).addScaledVector(t.N,o.y).addScaledVector(t.K,o.z).normalize(),l=ae(e,new we().setFromUnitVectors(r.d,c));this.child(this.names[r.i],l)}}pose(t){this.torso(t);for(let e of Qt)this.leg(e,t.F[e],t),this.arm(e,t.A[e]);if(t.B){let e=fe(t.B.a),n=fe(t.B.u);this.bq=en(e,n),this.bp=fe(t.B.p)}else this.bq=null;this.holds={};for(let e of Qt)this.holds[e]=t.B&&t.A[e].g&&t.A[e].g.grip>.5&&!t.A[e].ref?1:0;return this}state(){let t={};for(let n of["spine1","spine2","chest","neck","head","clav.L","clav.R"]){let s=this.i[n];t[n]=this.q[this.parent[s]].clone().invert().multiply(this.q[s])}let e={p:this.at("pelvis"),q:this.Q("pelvis"),loc:t,sc:[this.scale[this.i.spine2].clone(),this.scale[this.i.chest].clone()],F:{},A:{},B:this.bq?{p:this.bp.clone(),q:this.bq.clone()}:null};for(let n of Qt){let s=this.S[n],r=this.at("uarmB."+n),o=this.at("hand."+n),a=this.Q("hand."+n),c=o.clone().sub(r).normalize(),l=a.clone().invert();e.F[n]={a:this.at("foot."+n),f:this.Q("foot."+n),t:this.Q("toe."+n),k:Ut(this.Q("shin."+n),Yr),n:this.at("shin."+n)};let h=e.A[n]={w:o,q:a,d:c.clone(),e:c.cross(s.hinge).normalize(),g:s.fing.map(u=>l.clone().multiply(this.q[u.i])),h:this.holds?this.holds[n]:0},d=this.Q("chest").invert();if(h.c=Ut(d,o.clone().sub(this.at("chest"))),h.cq=d.clone().multiply(a),h.ce=Ut(d,h.e),h.cd=Ut(d,h.d),e.B&&h.h){let u=e.B.q.clone().invert();h.bp=Ut(u,o.clone().sub(e.B.p)),h.bq=u.multiply(a)}}return e}mix(t,e,n,s={}){let r=(_,g,m)=>_.clone().lerp(g,m),o=(_,g,m)=>_.clone().slerp(g,m),a=o(t.q,e.q,n),c=r(t.p,e.p,n),l={};if(s.kneel){let _=t.F.L.n.clone().add(t.F.R.n).multiplyScalar(.5),g=e.F.L.n.clone().add(e.F.R.n).multiplyScalar(.5),m=t.p.clone().sub(_),b=e.p.clone().sub(g),v=m.length()+(b.length()-m.length())*n,M=new we().setFromUnitVectors(m.clone().normalize(),b.normalize());c.copy(m.normalize().applyQuaternion(new we().slerp(M,n)).multiplyScalar(v)).add(r(_,g,n))}for(let _ of Qt){let g=t.F[_],m=e.F[_],b=s.f?s.f[_]:n,v=Math.min(1,Math.hypot(g.a.x-m.a.x,g.a.z-m.a.z)/.12),M=l[_]=r(g.a,m.a,b);M.y+=(s.lift??.05)*v*Math.sin(Math.PI*b)}let h=Math.sin(Math.PI*n),d=1e-4+.016*h,u=_=>_>30*d?_:d*Math.log(1+Math.exp(_/d));for(let _=0;_<2;_++)for(let g of Qt){let m=this.S[g],b=c.clone().add(Ut(a,this.r("thighB."+g).sub(this.r("pelvis")))),v=b.clone().sub(l[g]),M=(m.lt+m.ls)*(.9992-.022*h),E=Math.hypot(v.x,v.z),C=v.y-Math.sqrt(M*M-Math.min(E,M*.9)**2);(h>.001||C>0)&&(c.y-=u(C))}this.set("pelvis",c,a);for(let[_,g]of[["spine2",0],["chest",1]])this.scale[this.i[_]]=r(t.sc[g],e.sc[g],n);let f=_=>this.child(_,this.Q(this.names[this.parent[this.i[_]]]).multiply(o(t.loc[_],e.loc[_],n)));["spine1","spine2","chest","neck","head","clav.L","clav.R"].forEach(f);let x=s.b??n;if(t.B&&e.B)this.bp=r(t.B.p,e.B.p,x),s.arc&&this.bp.add(it(0,0,s.arc*Math.sin(Math.PI*x))),this.bq=o(t.B.q,e.B.q,x);else{let _=t.B||e.B;this.bp=_&&_.p.clone(),this.bq=_?_.q.clone():null}if(this.bq){let _=0,g=it(0,0,0);for(let m of Qt){let b=t.A[m],v=e.A[m],M=s.a?s.a[m]??s.a:n;if(!b.bp||!v.bp)continue;_++;let E=Ut(this.bq,r(b.bp,v.bp,M)).add(this.bp).sub(this.child("uarmA."+m,this.Q("clav."+m))),C=(this.S[m].lu+this.S[m].lf)*.9985,O=E.length();O>C&&g.addScaledVector(E,C/O-1)}_&&this.bp.addScaledVector(g,1/_)}this.holds={};for(let _ of Qt){let g=t.F[_],m=e.F[_],b=s.f?s.f[_]:n;this.legTo(_,l[_],o(g.f,m.f,b),o(g.t,m.t,b),r(g.k,m.k,b),{});let v=t.A[_],M=e.A[_],E=s.a?s.a[_]??s.a:n,C,O,V=v.e,R=M.e,S=v.d,U=M.d;if(v.bp&&M.bp)C=Ut(this.bq,r(v.bp,M.bp,E)).add(this.bp),O=this.bq.clone().multiply(o(v.bq,M.bq,E)),this.holds[_]=1;else{let J=this.Q("chest"),j=this.at("chest"),tt=Zt(Math.min(v.w.y,M.w.y),.1,.2)*Zt(v.w.distanceTo(M.w),.03,.14),dt=(xt,St)=>r(xt,Ut(J,St),tt);C=r(v.w,M.w,E).lerp(Ut(J,r(v.c,M.c,E)).add(j),tt),O=o(v.q,M.q,E).slerp(J.clone().multiply(o(v.cq,M.cq,E)),tt),V=dt(v.e,v.ce),R=dt(M.e,M.ce),S=dt(v.d,v.cd),U=dt(M.d,M.cd);let et=Math.min(1,v.w.distanceTo(M.w)/.35);C.add(Ut(a,it(this.S[_].m*.07*(s.out??1),0,.05)).multiplyScalar(et*Math.sin(Math.PI*E))),C.y=Math.max(C.y,Math.min(v.w.y,M.w.y,.12)),this.holds[_]=E<.001?v.h:E>.999?M.h:0}let $=this.child("uarmA."+_,this.Q("clav."+_)).clone();{let J=C.clone().sub($),j=J.length(),tt=(this.S[_].lu+this.S[_].lf)*.999;j>tt&&!this.holds[_]&&C.addScaledVector(J,tt/j-1)}this.armTo(_,$,C,O,H0(V,S,R,U,C.clone().sub($).normalize(),E,Ut(a,it(this.S[_].m*.7,-.5,-.5))));let Z=this.Q("hand."+_);this.S[_].fing.forEach((J,j)=>this.child(this.names[J.i],Z.clone().multiply(o(v.g[j],M.g[j],E))))}return this}matrices(){let t=this.mat;for(let e=0;e<this.n;e++){let n=this.q[e],{x:s,y:r,z:o,w:a}=n,c=this.scale[e],l=c?c.x:1,h=c?c.y:1,d=c?c.z:1,u=this.rest[e],f=this.pos[e],x=e*12,_=[(1-2*(r*r+o*o))*l,2*(s*r-a*o)*h,2*(s*o+a*r)*d,2*(s*r+a*o)*l,(1-2*(s*s+o*o))*h,2*(r*o-a*s)*d,2*(s*o-a*r)*l,2*(r*o+a*s)*h,(1-2*(s*s+r*r))*d];for(let g=0;g<3;g++)t[x+g*4]=_[g*3],t[x+g*4+1]=_[g*3+1],t[x+g*4+2]=_[g*3+2],t[x+g*4+3]=f.getComponent(g)-_[g*3]*u.x-_[g*3+1]*u.y-_[g*3+2]*u.z}return t}};function H0(i,t,e,n,s,r,o){let a=(u,f,x)=>{let _=Ut(new we().setFromUnitVectors(f.clone().normalize(),x),u);return _.addScaledVector(x,-_.dot(x)).normalize()},c=t.clone().normalize(),l=a(i,c,c),h=a(e,n,c),d=Math.atan2(c.dot(l.clone().cross(h)),l.dot(h));return Math.abs(d)>2.3&&Ut(new we().setFromAxisAngle(c,d/2),l).dot(o)<0&&(d-=Math.sign(d)*2*Math.PI),Ut(new we().setFromAxisAngle(s,d*r),a(l,c,s))}function Ql(i,t,e,n,s,r){let o=t.clone().sub(i),a=o.length(),c=(e+n)*.9995,l=Math.min(Math.max(a,Math.abs(e-n)+.02),c);o.divideScalar(a||1);let h=s.addScaledVector(o,-s.dot(o));h.lengthSq()<1e-8&&(h=it(0,0,1).addScaledVector(o,-o.z)),h.normalize(),r&&h.applyQuaternion(ii(o,-r));let d=(e*e-n*n+l*l)/(2*l),u=Math.sqrt(Math.max(0,e*e-d*d));return{mid:i.clone().addScaledVector(o,d).addScaledVector(h,u),h:h.clone().cross(o).normalize(),err:Math.max(0,a-c)}}var jl=(i,t)=>it(Math.cos(i*Se),Math.sin(i*Se),t),fc=(i,t,e,n)=>s=>s.f===1?it(...n[s.k-1]):jl([i,t,e][s.k-1]+(s.f-3)*2,s.l.z*.35),G0={grip:fc(48,124,178,[[.62,.62,.45],[.7,.72,-.02],[.8,.3,-.5]]),fist:fc(62,150,225,[[.7,.52,.42],[.78,.55,-.15],[.7,.05,-.7]]),flat:i=>i.f===1?it(...[[.62,.16,.76],[.78,.1,.62],[.88,.05,.47]][i.k-1]):jl(i.k===1?2:i.k===2?4:6,i.l.z*.6),relax:fc(22,46,62,[[.7,.4,.56],[.84,.38,.36],[.92,.32,.18]])};function eh(i){let t=new DataView(i),e=t.getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,e))),s=4+e,r=(E,C)=>new C(i,s+n.a[E][0],n.a[E][1]),o=E=>{let C=new Float32Array(E.length);for(let O=0;O<E.length;O++)C[O]=n.lo[O%3]+E[O]/65535*(n.hi[O%3]-n.lo[O%3]);return C},a={pos:o(r("pos",Uint16Array)),ni:r("ni",Uint16Array),nw:r("nw",Uint8Array),ao:r("ao",Uint8Array),d1:r("d1",Int8Array),d2:r("d2",Int8Array),index:r("index",Uint16Array)},c=n.nc,l=n.names,h=l.map(E=>l.indexOf(E.endsWith(".L")?E.slice(0,-1)+"R":E.endsWith(".R")?E.slice(0,-1)+"L":E)),d=[];for(let[E,C,O,V,R]of n.parts){d.push([E,C,O,V,R,0]);for(let S in n.mirror)n.mirror[S]===E&&d.push([+S,C,O,V,R,1])}let u=d.reduce((E,C)=>E+C[2],0),f=d.reduce((E,C)=>E+C[4],0),x={meta:n,n:u,nc:c,pos:new Float32Array(u*3),part:new Uint8Array(u),ni:new Uint16Array(u*4),nw:new Uint8Array(u*4),ao:new Uint8Array(u),d1:new Int8Array(u),d2:new Int8Array(u),index:new Uint16Array(f*3),blink:new Int16Array(u*3),limb:new Uint8Array(u),ji:new Uint8Array(u*4),jw:new Uint8Array(u*4)},_=0,g=0,m=r("bi",Uint16Array),b=r("bd",Int16Array);for(let[E,C,O,V,R,S]of d){for(let U=0;U<O;U++){for(let $=0;$<3;$++)x.pos[(_+U)*3+$]=a.pos[(C+U)*3+$]*(S&&!$?-1:1);for(let $=0;$<4;$++){let Z=a.ni[(C+U)*4+$];x.ni[(_+U)*4+$]=S&&Z>=c?c+h[Z-c]:Z,x.nw[(_+U)*4+$]=a.nw[(C+U)*4+$]}x.part[_+U]=E;for(let $ of["ao","d1","d2"])x[$][_+U]=a[$][C+U]}for(let U=0;U<R;U++)for(let $=0;$<3;$++)x.index[(g+U)*3+$]=a.index[(V+U)*3+(S?2-$:$)]-C+_;S||m.forEach((U,$)=>{if(U>=C&&U<C+O)for(let Z=0;Z<3;Z++)x.blink[(U-C+_)*3+Z]=b[$*3+Z]}),_+=O,g+=R}x.cage={n:c,pos:o(r("cpos",Uint16Array)),F:r("cindex",Uint16Array),ji:r("ji",Uint8Array),jw:r("jw",Uint8Array)};let v=["pelvis","spine1|spine2|chest|clav|neck","head","uarm.*L","(farm|hand|f\\d).*L","uarm.*R","(farm|hand|f\\d).*R","thigh.*L","shin.L","(foot|toe).L","thigh.*R","shin.R","(foot|toe).R"].map(E=>new RegExp("^("+E+")")),M=l.map(E=>v.findIndex(C=>C.test(E)));for(let E=0;E<u;E++){let C=new Map;for(let R=0;R<4;R++){let S=x.ni[E*4+R],U=x.nw[E*4+R]/255;if(U)if(S>=c)C.set(S-c,(C.get(S-c)||0)+U);else for(let $=0;$<4;$++){let Z=x.cage.jw[S*4+$]/255;Z&&C.set(x.cage.ji[S*4+$],(C.get(x.cage.ji[S*4+$])||0)+U*Z)}}let O=[...C].sort((R,S)=>S[1]-R[1]).slice(0,4),V=O.reduce((R,S)=>R+S[1],0);O.forEach(([R,S],U)=>{x.ji[E*4+U]=R,x.jw[E*4+U]=Math.round(S/V*255)}),x.limb[E]=M[O[0][0]]}return x}var W0=5,th=(i,t,e)=>{let n=Math.max(0,Math.min(1,(i-t)/(e-t)));return n*n*(3-2*n)},$r=class{constructor(t){this.b=t;let e=t.cage,n=e.n,s=e.F,r=t.meta.names,o=r.map(f=>/^(head|hand|f\d|toe|foot)/.test(f)),a=new Map,c=[];this.nodes=n+r.length;for(let f=0;f<s.length;f+=3)for(let x=0;x<3;x++){let _=s[f+x],g=s[f+(x+1)%3],m=_<g?_*65536+g:g*65536+_;a.set(m,(a.get(m)||0)+1)}let l=new Uint8Array(n);for(let[f,x]of a)x===1&&(l[f>>16]=1,l[f&65535]=1);for(let f=0;f<n;f++){let x=0;for(let _=0;_<4;_++)o[e.ji[f*4+_]]&&(x+=e.jw[f*4+_]);x<225&&!l[f]&&c.push(f)}this.list=Uint16Array.from(c),this.soft=new Uint8Array(n);for(let f of c)this.soft[f]=1;let h=Array.from({length:n},()=>new Set);for(let f=0;f<s.length;f+=3){let[x,_,g]=[s[f],s[f+1],s[f+2]];h[x].add(_).add(g),h[_].add(x).add(g),h[g].add(x).add(_)}this.off=new Uint32Array(n+1);let d=[];h.forEach((f,x)=>{d.push(...f),this.off[x+1]=d.length}),this.adj=Uint16Array.from(d),this.ref=Uint16Array.from({length:n},(f,x)=>this.adj[this.off[x]]);for(let f of["cp","s","t","cn","d"])this[f]=new Float32Array(n*3);this.area=new Float32Array(n),this.area0=new Float32Array(n).fill(1),this.squash=new Float32Array(n),this.R0=new Float32Array(n*9),this.f=new Float32Array(9),this.B=new Float32Array(12),this.M=new Float32Array(Math.ceil(this.nodes/128)*128*16),this.smooth(e.pos),this.normals(this.s,this.cn);let u=this.f;for(let f=0;f<n;f++){this.frame(f);for(let x=0;x<9;x++)this.R0[f*9+x]=u[x];for(let x=0;x<3;x++)this.d[f*3+x]=u[x*3]*(e.pos[f*3]-this.s[f*3])+u[x*3+1]*(e.pos[f*3+1]-this.s[f*3+1])+u[x*3+2]*(e.pos[f*3+2]-this.s[f*3+2])}this.area0.set(this.area)}smooth(t){let{list:e,off:n,adj:s}=this,r=this.s,o=this.t;r.set(t),o.set(t);for(let a=0;a<W0;a++){for(let l=0;l<e.length;l++){let h=e[l],d=n[h],u=n[h+1],f=.6/(u-d),x=h*3,_=0,g=0,m=0;for(let b=d;b<u;b++){let v=s[b]*3;_+=r[v],g+=r[v+1],m+=r[v+2]}o[x]=r[x]*.4+_*f,o[x+1]=r[x+1]*.4+g*f,o[x+2]=r[x+2]*.4+m*f}let c=r;r=o,o=c}this.s=r,this.t=o}normals(t,e){let n=this.b.cage.F,s=this.area;e.fill(0);for(let r=0;r<n.length;r+=3){let o=n[r]*3,a=n[r+1]*3,c=n[r+2]*3,l=t[a]-t[o],h=t[a+1]-t[o+1],d=t[a+2]-t[o+2],u=t[c]-t[o],f=t[c+1]-t[o+1],x=t[c+2]-t[o+2],_=h*x-d*f,g=d*u-l*x,m=l*f-h*u;e[o]+=_,e[o+1]+=g,e[o+2]+=m,e[a]+=_,e[a+1]+=g,e[a+2]+=m,e[c]+=_,e[c+1]+=g,e[c+2]+=m}for(let r=0,o=0;r<e.length;r+=3,o++){let a=Math.hypot(e[r],e[r+1],e[r+2]),c=1/(a||1);s[o]=a,e[r]*=c,e[r+1]*=c,e[r+2]*=c}}frame(t){let{s:e,cn:n,f:s,off:r,adj:o}=this,a=t*3,c=r[t],l=r[t+1],h=c+(l-c>>1),d=0,u=0,f=0;for(let v=c;v<l;v++){let M=o[v]*3,E=v<h?1:-1;d+=E*(e[M]-e[a]),u+=E*(e[M+1]-e[a+1]),f+=E*(e[M+2]-e[a+2])}let x=n[a],_=n[a+1],g=n[a+2],m=d*x+u*_+f*g;d-=m*x,u-=m*_,f-=m*g;let b=1/(Math.hypot(d,u,f)||1);d*=b,u*=b,f*=b,s[0]=x,s[1]=_,s[2]=g,s[3]=d,s[4]=u,s[5]=f,s[6]=_*f-g*u,s[7]=g*d-x*f,s[8]=x*u-_*d}bend(t){let{b:e,cp:n,M:s,f:r,d:o,R0:a,B:c}=this,l=e.cage,{pos:h,ji:d,jw:u,n:f}=l,x=h,_=(b,v)=>{for(let M=0;M<3;M++)for(let E=0;E<4;E++)s[b+M*4+E]=v[M*4+E];s[b+12]=0},g=b=>{c.fill(0);for(let v=0;v<4;v++){let M=u[b*4+v]/255;if(!M)continue;let E=d[b*4+v]*12;for(let C=0;C<12;C++)c[C]+=M*t[E+C]}};for(let b=0;b<f;b++){g(b);let v=h[b*3],M=h[b*3+1],E=h[b*3+2];n[b*3]=c[0]*v+c[1]*M+c[2]*E+c[3],n[b*3+1]=c[4]*v+c[5]*M+c[6]*E+c[7],n[b*3+2]=c[8]*v+c[9]*M+c[10]*E+c[11],this.soft[b]||_(b*16,c)}this.smooth(n),this.normals(this.s,this.cn);let m=this.s;for(let b of this.list){this.frame(b);let v=b*3,M=b*16,E=b*9;for(let C=0;C<3;C++){let V=m[v+C]+r[C]*o[v]+r[3+C]*o[v+1]+r[6+C]*o[v+2];for(let R=0;R<3;R++){let S=r[C]*a[E+R]+r[3+C]*a[E+3+R]+r[6+C]*a[E+6+R];s[M+C*4+R]=S,V-=S*x[v+R]}s[M+C*4+3]=V}}this.knees(t);for(let b=0;b<f;b++){let v=this.area[b]/(this.area0[b]||1),M=1;for(let E=this.off[b];E<this.off[b+1];E++){let C=this.adj[E];v+=this.area[C]/(this.area0[C]||1),M++}this.squash[b]=v/M,s[b*16+12]=1-v/M}for(let b=0;b<e.meta.names.length;b++){let v=(f+b)*16;for(let M=0;M<12;M++)s[v+M]=t[b*12+M];s[v+12]=0}return s}knees(t){let{b:e,M:n}=this,{pos:s,n:r}=e.cage;this.shanks&&(this.cap??=this.shanks.map(([o],a)=>{let c=e.meta.names.indexOf("shin."+"LR"[a])*12,l=[o.x-t[c+3],o.y-t[c+7],o.z-t[c+11]],h=[0,1,2].map(u=>t[c+u]*l[0]+t[c+4+u]*l[1]+t[c+8+u]*l[2]),d=[];for(let u=0;u<r;u++){if(!this.soft[u])continue;let f=Math.hypot(s[u*3]-h[0],s[u*3+1]-h[1],s[u*3+2]-h[2]),x=th(f,.135,.085)*th((s[u*3+2]-h[2])/f,-.35,.35);x>0&&d.push([u,f*.98,x])}return d}),this.cap.forEach((o,a)=>{let c=this.shanks[a][0];for(let[l,h,d]of o){let u=l*16,f=s[l*3],x=s[l*3+1],_=s[l*3+2],g=n[u]*f+n[u+1]*x+n[u+2]*_+n[u+3]-c.x,m=n[u+4]*f+n[u+5]*x+n[u+6]*_+n[u+7]-c.y,b=n[u+8]*f+n[u+9]*x+n[u+10]*_+n[u+11]-c.z,v=Math.hypot(g,m,b),M=Math.max(0,h-v)*d/(v||1);n[u+3]+=g*M,n[u+7]+=m*M,n[u+11]+=b*M}}))}run(t,e,n){let{b:s}=this,r=s.n,o=this.bend(t),a=this.p??=new Float32Array(r*3),c=this.n??=new Float32Array(r*3),{pos:l,ni:h,nw:d}=s;for(let u=0;u<r;u++){let f=l[u*3],x=l[u*3+1],_=l[u*3+2],g=0,m=0,b=0;for(let v=0;v<4;v++){let M=d[u*4+v]/255;if(!M)continue;let E=h[u*4+v]*16;g+=M*(o[E]*f+o[E+1]*x+o[E+2]*_+o[E+3]),m+=M*(o[E+4]*f+o[E+5]*x+o[E+6]*_+o[E+7]),b+=M*(o[E+8]*f+o[E+9]*x+o[E+10]*_+o[E+11])}a[u*3]=g,a[u*3+1]=m,a[u*3+2]=b}if(this.shanks)for(let[u,f]of this.shanks){let x=f.x-u.x,_=f.y-u.y,g=f.z-u.z,m=x*x+_*_+g*g;for(let b=0;b<r;b++){if(s.part[b]!==6)continue;let v=b*3,M=a[v]-u.x,E=a[v+1]-u.y,C=a[v+2]-u.z,O=(M*x+E*_+C*g)/m;if(O<.02||O>.8)continue;let V=M-O*x,R=E-O*_,S=C-O*g,U=Math.hypot(V,R,S)||1e-6,$=.068*Math.min(1,(O-.02)/.12);if(U<$){let Z=$/U-1;a[v]+=V*Z,a[v+1]+=R*Z,a[v+2]+=S*Z}}}this.low=1e9;for(let u=1;u<r*3;u+=3)if(a[u]<this.low&&(this.low=a[u]),e!==void 0){let f=typeof e=="function"?e(a[u-1],a[u+1]):e;a[u]<f&&(a[u]=f+(a[u]-f)*.02)}if(n){let[u,f,x]=n;this.deep=0;for(let _=u;_<r*3;_+=3){let g=(a[_]-x)*f;g<0&&(this.deep=Math.max(this.deep,-g),a[_]=x-f*g*-.02)}}return mc(a,s.index,c),a}};function mc(i,t,e){e.fill(0);for(let n=0;n<t.length;n+=3){let s=t[n]*3,r=t[n+1]*3,o=t[n+2]*3,a=i[r]-i[s],c=i[r+1]-i[s+1],l=i[r+2]-i[s+2],h=i[o]-i[s],d=i[o+1]-i[s+1],u=i[o+2]-i[s+2],f=c*u-l*d,x=l*h-a*u,_=a*d-c*h;e[s]+=f,e[s+1]+=x,e[s+2]+=_,e[r]+=f,e[r+1]+=x,e[r+2]+=_,e[o]+=f,e[o+1]+=x,e[o+2]+=_}for(let n=0;n<e.length;n+=3){let s=1/(Math.hypot(e[n],e[n+1],e[n+2])||1);e[n]*=s,e[n+1]*=s,e[n+2]*=s}return e}var Rs={grip:.232,r:.098,cy:.088,half:.066},X0=i=>{let t=[],e=[],n=[],s=[],r=0;for(let[a,c]of i){t.push(...a.attributes.position.array),e.push(...a.attributes.normal.array);let l=a.attributes.position.count;for(let d=0;d<l;d++)s.push(c,c,c);let h=a.index?[...a.index.array]:[...Array(l).keys()];n.push(...h.map(d=>d+r)),r+=l}let o=new He;return o.setAttribute("position",new be(t,3)),o.setAttribute("normal",new be(e,3)),o.setAttribute("color",new be(s,3)),o.setIndex(n),o},ns=i=>{let{r:t,cy:e}=Rs,n=(i-e)/(i<e?.1:.09);return t*Math.pow(Math.max(0,1-Math.abs(n)**2.15),1/2.15)};function nh(){let{grip:i,cy:t}=Rs,e=[new bt(0,0)],n=ns(.004)*.98;e.push(new bt(n-.006,0),new bt(n,.0015));for(let x=1;x<=30;x++){let _=.004+(t+.0899-.004)*(1-Math.cos(x/30*Math.PI))/2;e.push(new bt(Math.max(ns(_),1e-4),_))}e.push(new bt(0,t+.0899));let s=new Br(e,44);s.translate(0,-i,0);let r=[[-.07,-.092],[-.079,-.066],[-.0825,-.038],[-.077,-.014],[-.058,-.001],[-.025,0],[.025,0],[.058,-.001],[.077,-.014],[.0825,-.038],[.079,-.066],[.07,-.092]].map(x=>new G(x[0],x[1],0)),o=new kr(new bs(r,!1,"centripetal"),56,.018,14,!1);{let x=o.attributes.position;for(let _=0;_<x.count;_++){let g=x.getY(_),m=Math.max(0,Math.min(1,(-.045-g)/.045)),b=1+.55*m*m;x.setZ(_,x.getZ(_)*b);let v=Math.sign(x.getX(_))*(.0825-.0115*m);x.setX(_,v*m+(x.getX(_)-0)*(1-m)+(x.getX(_)-v)*b*m)}o.computeVertexNormals()}let a=[[s,1],[o,1]],c=.0062,l=(x,_,g,m,b,v=10)=>Array.from({length:v+1},(M,E)=>{let C=(m+(b-m)*E/v)*Math.PI/180;return[x+g[0]*Math.cos(C),_+g[1]*Math.sin(C)]}),h={2:[[...l(0,.75,[.42,.25],165,-35),[-.42,0],[.44,0]]],0:[l(0,.5,[.4,.5],90,450,20)],K:[[[-.38,0],[-.38,1]],[[.42,1],[-.36,.42]],[[-.12,.6],[.44,0]]],G:[[...l(0,.5,[.44,.5],48,360,18),[.05,.5]]]},d=(x,_,g,m,b)=>{for(let v of h[x]){let M=[];for(let E=0;E<v.length;E++)M.push([_+v[E][0]*m,g+v[E][1]*b]);u(M)}},u=x=>{let _=[],g=[],m=x.length,b=Math.hypot(x[0][0]-x[m-1][0],x[0][1]-x[m-1][1])<1e-6;x.forEach((E,C)=>{let O=x[C?C-1:b?m-2:0],V=x[C<m-1?C+1:b?1:m-1],R=V[0]-O[0],S=V[1]-O[1],U=Math.hypot(R,S)||1;R/=U,S/=U;let $=0,Z=0;if(!b&&(C===0||C===m-1)){let J=C?.3:-.3;$=R*c*J,Z=S*c*J}for(let[J,j]of[[-.62,-.001],[-.42,.0024],[.42,.0024],[.62,-.001]]){let tt=E[0]-S*c*J+$,dt=E[1]+R*c*J+Z,et=ns(dt+i),xt=Math.sqrt(Math.max(1e-6,et*et-tt*tt))+j;_.push(tt,dt,xt)}if(C)for(let J=0;J<3;J++){let j=(C-1)*4+J;g.push(j,j+4,j+1,j+1,j+4,j+5)}});let v=new He;v.setAttribute("position",new be(_,3)),v.setIndex(g);let M=x.length;v.computeVertexNormals(),v.attributes.normal.getZ(1)<0&&(v.setIndex(g.map((E,C)=>g[C-C%3+[0,2,1][C%3]])),v.computeVertexNormals()),a.push([v,2.6])},f=t-i+.004;return d("2",-.0215,f,.03,.04),d("0",.0215,f,.03,.04),d("K",-.0165,f-.036,.021,.025),d("G",.0175,f-.036,.021,.025),X0(a)}var qt=i=>Math.sin(i*Se),Yt=i=>Math.cos(i*Se),Dt=(i,t,e)=>i+(t-i)*e,Pt={L:1,R:-1},q0=i=>i&&typeof i=="object"&&!Array.isArray(i);function ih(i,t,e){for(let n in i){let s=i[n],r=t?t+"."+n:n;typeof s=="number"?e[r]=s:Array.isArray(s)?s.forEach((o,a)=>{e[r+"."+a]=o}):q0(s)&&ih(s,r,e)}return e}function Me(i,t){let e=t.map(o=>o[0]),n=e.length,s=t.map(o=>ih(o[1],"",{})),r={};for(let o in s[0]){let a=s.map(d=>d[o]),c=e.map((d,u)=>(u<n-1?e[u+1]:e[0]+i)-d),l=a.map((d,u)=>(a[(u+1)%n]-d)/c[u]),h=a.map((d,u)=>{let f=l[(u+n-1)%n],x=l[u],_=c[(u+n-1)%n],g=c[u];if(f*x<=0)return 0;let m=2*g+_,b=g+2*_;return(m+b)/(m/f+b/x)});r[o]={y:a,s:h,h:c}}return o=>{o=(o%i+i)%i;let a=n-1;for(let l=0;l<n-1;l++)if(o>=e[l]&&o<e[l+1]){a=l;break}o<e[0]&&(o+=i);let c={};for(let l in r){let{y:h,s:d,h:u}=r[l],f=Math.min(1,(o-e[a])/u[a]),x=(a+1)%n,_=f*f,g=_*f,m=(2*g-3*_+1)*h[a]+(g-2*_+f)*u[a]*d[a]+(-2*g+3*_)*h[x]+(g-_)*u[a]*d[x],b=l.split("."),v=c;for(let M=0;M<b.length-1;M++)v=v[b[M]]??={};v[b[b.length-1]]=m}return c}}function sh(i){let t=i.S,e=t.L.lt,n=t.L.ls,s=t.L.lu,r=t.L.lf,o=i.r("foot.L").y,a=Math.hypot(i.r("toe.L").x-i.r("foot.L").x,i.r("toe.L").z-i.r("foot.L").z),c=i.r("thighB.L").x,l=i.r("uarmB.L").sub(i.hipMid),h=t.L.grip.length(),d=(s+r+t.L.grip.dot(t.L.D))*.994,u=(N,L=3.6)=>.5-.5*Math.cos(N/L*Math.PI*2),f=(N,L,D,F=8,y={})=>({p:[Pt[N]*(L+a*qt(F)),0,D+a*Yt(F)],to:F,...y}),x=(N,L,D,F)=>({L:f("L",N,L,D,F),R:f("R",N,L,D,F)}),_=(N,L,D=.15,F=0,y=o)=>{let p=n*Yt(N)+e*Yt(L-N),w=n*qt(N)-e*qt(L-N),T=D-c;return[0,y+Math.sqrt(Math.max(.01,p*p-T*T)),F+w]},g=(N,L={})=>({fk:1,f:2,a:9,e:14,r:12,t:12,g:{relax:1},...L}),m=N=>{i.torso(N);let L=i.Q("chest"),D=i.at("chest"),F={};for(let y of Qt)F[y]=D.clone().add(Ut(L,i.r("uarmB."+y).sub(i.r("chest"))));return F.mid=F.L.clone().add(F.R).multiplyScalar(.5),F.q=L,F},b=(N,L,D,F=.0455)=>{let y=fe(D).normalize(),p=it(0,-y.z,y.y);return{L:{p:[L.x+F,L.y,L.z],d:y,n:p,e:[1,.2,-.4],g:{grip:1},cu:-3},R:{p:[L.x-F,L.y,L.z],d:y,n:p,e:[-1,.2,-.4],g:{grip:1},cu:-3}}},v=(N,L,D,F=22)=>{for(let y=0;y<F;y++){let p=(N+L)/2;D(p)>0?L=p:N=p}return(N+L)/2},M=.012+.017,E=(s+r)*.996,C=(N,L="L")=>(i.torso(N),i.arm(L,N.A[L]),i.S[L].elbow+i.S[L].armErr*4e3*-1),O=N=>Math.sqrt(s*s+r*r+2*s*r*Yt(N)),V=(N,L,D,F,y,p=3)=>{D=D.clone();let w=fe(F).normalize(),T=O(p);for(let A=0;A<6;A++){let I=y(D);i.arm(L,I);let k=fe(I.p).sub(Ut(i.Q("hand."+L),t[L][I.ref||"grip"])).sub(i.at("uarmB."+L)),H=k.dot(w),z=H*H-k.lengthSq()+T*T;D.addScaledVector(w,-H+Math.sqrt(Math.max(0,z)))}return D},R=(N,L,D,F)=>{let y=null,p=i.at("uarmB."+N);for(let w=0;w<6;w++){let T=p.clone().addScaledVector(L,s).addScaledVector(D,r);y||i.arm(N,F(T)),y=T.add(Ut(i.Q("hand."+N),t[N].grip)),i.arm(N,F(y)),p=i.at("uarmB."+N)}return y},S={},U=(N,L)=>{let D=L.want?L.dur/L.want:1,F=L.pose,y=S[N]={id:N,fps:20,...L,k:D};D!==1&&(y.dur=L.want,y.thumb=L.thumb/D,y.pose=p=>F(p*D)),L.reps&&(y.rep=y.dur/L.reps)},$=N=>{let L=fe(N);return[-L.x,L.y,L.z]},Z=N=>{let L={...N};for(let D of["p","k","d","n","e"])L[D]&&typeof L[D]!="number"&&(L[D]=$(L[D]));for(let D of["yaw","roll"])L[D]&&(L[D]=-L[D]);return L},J=N=>{let L={...N,H:$(N.H),F:{L:Z(N.F.R),R:Z(N.F.L)},A:{L:Z(N.A.R),R:Z(N.A.L)}};for(let D of["y","r","sl","st","nl","nt"])L[D]&&(L[D]=-L[D]);return L};{let L=x(.195,0,10),D=A=>({sh:A.sh,kn:A.kn,p:A.p,nf:A.nf??0,bz:A.bz,lift:A.lift,b:A.b||0,cu:A.cu||0}),F=(A,I,k)=>{let H=it(0,I,k),z=m(A);return b(A,H,[0,I-z.mid.y,k-z.mid.z])},p={p:v(55,78,A=>{let I={p:A,H:_(10,69,.195)};return I.A=F(I,.232,.045),I.A.R.cu=-2,C(I,"R")-3.5}),sh:10,kn:69,bz:.045,lift:0,nf:-8},w={p:-1,sh:1,kn:2,bz:.185,lift:1,nf:1},T=Me(4.2,[[0,D(p)],[.35,D({...p,cu:1})],[.8,D({p:46,sh:5,kn:36,bz:.085,lift:1,nf:-5})],[1.12,D({p:17,sh:2,kn:11,bz:.15,lift:1,nf:-2})],[1.38,D(w)],[1.95,D({...w,b:1})],[2.5,D({p:26,sh:1,kn:11,bz:.15,lift:1,nf:-3})],[3.15,D({p:56,sh:5,kn:40,bz:.07,lift:1,nf:-6})],[3.72,D(p)]]);U("deadlift",{lean:A=>T(A).p,reps:1,want:4,dur:4.2,thumb:.82,cam:[-72,7],pose:A=>{let I=T(A);I.H=_(I.sh,I.kn,.195),I.F=L,I.br=I.b;let k=m(I),H=X=>{let at=b(I,it(0,X.y,X.z),[0,X.y-k.mid.y,X.z-k.mid.z]).R;return at.cu=-2,at},z=V(I,"R",it(-.0455,k.mid.y-.6,I.bz),[0,-1,0],X=>H(X));z.x=0,z.y=Math.max(z.y,.232),I.A=b(I,z,[0,z.y-k.mid.y,z.z-k.mid.z]);for(let X of Qt)I.A[X].cu=-2;let st=Dt(0,.1,Zt(I.p,40,0));return I.B={p:z,a:[1,0,0],u:[0,1,st]},I}})}{let L=x(.28,0,18),D={L:{...L.L,ko:9},R:{...L.R,ko:9}},F=1.7,y=(ft,Ot,se,vt,pe,Ie=-.15*ft)=>({sh:Ot,kn:se,p:ft,th:vt,lag:pe,nf:Ie}),p=y(61,2,32,-47,-6),w=Me(F,[[0,p],[.13,y(54,2,28,-37,-2)],[.25,y(33,2,17,-9,4)],[.36,y(8,1,5,22,6)],[.45,y(-1,1,2,44,4)],[.6,y(-1,1,2,69,0)],[.76,y(-1,1,2,79,-3)],[.88,y(-1,1,2,79,-5)],[1.04,y(-1,1,2,66,-4)],[1.2,y(-1,1,2,38,-2)],[1.31,y(1,1,3,14,0)],[1.38,y(13,1,8,4,2)],[1.46,y(35,2,18,-12,0)],[1.57,y(55,2,28,-39,-5)]]),T=(ft,Ot,se=3)=>{let vt=m(ft),pe=it(0,-Yt(Ot),qt(Ot)),Ie=Hn=>b(ft,it(0,Hn.y,Hn.z),pe).R,Vn=V(ft,"R",vt.mid.clone().addScaledVector(pe,.6),pe,Ie,se);return Vn.x=0,Vn},A=(ft,Ot)=>({p:ft,a:[1,0,0],u:[0,Yt(Ot),-qt(Ot)]}),I=ft=>{ft.H=_(ft.sh,ft.kn,.28),ft.F=D,ft.br=Zt(ft.th,0,70)*-.3+.5;let Ot=T(ft,ft.th);return ft.A=b(ft,Ot,[0,-Yt(ft.th),qt(ft.th)]),ft.B=A(Ot,ft.th+ft.lag),ft},k=.455,H=ft=>{let Ot=9;for(let se=0;se<=40;se++){let vt=.0015+se/40*.17;Ot=Math.min(Ot,(vt-.232)*Yt(ft)-(se?ns(vt):z)*Math.abs(qt(ft)))}return Ot},z=ns(.004)*.98,st=ft=>{let Ot=z*.9;return it(0,-H(ft),k-Ot+Ot*Yt(ft)-.232*qt(ft))},X=0,at=.45,lt=1.75,gt=2.1,ut=2.5,Nt=3.05,Lt=24,Xt={sh:7,kn:65},W=(ft,Ot)=>{let se=st(Ot),vt=m(ft);return[se,b(ft,se,[0,se.y-vt.mid.y,se.z-vt.mid.z])]},yt=(ft,Ot,se)=>v(50,88,vt=>{let pe={p:vt,H:_(ft,Ot,.28)};return pe.A=W(pe,se)[1],C(pe,"R")-3.2},18),nt,ot,wt=ft=>{let Ot=Et(ft),se=Zt(ft,0,1);return Ot.nf=(Ot.nf||0)+Zt(ft,ut,Nt)*.24*(w(-.1).p-w(0).p),Ot.nt=(Ot.nt||0)+1.1,Ot.nl=(Ot.nl||0)+.7,Ot},Et=ft=>{nt??=yt(Xt.sh,Xt.kn,0);let Ot=Zt(ft,at,lt-.1),se=Zt(ft,gt,ut),vt={br:.5};if(ft<=ut){vt.sh=Dt(1,Xt.sh,Ot),vt.kn=Dt(3,Xt.kn,Ot*Ot*.35+Ot*.65);let We=Lt*se;vt.p=ft<lt?Dt(-1,nt,Ot):yt(vt.sh,vt.kn,We),vt.nf=-.15*vt.p,vt.H=_(vt.sh,vt.kn,.28),vt.F=D;let hn=m(vt),[ri,Gn]=W(vt,We),Be=Zt(ft,at+.35,lt);if(Be>=1)vt.A=Gn;else{vt.A={};for(let Re of Qt){let ze=Gn[Re],Ze=Pt[Re],Us=V(vt,Re,it(Ze*.235,hn.mid.y-.6,hn.mid.z+.05),[Ze*.06,-1,.08],no=>({...ze,p:no,d:[Ze*.05,-1,.08],n:[-Ze*.8,0,-.6]}),12),Ns=Zt(ft,lt-.12,lt+.12);vt.A[Re]={...ze,p:Us.lerp(fe(ze.p).add(it(Ze*.02*(1-Be),.05*Math.sin(Math.PI*Be),0)),Be),d:it(Ze*.05,-1,.08).lerp(fe(ze.d),Be),n:it(-Ze*.8,0,-.6).lerp(fe(ze.n),Be),g:{relax:1-Be*.6-Ns*.4+.001,grip:Be*.5+Ns*.5}}}}if(ft<lt+.12&&Be>=1){let Re=Zt(ft,lt-.12,lt+.12);for(let ze of Qt)vt.A[ze].g={relax:(1-Re)*.4+.001,grip:.5+.5*Re}}if(Be<1){i.torso(vt);for(let Re of Qt)for(let ze=0;ze<4;ze++){i.arm(Re,vt.A[Re]);let Ze=i.S[Re].armErr;Ze>0&&(vt.A[Re].p=fe(vt.A[Re].p).add(i.at("uarmB."+Re).sub(fe(vt.A[Re].p)).normalize().multiplyScalar(Ze*1.3+.001)))}}return vt.B=A(ri,We),vt}if(!ot){let We=yt(Xt.sh,Xt.kn,Lt),hn={p:We,H:_(Xt.sh,Xt.kn,.28)},ri=m(hn);hn.A=W(hn,Lt)[1],i.arm("R",hn.A.R);let Gn=st(Lt);ot={p:We,th:Math.atan2(Gn.z-ri.mid.z,ri.mid.y-Gn.y)/Se}}let pe=(ft-ut)/(Nt-ut),Ie=Zt(pe,0,1);vt.sh=Dt(Xt.sh,p.sh,Ie),vt.kn=Dt(Xt.kn,p.kn,Zt(pe,-.1,.8)),vt.p=Dt(ot.p,p.p,Zt(pe,0,.9)),vt.nf=-.15*vt.p,vt.th=Dt(ot.th,p.th,Ie),vt.lag=0,I(vt),vt.br=.5;let Vn=Dt(Lt,p.th+p.lag,Ie),Hn=vt.B.p.y+H(Vn)-.001;return Hn<0&&(vt.B.p.y-=Hn,vt.A=b(vt,vt.B.p,[0,-Yt(vt.th),qt(vt.th)])),vt.B=A(vt.B.p,Vn),vt};U("swing",{lean:ft=>w(ft).p,reps:1,dur:F,fps:40,thumb:.82,cam:[-90,4],intro:{dur:Nt,fps:24,pose:wt,keys:[0,lt+.2,ut,Nt],times:{t0:X,tGrip:lt,tTip:gt,tHike:ut}},pose:ft=>I(w(ft))})}let j={t:38,y:.082,z:.285,e:.15,f:-.1,cf:2},tt=(N,L,D,F,y,p)=>Me(N,L((T,A,I,k={})=>({sh:T,kn:A,p:I,nf:-I*.35,b:0,a:0,...k}),D));{let L=x(.185,0,20,{ko:6}),D=tt(4,F=>[[0,F(1,2,2)],[.35,F(1,3,3,{b:1})],[1,F(15,52,17)],[2.05,F(29,116,29)],[2.45,F(29,116,29)],[2.95,F(19,70,24)],[3.45,F(4,12,6)],[3.7,F(1,2,2)]],null,.185);U("goblet",{lean:F=>D(F).p,reps:1,dur:4,thumb:2.2,cam:[-38,6],pose:F=>{let y=D(F);y.H=_(y.sh,y.kn,.185),y.F=L,y.br=y.b,i.torso(y);let p=i.Q("chest"),w=i.at("chest"),T=j.t,A=it(0,Yt(T),-qt(T)),I=it(0,qt(T),Yt(T)),k=w.clone().add(Ut(p,it(0,j.y,j.z).addScaledVector(A,.144)));y.B={p:k,a:[1,0,0],u:Ut(p,A)},y.A={};for(let H of Qt){let z=Pt[H];y.A[H]={p:k.clone().add(Ut(p,it(z*.08,0,0).addScaledVector(A,-.04))),d:Ut(p,it(-z*.1,.88,.5)),n:Ut(p,it(-z,.02,-.05)),e:Ut(p,it(z*j.e,-.85,j.f)),g:{grip:1},cu:-2,cf:j.cf}}return y}})}{let L=x(.185,0,20,{ko:6}),D=tt(3.6,F=>[[0,F(1,2,0)],[.35,F(1,3,1,{b:1})],[1.1,F(14,50,19,{a:50})],[2.15,F(28,113,36,{a:100})],[2.4,F(28,113,36,{a:100})],[2.8,F(18,66,27,{a:72})],[3.2,F(4,12,7,{a:20})],[3.45,F(1,2,0)]],null,.185);U("airsquat",{lean:F=>D(F).p,reps:1,dur:3.6,thumb:2.25,cam:[-42,6],pose:F=>{let y=D(F);y.H=_(y.sh,y.kn,.185),y.F=L,y.br=y.b,y.A={};let p=Zt(y.a,0,60);for(let w of Qt)y.A[w]={fk:1,f:3+y.a*1.26,a:8-4*p,e:12-7*p,r:10*(1-p),t:14+60*p,g:{relax:1-p+.01,flat:p}};return y}})}{let L=x(.13,0,6),D={k:.9,o:.1},F=(p,w,T,A,I=0)=>({sh:p,kn:w,p:T,nf:-T*.12,hy:A,b:I}),y=Me(3.2,[[0,F(4,11,0,0)],[.3,F(3,17,10,.08,1)],[1.55,F(1,21,54,1)],[1.9,F(1,21,54,1)],[2.3,F(2,18,28,.34)],[2.62,F(3,11,2,0)],[2.8,F(4,11,0,0)]]);U("hinge",{lean:p=>y(p).p,reps:1,dur:3.2,thumb:1.7,cam:[-90,4],pose:p=>{let w=y(p);w.H=_(w.sh,w.kn,.13),w.F=L,w.br=w.b;let T=w;i.torso(w),w.A={};for(let A of Qt)i.leg(A,L[A],w);for(let A of Qt){let I=i.at("thighB."+A),k=i.at("shin."+A),H=k.clone().sub(I).normalize(),z=it(0,-H.z,H.y).negate();z.z<0&&z.negate();let st=Dt(.36,D.k,w.hy),X=I.clone().addScaledVector(H,e*st).addScaledVector(z,Dt(.142,D.o,w.hy));X.x+=Pt[A]*.012,w.A[A]={p:X,ref:"palm",d:H.clone().addScaledVector(it(-Pt[A],0,0),.1),n:z.clone().negate(),e:[Pt[A]*.8,.1,-1],g:{flat:.75,relax:.25}}}return w}})}{let N={hy:.682,p:40,fz:.35,bz:-.72,hl:48,up:.058,x:.095},L=f("L",.12,N.fz,4),D={p:[-.12,0,N.bz+a],to:8,hl:N.hl},F,y,p={H:[0,N.hy,0],p:N.p,sv:[5,1,-3],y:0,r:0},w=Me(3.8,[[0,{u:0,b:0}],[.85,{u:1,b:.2}],[1.75,{u:1,b:.3}],[2.5,{u:.5,b:.6}],[3.3,{u:0,b:1}]]);U("row",{reps:1,dur:3.8,thumb:1.3,cam:[-52,9],pose:(T,A)=>{let I=w(T),k={...p,H:[...p.H],F:{L,R:D},nf:-12,br:I.b*.7};if(A){F||S.row.pose(0);let lt=it(-qt(1.5)*.3,-Yt(1.5),-qt(1.5)).normalize();k.p=y??=v(N.p,N.p+40,gt=>(k.p=gt,i.torso(k),.2325-R("R",lt,it(0,-1,0),ut=>({p:ut,d:[0,-1,0],n:[1,0,0],e:lt.clone().add(it(-.02,.02,-.05)),g:{grip:1},cu:-3,cf:5})).y),14)}if(i.torso(k),!F){i.leg("L",L,k);let lt=i.at("shin.L"),gt=i.at("thighB.L"),ut=lt.clone().sub(gt).normalize(),Nt=it(0,-ut.z,ut.y);Nt.y<0&&Nt.negate();let Lt=lt.clone(),Xt;for(let W=0;W<8;W++){let yt=ut.clone().multiplyScalar(.36).add(it(-.93,0,0)).normalize();Xt={ref:"wrist",p:Lt.clone().addScaledVector(yt,r),d:yt.clone().add(it(0,-.1,0)),n:Nt.clone().negate(),e:Lt.clone().sub(i.at("uarmB.L")).add(it(.02,0,-.02)),g:{relax:.3,fist:.7},cu:8,cf:-6},i.arm("L",Xt);let nt=lt.clone().addScaledVector(Nt,N.up).add(it(N.x,0,0)).sub(i.at("uarmB.L")),ot=nt.dot(ut),wt=ot*ot-nt.lengthSq()+s*s,Et=wt>0?-ot-Math.sqrt(wt):-ot,ft=wt>0?-ot+Math.sqrt(wt):-ot;Lt=lt.clone().addScaledVector(Nt,N.up).add(it(N.x,0,0)).addScaledVector(ut,ft<-.04?ft:Math.min(Et,-.04))}F=Xt}let H=Dt(1.5,80,I.u),z=.3,st=it(-qt(H)*z,-Yt(H),-qt(H)).normalize(),X=lt=>({p:lt,d:[0,-1,0],n:[1,0,0],e:st.clone().add(it(-.02,.02,-.05)),g:{grip:1},cu:-3+4*I.u,cf:5-17*I.u}),at=R("R",st,it(0,-1,0),X);return k.A={L:F,R:X(at)},k.B={p:at,a:[0,0,1],u:[0,1,0]},k}})}let dt=(N={})=>({H:[0,.098,0],p:-90,sv:[0,0,0],nf:4,...N}),et=(N,L=.13,D={})=>({L:f("L",L,N,6,{lying:1,...D}),R:f("R",L,N,6,{lying:1,...D})});{let N=et(.5,.15),L=Me(3.6,[[0,{u:0,b:1}],[.95,{u:1,b:.1}],[1.35,{u:1,b:.15}],[3,{u:0,b:.9}]]);U("floorpress",{reps:1,dur:3.6,thumb:.5,mat:[0,.02,.7,1.62],cam:[-20,35],pose:D=>{let F=L(D),y=dt({F:N,br:F.b*.8});i.torso(y);let p=47,w=45-20*F.u,T=it(qt(w),0,-Yt(w)),A=it(0,1,0),I,k,H=lt=>({p:lt,d:[0,1,0],n:it(Yt(w),0,qt(w)),e:I.clone().add(it(-.03,-.05,.03)),g:{grip:1},cu:-4,cf:-4}),z=i.at("chest").y;for(let lt=0;lt<3;lt++){let gt=Math.asin((.048-z)/s)/Se,ut=Dt(gt,86.5,F.u);I=it(-qt(p)*Yt(ut),qt(ut),Yt(p)*Yt(ut)),k=R("R",I,A,H),(F.u<.02||!lt)&&(z=i.at("uarmB.R").y)}y.A={R:H(k),L:{ref:"palm",p:[.565,.012,-.045],d:[.62,0,.8],n:[0,-1,0],e:[.3,0,-1],g:{flat:1}}};let at=fe(y.A.R.n).clone().negate().clone().multiplyScalar(qt(70)).add(it(0,-Yt(70),0));return y.B={p:k,a:T,u:at.negate()},y}})}{let N=et(.332,.13),L=0,D=Me(3.6,[[0,{u:0,b:1}],[.95,{u:1,b:.1}],[1.45,{u:1,b:.3}],[1.95,{u:1,b:.15}],[3.25,{u:0,b:.8}]]);U("bridge",{reps:1,dur:3.6,thumb:1.4,mat:[0,-.03,.7,1.65],cam:[-90,7],pose:F=>{let y=D(F),p=29*y.u,w=dt({F:N,br:y.b*.6}),T=Math.hypot(l.y,0),A=.098,I=-l.y;w.p=-90-p,w.H=[0,A+qt(p)*T*.985,I+Yt(p)*T],w.nf=5+p*1.04,w.sv=[-1*y.u,0,1*y.u],w.A={};for(let k of Qt)w.A[k]={ref:"palm",p:[Pt[k]*.335,.012,.125],d:[Pt[k]*.1,0,1],n:[0,-1,0],e:[Pt[k]*1,.1,-.2],g:{flat:1},cu:-3};return w}})}{let D=Me(9.6,[[0,{l:0,b:.8}],[.4,{l:0,b:1}],[2.2,{l:1,b:.1}],[2.7,{l:1,b:0}],[4.3,{l:0,b:.8}]]),F=n;U("deadbug",{reps:1,want:7,dur:9.6,thumb:2.4,mat:[0,-.05,.7,1.7],cam:[-90,6],pose:y=>{let p=D(y).l,w=D(y-4.8).l,T=D(y).b+D(y-4.8).b-.8,A=dt({F:{},br:Math.max(0,T)*.7}),I=.098,k=(z,st)=>{let X=90-72*st,at=90-84*st,lt=Pt[z]*Dt(.115,.1,st),gt=e*Yt(X),ut=I+e*qt(X),Nt=X-at;return{ank:1,p:[lt,ut+n*qt(Nt),gt+n*Yt(Nt)],pitch:-90+Nt*-1+12*(1-st)*0+Dt(18,26,st),to:2,k:[0,1,.15]}};A.F={L:k("L",p),R:k("R",w)};let H=z=>({fk:1,f:90+78*z,a:Dt(2,5,z),e:4,r:0,t:8+10*z,g:{flat:.6,relax:.4},cf:4*(1-z)});return A.A={R:H(p),L:H(w)},A}})}let xt=(N,L,D,F=0,y={})=>{let p=H=>({p:[Pt[H]*L,0,F],to:0,hl:D,pitch:y.tp||0,k:[0,-1,0],tc:0}),w={L:p("L"),R:p("R")};i.torso({H:[0,1,0]}),i.leg("L",w.L,{});let T=i.S.L.ankTarget,A=(e+n)*.9992,I=Math.abs(L)-c,k=Math.sqrt(A*A-I*I);return{H:[0,T.y+k*qt(N),T.z+k*Yt(N)],p:90-N,F:w}};{let D=Me(3.2,[[0,{u:0,b:1}],[1.5,{u:1,b:.9}],[1.72,{u:1,b:.9}],[2.6,{u:0,b:.1}],[2.95,{u:0,b:.5}]]),F=(T,A,I)=>({ref:"palm",p:[Pt[T]*.315,.012,A],d:[Pt[T]*.06,0,1],n:[0,-1,0],e:[Pt[T]*.55,.45,-1],g:{flat:1},cf:5-13*I,cu:2}),y=(T,A)=>{let I=xt(T,.1,74+6*A);return I.p-=4,I.sv=[6,1,-4],I},p=m(y(3.3,1)).mid.z-.095,w=v(10,32,T=>{let A=y(T,0);return A.A={L:F("L",p,0)},5-C(A)});U("pushup",{reps:1,dur:3.2,thumb:1.6,mat:[0,.8,.7,1.98],cam:[-68,13],pose:T=>{let A=D(T),I=Dt(w,3.3,A.u),k=y(I,A.u);k.nf=-14-5*A.u,k.br=A.b*.5,k.A={};for(let H of Qt)k.A[H]=F(H,p,A.u);return k}})}{let D=Me(3.2,[[0,{u:0,b:1}],[1.6,{u:1,b:.9}],[1.82,{u:1,b:.9}],[2.72,{u:0,b:.1}],[2.98,{u:0,b:.5}]]),F=(T,A,I)=>({ref:"palm",p:[Pt[T]*.335,.9+.012,A],d:[Pt[T]*.05,0,1],n:[0,-1,0],e:[Pt[T]*.75,-.1,-.9],g:{flat:1},cf:5-12*I}),y=(T,A)=>{let I=xt(T,.11,24+16*A);return I.p-=4,I.sv=[6,1,-4],I},p=m(y(44,1)).mid.z+.16,w=v(48,85,T=>{let A=y(T,0);return A.A={L:F("L",p,0)},5-C(A)});U("incline",{reps:1,dur:3.2,thumb:1.7,cam:[-74,7],bench:{y:.9,z:p-.075},pose:T=>{let A=D(T),I=y(Dt(w,44,A.u),A.u);I.nf=-8-4*A.u,I.br=A.b*.5,I.A={};for(let k of Qt)I.A[k]=F(k,p,A.u);return I}})}{let N=I=>{let k=xt(I,.09,78);return k.p-=9,k.sv=[11,3,-4.5],k},D=.056+s*.995,F=0,y=25;for(let I=0;I<24;I++){let k=(F+y)/2,H=N(k);m(H).mid.y>D?y=k:F=k}let p=F,w=N(p),T=m(w),A=(()=>{let I=T.mid.z;for(let k=0;k<5;k++)i.torso(w),i.arm("L",{ref:"wrist",p:[.185,.05,I+r],d:[-.02,0,1],n:[-.75,-.6,0],e:[.1,-1,-.02],cf:6}),I=i.at("uarmB.L").z;return I})();U("plank",{dur:7.2,thumb:1,mat:[0,.8,.7,1.98],cam:[-80,8],pose:I=>{let k=u(I,3.6),H=xt(p+.22*(k-.5),.09,78);H.p-=9,H.nf=-9+k,H.br=k*1.3-.2,H.sv=[11,3,-5+k],H.A={};for(let z of Qt)H.A[z]={ref:"wrist",p:[Pt[z]*.185,.05,A+r],d:[Pt[z]*-.02,0,1],n:[Pt[z]*-.75,-.6,0],e:[Pt[z]*.1,-1,-.02],g:{fist:1},cf:6};return H}})}{let L=(e+n)*.9992,D=(k,H)=>{let z=90-k,st=it(-qt(z),Yt(z),0),X=it(-Yt(z),-qt(z),0),at=it(.62,.056,0),lt=at.clone().addScaledVector(st,L),gt=lt.clone().addScaledVector(X,-c),ut=at.clone().add(it(.02,.094,0));return{H:[gt.x,gt.y,0],p:0,r:z,br:H,F:{R:{ank:1,p:at,roll:z+4,to:0,k:[0,0,1],pitch:-4},L:{ank:1,p:ut,roll:z-3,to:0,k:[0,0,1],pitch:-4}}}},F=.054+s*.995,y=0,p=30;for(let k=0;k<24;k++){let H=(y+p)/2;m(D(H,0)).R.y>F?p=H:y=H}let w=y,T=m(D(w,0)).R,A=.205,I=Me(7.6,[[0,{d:1}],[.3,{d:1}],[1.25,{d:0}],[6.2,{d:0}],[7.3,{d:1}]]);U("sideplank",{dur:7.6,thumb:3,mat:[-.15,0,2,.75],cam:[6,9],T:I,pose:(k,H)=>{let z=H||I(k),st=u(k-1.2,3.8),X=D(w,st),at=A*z.d;X.H[1]-=at;let lt=Math.asin(at/L)/Se;X.r+=lt,X.nf=0,X.H[0]=.62-Math.sqrt(L*L-(X.H[1]-.056-c*qt(X.r))**2)+c*Yt(X.r)+.017*z.d,X.sl=z.d<.001?0:-v(0,60,Nt=>{X.sl=-Nt;let Lt=m(X).R;return Lt.y-.054-Math.sqrt(Math.max(0,(s*.995)**2-(Lt.x-T.x)**2))},14),X.nl=3-X.sl*.45,X.A={R:{ref:"wrist",p:[T.x,.04,r+.004],d:[0,-.03,1],n:[0,-1,0],e:[0,-1,-.05],g:{flat:.5,relax:.5},cu:8},L:{}};let gt=ae(vn(X.r)),ut=Ut(gt,it(.178,.08,.02)).add(fe(X.H));return X.A.L={ref:"palm",p:ut,d:Ut(gt,it(-.22,-.5,.84)),n:Ut(gt,it(-1,-.05,-.24)),e:Ut(gt,it(1,.25,-.55)),g:{flat:.8,relax:.2}},X}})}let St=.031,Rt=.062,Gt=(N={})=>({H:[0,St+e*.9995,0],p:65,sv:[5,0,-4],nf:-8,...N}),Kt=(N,L,D=0,F={})=>({ank:1,p:[Pt[N]*L,Rt+.012,D-Math.sqrt(n*n-.016**2)],pitch:158,to:-2,yaw:0,k:[0,-.6,1],...F}),rt=(N,L,D={})=>({ref:"palm",p:[Pt[N]*.205,.012,L],d:[Pt[N]*.03,0,1],n:[0,-1,0],e:[Pt[N]*.5,0,-1],g:{flat:1},...D}),ht=(N,L,D,F,y=14)=>N.p=v(25,110,p=>(N.p=p,N.A={[L]:rt(L,D,F)},C(N,L)-5),y),Tt=(()=>{let N=Gt(),L=.4;for(let D=0;D<6;D++)ht(N,"L",L+.058,{cf:4}),L=i.at("uarmB.L").z;return L})(),_t=(()=>{let N=Gt();return ht(N,"L",Tt+.058,{cf:4}),N.p})();{let D=Me(10,[[0,{l:0,b:.8}],[.2,{l:0,b:1}],[1.5,{l:1,b:.2}],[2.6,{l:1,b:.7}],[3.65,{l:1,b:.2}],[4.9,{l:0,b:.8}]]),F=Tt+.058;U("birddog",{reps:1,want:7,dur:10,thumb:2.6,mat:[0,.02,.7,1.72],cam:[-76,9],pose:y=>{let p=D(y),w=D(y-5),T=p.l,A=w.l,I=.028*(Zt(T,0,.35)-Zt(A,0,.35)),k=Gt({br:(p.b+w.b-.8)*.7});k.H=[-I*1,k.H[1],.004],k.p=_t,k.r=1.2*(A-T),ht(k,A>T?"R":"L",F,{cf:4},12),k.F={};for(let H of Qt){let z=H==="L"?T:A,st=fe(k.H).add(it(Pt[H]*c,0,0)),X=78,at=Dt(0,84.5,Zt(z,0,1)),lt=Dt(90,3,Math.pow(z,1.15)),gt=it(0,-Yt(at),-qt(at)),ut=it(0,-Yt(at+lt),-qt(at+lt)),Nt=it(Pt[H]*.115,St,0),Lt=st.clone().addScaledVector(gt,e*.9995).addScaledVector(ut,n*.9995),Xt=Kt(H,.115),W=Zt(z,0,.14),yt=Dt(Xt.p[0],Lt.x,W),nt=Dt(Xt.p[1],Lt.y,W)+0,ot=Dt(Xt.p[2],Lt.z,W);k.F[H]={...Xt,p:[yt,Math.max(nt,Xt.p[1])+.05*Math.sin(Math.PI*Math.min(1,z/.4)),ot],pitch:Dt(158,112,Zt(z,.1,1)),k:[0,-1,Dt(.7,.15,z)]}}k.A={};for(let H of Qt){let z=H==="R"?T:A;if(z<.001){k.A[H]=rt(H,F,{cf:4});continue}let st=m(k)[H],X=Zt(z,0,1),at=Dt(-6,96,X),lt=(s+r+.07)*Dt(.97,1.16,X*X),gt=it(st.x+Pt[H]*.01,st.y-lt*Yt(at),st.z+lt*qt(at)),ut=it(Pt[H]*.205,.012,F),Nt=Zt(z,0,.42),Lt=it(ut.x,ut.y,ut.z).lerp(gt,Nt);Lt.y=Math.max(Lt.y,.012)+.075*Math.sin(Math.PI*Math.min(1,z/.36))*(z<.36?1:0);let Xt=it(0,Dt(0,.12,X)-.06*Math.sin(Math.PI*Math.min(1,z*1.6))*(z<.625?1:0),1),W=80*Zt(z,.15,.9);k.A[H]={ref:"palm",p:Lt,d:Xt,n:[-Pt[H]*qt(W),-Yt(W),0],e:[Pt[H]*.6,-.5,-.5],g:{flat:1},cf:4,cu:10*X}}return k}})}{let N=y=>({a:5,b:0,c:-4,nf:-8,cf:4,br:.5,...y}),L=N({a:15,b:21,c:17,nf:30,cf:12,br:0}),D=N({a:-15,b:-13,c:-9,nf:-16,cf:-3,br:1}),F=Me(5.2,[[0,D],[.35,D],[2.35,L],[2.75,L],[4.95,D]]);U("catcow",{reps:1,dur:5.2,thumb:2.6,mat:[0,.02,.7,1.72],cam:[-90,5],pose:y=>{let p=F(y),w=F(y-.2),T=F(y-.35);p.sv=[p.a,w.b,w.c],p.nf=T.nf,p.F={L:Kt("L",.115),R:Kt("R",.115)},p.br=w.br;let A=Tt+.058,I=0;for(let k=0;k<4;k++){p.H=[0,St+Math.sqrt(e*e-I*I)*.9995,I],ht(p,"L",A,{cf:w.cf},15);let H=Tt-i.at("uarmB.L").z;I=Math.max(-.02,Math.min(.02,I+H*.7))}p.A={};for(let k of Qt)p.A[k]=rt(k,A,{cf:w.cf});return p}})}{let N=f("L",.11,.435,4),L=-.105,D=Me(8.6,[[0,{a:-1,p:9,tk:0,b:0}],[.3,{a:-1,p:9,tk:0,b:0}],[1.25,{a:-1,p:-8,tk:1,b:.4}],[1.6,{a:-1,p:-8,tk:1,b:.5}],[3,{a:12,p:-8,tk:1,b:1}],[4.7,{a:12.8,p:-8,tk:1,b:0}],[5.9,{a:13.4,p:-8,tk:1,b:1}],[7,{a:14,p:-8,tk:1,b:0}],[8.3,{a:-1,p:9,tk:0,b:.4}]]);U("hipstretch",{dur:8.6,keyT:[.1,1.45,5],thumb:5,mat:[0,0,.7,1.45],cam:[-84,6],T:D,pose:(F,y)=>{let p=y||D(F),w={p:p.p,sv:[Dt(-9,5,p.tk),Dt(-2,2,p.tk),0],br:p.b,nf:1},T=it(L,St,0),A=T.clone().add(it(L*-1-c,e*Yt(p.a),e*qt(p.a)));w.H=[0,A.y,A.z],w.F={L:N,R:{...Kt("R",.105),k:[0,-.4,1]}},w.F.R.p=[L,Rt+.012,-Math.sqrt(n*n-.016**2)],w.A={},i.torso(w),i.leg("L",N,w);let I=i.at("thighB.L"),k=i.at("shin.L"),H=k.clone().sub(I).normalize(),z=it(0,-H.z,H.y);z.y<0&&z.negate();for(let st of Qt){let X=k.clone().addScaledVector(H,st==="L"?-.075:-.1).addScaledVector(z,st==="L"?.066:.072);X.x+=st==="L"?.03:-.045,w.A[st]={ref:"palm",p:X,d:H.clone().add(it(-Pt[st]*.28,-.12,0)),n:z.clone().negate().add(it(-Pt[st]*.25,0,0)),e:[Pt[st]*1,-.4,-.7],g:{flat:.5,relax:.5},cf:5}}return w}})}{let N=Me(9,[[0,{b:0}],[2.2,{b:1}],[4.5,{b:0}],[6.7,{b:1}]]),L=(A,I)=>({ref:"palm",p:[Pt[A]*.205,.012,I],d:[Pt[A]*.04,0,1],n:[0,-1,0],e:[Pt[A]*1,.05,-.1],g:{flat:1},cf:4}),D=27,F=v(.4,1.2,A=>14-C({H:[0,St+.014+e*qt(D),-e*Yt(D)],p:84,sv:[14,9,-8],A:{L:L("L",A)}})),y,p=.072+e*qt(27),w=(A,I)=>({ank:1,p:[Pt[A]*.085,Rt+.004,I],pitch:172,to:6,k:[Pt[A]*.55,.1,1]}),T=()=>v(-.62,-.4,A=>{let I={H:[0,p,-e*Yt(27)],p:84,sv:[14,9,-8]};return i.torso(I),i.leg("L",w("L",A),I),i.at("shin.L").y-St+.006});U("childpose",{dur:9,thumb:0,mat:[0,.19,.75,1.76],cam:[-78,13],pose:A=>{let I=N(A).b,k=27,H={H:[0,p+.004*I,-e*Yt(k)],p:84-I*.8,sv:[14,9+I*1.4,-8],nf:-10,br:I*1.5};H.F={};for(let z of Qt)H.F[z]=w(z,y??=T());H.A={};for(let z of Qt)H.A[z]=L(z,F);return H}})}{let N=Me(6.4,[[0,{a:0,b:1}],[.7,{a:1,b:0}],[1.6,{a:1,b:.8}],[2.5,{a:1,b:.2}],[3.2,{a:0,b:.8}],[3.9,{a:-1,b:0}],[4.8,{a:-1,b:.8}],[5.7,{a:-1,b:.2}]]),L={H:[0,.855,.385],p:139,sv:[5,-2,-6]},D=m(L).mid,F=(p,w)=>({ref:"palm",p:[Pt[p]*.22,.012,w],d:[Pt[p]*.04,0,1],n:[0,-1,0],e:[Pt[p]*1,-.3,0],g:{flat:1},cu:2}),y=v(D.z+.1,D.z+.7,p=>4-C({...L,A:{L:F("L",p)}}));U("downdog",{dur:6.4,thumb:0,mat:[0,.62,.75,1.75],cam:[-86,5],T:N,pose:(p,w)=>{let T=w||N(p),A={H:[0,.855,.385],p:139,sv:[5,-2,-6],nf:2,br:T.b*.8,r:-T.a*.7};A.F={};for(let I of Qt){let k=.5+.5*T.a*Pt[I];A.F[I]={p:[Pt[I]*.12,0,.15],to:2,hl:Dt(0,30,k),stand:1,k:[Pt[I]*.05,-.3,1]}}A.A={};for(let I of Qt)A.A[I]=F(I,y);return A}})}{let w=function(T){let A=p(T);return A.H=Object.values(A.H),A.H[0]=.02*Zt(A.hl,0,46),A.r=-1.6*Zt(A.fy,0,.07),A.sl=1.2*Zt(A.fy,0,.07),A.y=-1.5*Zt(-A.fz,0,.8),A.F={L:f("L",.115,0,4),R:{p:[N.p[0],A.fy,A.fz],to:4,hl:A.hl,pitch:A.fp,k:[-.02,-.05,1]}},A.br=A.b*.7,A.nf=-1+(p(T-.1).p-A.p)*.3,A.nt=1.5*Zt(-A.fz,0,.8),A.A={L:L("L",A),R:L("R",A)},A},N=f("R",.115,0,4),L=(T,A)=>{let I=ae(Ue(A.y||0),Ge(A.p||0));return{ref:"palm",p:Ut(I,it(Pt[T]*.178,.085,.02)).add(fe(A.H)),d:Ut(I,it(-Pt[T]*.22,-.45,.86)),n:Ut(I,it(-Pt[T],-.05,-.24)),e:Ut(I,it(Pt[T]*1,.12,-.62)),g:{flat:.8,relax:.2}}},D=(T,A,I,k,H,z,st,X=0)=>({H:[0,T,A],p:I,fz:k,fy:H,hl:z,fp:st,b:X}),F=_(1,2,.115),y=[0,.452,-.405],p=Me(3.8,[[0,D(F[1],F[2],0,N.p[2],0,0,0,1)],[.16,D(F[1]-.004,-.002,.6,N.p[2]-.004,.003,13,0,1)],[.34,D(F[1]-.022,-.018,1.6,.03,.038,34,7)],[.56,D(.84,-.088,2.8,-.33,.07,46,8)],[.76,D(.752,-.2,3.6,-.7,.034,51,2)],[.9,D(.69,-.268,4,-.83,0,53,0)],[1.3,D(.575,-.35,5,-.83,0,61,0)],[1.78,D(y[1],y[2],6,-.83,0,68,0)],[2,D(y[1],y[2],6,-.83,0,68,0)],[2.42,D(.625,-.315,6.5,-.83,0,59,0)],[2.66,D(.726,-.232,5.5,-.8,.012,52,2)],[2.9,D(.838,-.1,4,-.48,.066,43,9)],[3.12,D(.908,-.024,2,-.06,.046,24,8)],[3.34,D(F[1]-.004,-.001,.6,N.p[2]-.01,.01,7,2)],[3.5,D(F[1],F[2],0,N.p[2],0,0,0)]]);U("lunge",{reps:1,want:6.8,dur:7.6,thumb:1.8,cam:[68,7],pose:T=>T<3.8?w(T):J(w(T-3.8))})}let Vt=(N,L,D,F,y=1)=>{let p=90*L,w=90*L,T=f(N,D,0,5),A=e*qt(p),I=F-e*Yt(p),k=-p*.92*(1-Zt(L,.12,.88)),H=it(Pt[N]*D,I-n*Yt(k),.012*(1-L)+A+n*qt(k)*1);return{base:T,an:H,pitch:14*Math.sin(Math.min(1,L)*Math.PI)*y+8*L}},Wt=(N,L,D,F)=>{let y=Vt(N,Math.max(L,0),D,F),p=y.base,w=Zt(L,0,.22),T=Zt(L,.06,.36),A=26*Math.sin(Math.PI*Math.min(1,L/.5))*(L<.5?1:0);if(L<=5e-4)return{...p};let I=i.S[N],k=it(0,0,0),H=y.pitch+A*.7,z=Ue(Pt[N]*5),st=it(0,i.r("toe.L").y-o,a),X=y.an.clone().add(Ut(ae(z,Ge(H)),st)),at=X.add(Ut(ae(z,Ge(H-A)),it(0,-i.r("toe.L").y,0))).add(k),lt=it(Dt(p.p[0],at.x,T),Dt(0,at.y,w)+.042*Zt(L,0,.07)*(1-Zt(L,.12,.34)),Dt(p.p[2],at.z,T));return lt.y=Math.max(lt.y,0),{p:lt,to:5,hl:A,pitch:H-A,ko:0,k:[Pt[N]*.03,.2,1]}};{let D=Me(2.6,[[0,{u:0}],[.16,{u:0}],[.6,{u:1}],[.8,{u:1}],[1.24,{u:0}]]);U("carrymarch",{dur:2.6,thumb:.7,cam:[-14,5],pose:F=>{let y=D(F).u,p=D(F-1.3).u,w=Me(2.6,[[0,{x:0}],[.3,{x:1}],[1,{x:1}],[1.3,{x:0}],[1.3+.3,{x:-1}],[1.3+1,{x:-1}]])(F).x,T=_(.5,1.2,.1),A={H:[-.03*w,T[1]-.004,.005],p:-.4*Math.max(y,p),r:-1.5*(y-p),sl:1.4*(y-p),y:1.6*(y-p),st:-1.8*(y-p),br:u(F,2.6)*.6,nf:.8*Math.max(y,p),nl:.4*(y-p)};A.F={L:Wt("L",y,.1,A.H[1]),R:Wt("R",p,.1,A.H[1])};let I=m(A),k=it(-qt(9.5),-Yt(9.5),.02),H=st=>({p:st,d:k,n:[Yt(9.5),-qt(9.5),0],e:[-.3,0,-1],g:{grip:1},cu:-3}),z=V(A,"R",I.R.clone().addScaledVector(k,.6),k,H,3);return A.A={R:H(z),L:g("L",{f:2+5*(D(F-1.3-.09).u-D(F-.09).u),a:14+2*Math.max(y,p),e:13+4*D(F-1.3-.14).u,g:{relax:.6,fist:.4}})},A.B={p:z,a:[0,0,1],u:[0,1,0]},A}})}{let D=Me(1.3,[[0,{u:0}],[.31,{u:.85}],[.35,{u:.855}],[.645,{u:0}]]),F=Me(1.3,[[0,{x:0,s:0,y:0}],[.3,{x:1,s:1,y:1}],[.65,{x:0,s:0,y:0}],[.65+.3,{x:-1,s:-1,y:1}]]);U("march",{dur:1.3,fps:40,thumb:.32,cam:[-36,6],pose:y=>{let p=D(y).u,w=D(y-.65).u*.97,T=F(y),A=F(y-.035),I=F(y-.085),k=_(2,5,.095),H={H:[-.024*T.x,k[1]-.012+.009*T.y,.006],p:1.5-1.2*T.y,y:3.5*T.s,st:-8*A.s,r:-2*T.x,sl:2*A.x,br:.3,nf:-.5+1.4*F(y-.07).y};H.F={L:Wt("L",p,.095,H.H[1]),R:Wt("R",w,.095,H.H[1])},H.nt=4.2*I.s;let z=(st,X)=>({fk:1,f:3+27*st,a:13-2*st,e:86+15*X,r:4,t:6+4*X,g:{fist:.75,relax:.25}});return H.A={R:z(A.s,I.s),L:z(-A.s*.96,-I.s)},H}})}{let y=-(a+.055),p=(w,T)=>{T=(T%1+1)%1;let A=6,I=.075,k=Pt[w]*(I+a*qt(A)),H=yt=>.262+a-1.2*1.04*yt;if(T<.58){let yt=-20*(1-Zt(T,0,.1)),nt=62*Zt(T,.31,.58+.02),ot=H(T)+y;return{p:yt<0?[k,-y*qt(-yt),ot-y*Yt(yt)]:[k,0,H(T)],to:A,pitch:yt,hl:nt,k:[Pt[w]*.05,0,1]}}let z=(T-.58)/(1-.58),st=H(.58),X=.262+a+y-y*Yt(20),at=z*z*(3-2*z),lt=-1.2*1.04*(1-.58),gt=1-at,ut=st*gt+X*at+lt*(z*(1-z)**2)+lt*-(z*z*(1-z)),Nt=62*Zt(.58,.31,.58+.02),Lt=.062*z*z*Math.pow(1-z,1.7)/.0665+-y*qt(20)*Zt(z,.3,1),Xt=Nt*(1-Zt(z,.08,.62)),W=24*Zt(z,0,.3)*(1-Zt(z,.3,.74))-20*Zt(z,.52,1);return{p:[k,Lt,ut],to:A,pitch:W,hl:Xt,k:[Pt[w]*.05,.1,1]}};U("walk",{dur:1.04,fps:48,thumb:.52,cam:[-68,5],tread:1.2,pose:w=>{let T=2*Math.PI,A=(X,at)=>{let lt=Math.cos(X*T),gt=Math.sin((X-.06)*T),ut={H:[.021*gt,at,.006*Math.cos((X-.1)*2*T)],p:3.5+.9*Math.cos((X-.05)*2*T),y:-5.5*lt,r:2.4*gt,st:12*Math.cos((X-.03)*T),nt:-5.6*Math.cos((X-.05)*T),nf:-2.4-.9*Math.cos((X-.12)*2*T),br:.3,sl:-2.6*Math.sin((X-.09)*T),nl:.3*gt};return ut.F={L:p("L",X),R:p("R",X+.5)},ut},I=w/1.04,k=A(I,.9314+.0026*Math.cos(2*T*(I-.28))),H=(X,at)=>({fk:1,f:-2+26*X,a:8,e:60+20*at,r:8,t:8+5*at,g:{fist:.55,relax:.45},cu:-2}),z=Math.cos((I-.03)*T),st=Math.cos((I-.1)*T);return k.A={R:H(z,st),L:H(-z*.97,-st)},k}})}let Ft=(N=12)=>Me(N,[[0,{u:0,b:.2}],[.3,{u:0,b:.6}],[3.1,{u:.93,b:.1}],[4.8,{u:.935,b:1}],[6.6,{u:.97,b:0}],[8.1,{u:.972,b:1}],[N-2.3,{u:1,b:0}],[N-.2,{u:0,b:.2}]]),$t=(N,L)=>U(N,{dur:12,fps:12,...L}),ct=(N,L,D)=>N.clone().addScaledVector(L,D);{let N=Ft(),L={...f("L",.13,.4,6),lying:1};$t("hamstring",{thumb:7,mat:[0,-.05,.7,1.72],cam:[-78,9],T:N,pose:(D,F)=>{let y=F||N(D),p=dt({nf:5,br:y.b*.8}),w=Dt(83,91,y.u),T=Dt(54,16,y.u),A=it(-c,.098,0),I=it(0,qt(w),Yt(w)),k=w-T,H=ct(A,I,e*.9995),z=H.clone().add(it(0,qt(k),Yt(k)).multiplyScalar(n*.9995));p.F={L,R:{ank:1,p:z,k:[0,1,-1.2],rel:12}};let st=it(0,-Yt(w),qt(w)),X=ct(A,I,e*.48);p.A={};for(let at of Qt){let lt=Pt[at];p.A[at]={ref:"wrist",p:ct(X,st,.016).add(it(lt*.112,0,0)).addScaledVector(I,lt*.012),d:st.clone().add(it(-lt*.3,0,0)).addScaledVector(I,.25),n:it(-lt,0,0).addScaledVector(st,-.35),e:[lt*.9,.1,.1],g:{relax:.75,grip:.25},cf:15,cu:-3}}return p}})}{let N=Ft();$t("figurefour",{thumb:7,mat:[0,-.05,.7,1.72],cam:[-74,26],T:N,pose:(L,D)=>{let F=D||N(L),y=dt({nf:5,br:F.b*.8}),p=Dt(82,98.5,F.u),w=Dt(92,100,F.u),T=it(c,.098,0),A=it(0,qt(p),Yt(p)),I=p-w,k=ct(T,A,e*.9995),H=k.clone().add(it(0,qt(I),Yt(I)).multiplyScalar(n*.9995)),z=it(0,Yt(p),-qt(p)),st=z.clone().negate(),X=ct(T,A,e*.8).addScaledVector(z,.098).add(it(.045,0,0));y.F={L:{ank:1,p:H,k:[0,1,-.3],rel:14},R:{ank:1,p:X,k:[-1,.25,.3],rel:-4}};let at=ct(T,A,e*.5);y.A={};for(let lt of Qt){let gt=Pt[lt];y.A[lt]={ref:"wrist",p:ct(at,st,.016).add(it(gt*.112,0,0)).addScaledVector(A,gt*.012),d:st.clone().add(it(-gt*.3,0,0)).addScaledVector(A,.2),n:it(-gt,0,0).addScaledVector(st,-.35),e:[gt*.9,.1,.1],g:{relax:.75,grip:.25},cf:15,cu:-3}}return y}})}{let N=Ft(),L=.345,D=-.52,F=0,y=e+n,p=1.33;$t("calf",{thumb:7,cam:[-112,7],wall:{x:0,z:L,w:.95,h:1.72,plane:[2,-1,L]},T:N,pose:(w,T)=>{let A=T||N(w),I=Dt(18.5,25,A.u),k=.1,H=Math.sqrt((y*.9985)**2-(k-c)**2),z={H:[0,o+H*Yt(I),D+H*qt(I)],p:Dt(7,13,A.u),nf:-4,br:A.b*.7,F:{R:f("R",k,D,0),L:f("L",k,F,4)}};z.A={};for(let st of Qt){let X=Pt[st];z.A[st]={ref:"palm",p:[X*.2,p,L-.012],d:[0,1,0],n:[0,0,1],e:[X*.35,-1,-.25],g:{flat:1},cu:-4,cf:2}}return z}})}{let N=Ft(),L=-.745,D={L:f("L",.13,-.03,14),R:f("R",.13,.03,-4)},F=[L+.012,1.395,-.235];$t("chest",{thumb:7,cam:[38,9],wall:{x:L,z:-.32,w:1.15,h:1.78,turn:1,plane:[0,1,L]},T:N,pose:(y,p)=>{let w=p||N(y),T=Dt(-20,8,w.u),A={H:[0,_(1,4,.13)[1]-.004,0],p:1,y:T*.55,st:T*.45,nt:T*.15+6*w.u,nf:0,br:w.b*.9,F:D};return A.A={L:g("L",{a:10,e:12}),R:{ref:"palm",p:F,d:[0,.45,-.89],n:[-1,0,0],e:[0,-.55,-1],g:{flat:1},cu:-9}},A.H[0]=v(-.12,.14,I=>(A.H[0]=I,7-C(A,"R")),14),A}})}{let L=Ft(),D=x(.205,0,24);$t("squathold",{thumb:7,cam:[-34,7],T:L,pose:(F,y)=>{let p=y||L(F),w={H:_(Dt(26,30,p.u),Dt(119,131,p.u),.205),p:Dt(40,32,p.u),sv:[3,2,Dt(1,-2,p.u)],nf:Dt(-22,-18,p.u),br:p.b*.9},T={ko:Dt(3,9,p.u)};w.F={L:{...D.L,...T},R:{...D.R,...T}},i.torso(w);for(let A of Qt)i.leg(A,w.F[A],w);w.A={};for(let A of Qt){let I=Pt[A],k=i.at("shin."+A),H=i.at("thighB."+A),z=k.clone().lerp(H,.1).add(it(-I*.08,.03,-.005)),st,X=m(w)[A];for(let at=0;at<5;at++){let lt=ct(X,z.clone().sub(X).normalize(),s),gt=I*.016,ut=gt-lt.x,Nt=Math.sqrt(Math.max(.01,r*r-ut*ut)),Lt=lt.clone().add(it(ut,Nt*.9,Nt*.436));st={ref:"wrist",p:Lt,d:[-I*.02,.93,.36],n:[-I,0,0],e:lt.clone().sub(X.clone().add(Lt).multiplyScalar(.5)),g:{flat:1},cu:-4,cf:6},i.arm(A,st),X=i.at("uarmB."+A)}w.A[A]=st}return w}})}{let L=Tt+.058,D=(I,k,H,z)=>({u:I,w:k,h:H,b:z}),F=Me(13,[[0,D(0,0,0,.3)],[.3,D(0,0,0,.8)],[1.1,D(.1,.16,1,.6)],[2.2,D(.55,.66,.5,.3)],[3.4,D(.95,.97,0,0)],[5.1,D(.955,.975,0,1)],[6.9,D(.98,.99,0,0)],[8.5,D(.982,.99,0,1)],[10.1,D(1,1,0,0)],[11.2,D(.55,.6,.6,.3)],[12.2,D(.08,.12,.9,.4)],[12.9,D(0,0,0,.3)]]),y=(I,k,H)=>{let z=I.u,st=Gt({br:I.b*.8});st.H=[Dt(0,.01,z),St+e*.9995-.006*z,Dt(0,-.045,z)],st.p=Dt(_t,k,z),st.sv=[Dt(5,8,z),Dt(0,6,z),Dt(-4,-2,z)],st.r=-6*z,st.st=42*z,st.nf=Dt(-8,-5,z),st.hq=ae(Ue(-6),Ge(H),en(it(0,1,0),it(0,0,1)),Ue(-12)),st.hw=Zt(z,0,1),st.F={L:Kt("L",.125),R:Kt("R",.125)};let X=m(st),at=it(-.205,.012,L),lt=it(X.R.x+.6,.034,X.R.z+.12),gt=at.clone().lerp(lt,I.w);gt.y+=.05*I.h*(1-.4*z);let ut=180*Zt(I.w,.1,.8);return st.A={L:rt("L",L-.02,{p:[.275,.012,L-.02],e:[1,.3,-.5],cf:4}),R:{ref:"palm",p:gt,d:it(.03,0,1).lerp(it(1,0,.22),Zt(I.w,0,.7)),n:[0,-Yt(ut),p*qt(ut)],e:[-.25,.12,-1],g:{flat:1-.5*z,relax:.01+.5*z},cf:Dt(4,0,z),cu:-8*z}},st},p=-1,w=D(1,1,0,0),T,A;$t("threadneedle",{dur:13,thumb:9,mat:[.13,.02,1.14,1.72],cam:[52,14],T:F,pose:(I,k)=>{if(T===void 0)for(let H=0,z=20;H<3;H++)T=v(80,125,st=>{let X=y(w,st,z);return i.torso(X),i.arm("R",X.A.R),.066-i.at("uarmB.R").y}),A=z=v(-20,60,st=>(i.torso(y(w,T,st)),.084-i.at("head").add(Ut(i.Q("head"),it(0,.085,.035))).y));return y(k||F(I),T,A)}})}{let L=Ft(11),D=.124,F=w=>{let T=A=>({ank:1,p:[Pt[A]*w,.074,-Math.sqrt((e+n)**2*.998-9e-4)],pitch:156,to:-2,k:[0,-1,.02]});return{L:T("L"),R:T("R")}},y,p=w=>({H:[0,D,0],p:Dt(92,89,w),sv:[Dt(-4,-17,w),Dt(-5,-15,w),Dt(-3,-11,w)],nf:Dt(2,-14,w)});$t("cobra",{dur:11,thumb:6,mat:[0,-.13,.7,1.98],cam:[-66,9],T:L,pose:(w,T)=>{let A=T||L(w),I=p(A.u);I.br=A.b*.6,I.F=F(.11),y??=m(p(0)).mid.z+.035,I.A={};for(let k of Qt)I.A[k]={ref:"palm",p:[Pt[k]*.225,.012,y],d:[Pt[k]*.04,0,1],n:[0,-1,0],e:[Pt[k]*.3,.2,-1],g:{flat:1},cu:-5,cf:-3};return I}})}{let N=Ft();$t("butterfly",{thumb:7,mat:[0,.12,1.05,1],cam:[-30,13],T:N,pose:(L,D)=>{let F=D||N(L),y={H:[0,.104,0],p:Dt(-4,12,F.u),sv:[4,2,Dt(1,0,F.u)],nf:Dt(0,-4,F.u),br:F.b};y.F={},y.A={};for(let p of Qt){let w=Pt[p],T=it(w*.104,.056,.315);y.F[p]={ank:1,p:T,roll:-w*84,pitch:0,to:4,k:[w,Dt(.62,.4,F.u),.12]},y.A[p]={ref:"grip",p:[w*.085,.144,.332],d:[-w*.12,-.62,.75],n:[-w*.25,-.8,-.5],e:[w*1,-.1,-.35],g:{relax:.7,grip:.3},cf:6}}return y}})}for(let N of Object.values(S))if(N.lean){let L=N.pose,D=N.lean,F=N.k||1;N.pose=y=>{let p=L(y);return p.nf=(p.nf||0)+.24*(D(y*F-.1)-D(y*F)),p.nt=(p.nt||0)+1.1,p.nl=(p.nl||0)+.7,p}}Object.entries({sideplank:[1.25,6.2],hipstretch:[3,7],hamstring:[3.1,9.7],figurefour:[3.1,9.7],calf:[3.1,9.7],chest:[3.1,9.7],squathold:[3.1,9.7],threadneedle:[3.4,10.1],cobra:[3.1,8.7],butterfly:[3.1,9.7]}).forEach(([N,[L,D]])=>{S[N].in=L,S[N].out=D});let B=((N,L,D=.045)=>{let F;return y=>{let p=y?{p:-1,nf:1,H:_(1,2,N)}:{nf:-8,H:_(10,69,N)};p.F=x(N,0,L),p.br=.4;let w=y?.72:.232,T=y?.185:D,A=H=>{let z=m(p),st=b(p,it(0,H.y,H.z),[0,H.y-z.mid.y,H.z-z.mid.z]);return st.L.cu=st.R.cu=-2,st};y||(p.p=F??=v(52,80,H=>(p.p=H,p.A=A(it(0,w,T)),C(p,"R")-3.5)));let I=m(p),k=y?V(p,"R",it(-.0455,I.mid.y-.6,T),[0,-1,0],H=>A(H).R):it(0,w,T);return k.x=0,p.A=A(k),p.B={p:k,a:[1,0,0],u:[0,1,y?.1:0]},p}})(.185,20,.05);S.goblet.down=()=>B(0),S.goblet.via=()=>B(1),S.deadlift.down=()=>S.deadlift.pose(0),S.row.down=()=>S.row.pose(0,1);{let N,L=(D,F)=>{let y=m(D),p=it(-.265,.232,.015),w=p.clone().sub(y.R);return{p,A:{p,d:w,n:[1,0,0],e:[-.4,0,-1],g:{grip:1},cu:-3,cf:F||0}}};S.carrymarch.down=()=>{let D={H:_(20,88,.1),nf:-16,br:.4,sl:0,F:{L:f("L",.1,0,5),R:f("R",.1,0,5)}},F=y=>{D.p=y;let p=L(D);return D.A={R:p.A,L:g("L",{f:y*.8,a:12,e:16})},D.B={p:p.p,a:[0,0,1],u:[0,1,0]},D};return N??=v(20,75,y=>C(F(y),"R")-4),F(N)}}{let N=D=>S[D].pose(0);S.plank.from=()=>{let D=S.plank.pose(0),F=.135;D.H[1]-=F*.72,D.H[2]+=0,D.p+=3;for(let p of Qt)D.F[p]={...D.F[p],k:[0,-1,0]};let y=m(S.plank.pose(0)).mid;for(let p=0;p<3;p++){let w=m(D).mid;D.H[2]+=y.z-w.z,D.p+=(Math.asin((y.y-D.H[1])/l.y)-Math.asin((w.y-D.H[1])/l.y))/Se*-1}return D};let L=(D,F,y,p={})=>{let w=Gt({br:.4});w.p=_t,w.F=D,w.A={};for(let T of Qt)w.A[T]=rt(T,y,{p:[Pt[T]*F,.012,y],cf:4,...p});return w};S.childpose.from=()=>{let D=S.childpose.pose(0);return L({L:Kt("L",.09),R:Kt("R",.09)},.205,Tt+.058)},S.downdog.from=()=>{let D=S.downdog.pose(0),F=D.A.L.p[2],y=Gt({br:.4}),p=F-.05-(Tt+.058);y.H[2]+=p,y.p=_t-2,y.A={},y.F={};for(let T of Qt)y.A[T]={...D.A[T],cu:0,cf:4},y.F[T]={p:[Pt[T]*.12,0,.15],to:2,hl:62,k:[0,-1,.35]};let w=m(y).mid;y.H[2]+=F-.05-w.z-.01,i.torso(y);for(let T of Qt)i.arm(T,y.A[T]),i.S[T].armErr>0&&(y.H[1]-=i.S[T].armErr*.75);return y}}S.walk.from=()=>({...S.march.pose(0),A:{L:g("L"),R:g("R")},y:0,st:0,nt:0});let It=(N,L,D,F)=>Math.sin(N/L*6.283)*.55+Math.sin(N/D*6.283+1.3)*.3+Math.sin(N/F*6.283+4.1)*.15,pt={L:f("L",.115,.035,15),R:f("R",.125,-.02,11)};return Object.defineProperty(S,"easy",{enumerable:!1,value:(N,L,D=0,F=0)=>{let y=1-F,p=Math.max(-1,Math.min(1,It(N,11.3,17.9,7.1)*1.9))*y,w=u(N,4.1),T={br:w*1.1,F:pt},A=-.008+.034*p,I=p>0?"L":"R",k=I==="L"?.115:.125;T.r=-2.6*p,T.sl=3.4*p,T.y=2.2*It(N+3,13.7,9.1,23)*y,T.p=2-w*.5,T.sv=[-1.5,1,2-w*1.6],T.st=-1.5*T.y;let H=(e+n)*.9975,z=k-c-.034*Math.abs(p);T.H=[A,o+Math.sqrt(H*H-z*z)-.006-.008*(1-Math.abs(p)),.008+.006*It(N+9,8.3,14.9,5.3)*y],T.nf=3+5*Zt(It(N+5,19.3,12.1,31),.2,.8)*y,T.nt=9*It(N+14,15.7,23.3,9.9)*y-T.y,T.nl=-.6*T.r;let st=ae(Ue(T.y),Ge(T.p),vn(T.r)),X=fe(T.H);T.A={};for(let at of Qt){let lt=Pt[at],gt=Math.sin(N*6.283*2.7+(at==="L"?.9:0))*D,ut=Math.sin(N*6.283*2.7+1.9+(at==="L"?.7:0))*D;T.A[at]=L?{fk:1,f:1+4*D+gt*3,a:9+7*D+ut*3,e:13+9*D+ut*7,r:14+gt*14,t:12+gt*24,g:{relax:1},cu:-2+gt*1.5}:{ref:"palm",p:Ut(st,it(lt*.19,.088,.022)).add(X),d:Ut(st,it(-lt*.22,-.42,.88)),n:Ut(st,it(-lt,-.05,-.24)),e:Ut(st,it(lt,.1,-.6)),g:{flat:.6,relax:.4},cu:-3+w*1.5}}return T}}),S}var Cs=13,is=`
precision highp float; precision highp int; precision highp sampler2DShadow;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
// how the cloth lies. P: bind pose in decimetres, q: how much it is squashed here. Returns decimetres
float folds(vec3 P,float q,float part){
  float x=abs(P.x),n1=noise(P*1.35+7.*step(0.,P.x)),n2=noise(P*.8+31.);
  if(part==5.){
    float arm=ss(1.75,2.15,x)*ss(2.,3.,P.y),a=atan(P.x,P.z+.35),low=ss(4.6,1.2,P.y);
    float h=sin(a*8.+P.y*(.9+.5*sign(P.x)*n2)+5.*n1)*.030*low*(1.-arm);
    h+=sin((P.y*1.2+x*2.1)*2.3+4.5*n1)*.022*ss(5.4,4.2,abs(P.y-4.6)+4.2)*ss(.7,1.5,x)*(1.-arm);
    h+=sin((x*.75-P.y*.95)*3.4+P.z*2.4+4.*n1)*.026*arm;
    float s=clamp(q*2.6-.12,0.,1.),r=1.-abs(sin(P.y*3.1+2.6*n1+.5*sin(a*2.)));
    return h+s*(1.-arm)*.115*(r*r-.34)+s*arm*.07*(1.-abs(sin((x*.75-P.y*.95)*4.5+3.*n1))-.4);
  }
  float s=clamp(q*2.2-.1,0.,1.),t=P.y+x*.25;
  return sin(t*3.2+P.z*1.6+5.*n1)*.020+sin(atan(x-1.15,P.z)*4.+P.y*.8+4.*n2)*.026*ss(.4,-2.,P.y)+s*.075*(1.-abs(sin(t*3.6+3.*n1))-.42);
}`,Kr=`uniform float flipX;uniform vec4 capA[${Cs}],capB[${Cs}];`,xc=`
float limbs(vec3 p,vec3 n,float me){float o=1.;for(int i=0;i<${Cs};i++){if(abs(float(i)-me)<.5)continue;vec3 a=capA[i].xyz,b=capB[i].xyz-a,v=p-a;float r=capA[i].w,t=clamp(dot(v,b)/max(dot(b,b),1e-5),0.,1.);v=b*t-v;float d=length(v),k=r/max(d,r*.8);o*=1.-.62*max(0.,dot(n,v/max(d,1e-4))+.12)/1.12*k*k*ss(r*5.,r*1.5,d);}return o;}`,oh=`
uniform highp sampler2D nodes;uniform float uBlink,bench,cloth;uniform vec2 benchZ;uniform vec3 wall;uniform vec3 shank[4];
in vec4 ni,nw;in vec3 blink;in float part;
void bend(inout vec3 p,inout vec3 n,out float q){
  p+=blink*uBlink;mat3x4 m=mat3x4(0.);q=0.;
  for(int i=0;i<4;i++){float w=nw[i];if(w<=0.)continue;int k=int(ni[i]+.5),x=(k%128)*4,y=k/128;m[0]+=w*texelFetch(nodes,ivec2(x,y),0);m[1]+=w*texelFetch(nodes,ivec2(x+1,y),0);m[2]+=w*texelFetch(nodes,ivec2(x+2,y),0);q+=w*texelFetch(nodes,ivec2(x+3,y),0).x;}
  vec3 r=p;p=vec4(p,1.)*m;n=normalize(n*mat3(m[0].xyz,m[1].xyz,m[2].xyz));
  if(part==5.||part==6.)p+=n*folds(r*10.-vec3(0.,8.4,0.),q,part)*.1*cloth;
  if(part==6.)for(int i=0;i<4;i+=2){vec3 k=shank[i],d=shank[i+1]-k;float t=dot(p-k,d)/dot(d,d);if(t>.02&&t<.8){vec3 e=p-k-t*d;float l=max(length(e),1e-5),R=.068*min(1.,(t-.02)/.12);if(l<R)p+=e*(R/l-1.);}}
  float fl=bench>0.&&p.z>benchZ.x&&p.z<benchZ.y?bench:0.;if(p.y<fl)p.y=fl+(p.y-fl)*.02;
  if(wall.x>-.5){int a=int(wall.x+.5);float e=(p[a]-wall.z)*wall.y;if(e<0.)p[a]=wall.z+wall.y*e*.02;}
}`,gc=i=>`${is}${i?Kr+oh+xc:""}
uniform mat4 sun;out vec3 vW,vN,vR;out vec4 vD;out float vQ;out vec3 vS;flat out float vP;
${i?"in vec3 aux;in float limb;":"in vec3 tint;"}
void main(){
  vec3 p=position,n=normal;vR=position;vQ=0.;
  ${i?"bend(p,n,vQ);vD=vec4(aux.x,aux.yz*.635,limbs(p,n,limb)*(1.-.5*max(0.,-n.y)*exp(-max(p.y,0.)*6.)));vP=part;":"vD=vec4(1.,0.,0.,1.);vP=tint.x;"}
  vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;vec4 s=sun*vec4(vW+normalize(vN)*.006,1.);vS=s.xyz/s.w*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;
}`,_c=`
uniform vec3 eye,keyD,keyC,sky,low,fillD,fillC,rimD,rimC;uniform float expo,taps,texel,soft;uniform sampler2DShadow shade;
in vec3 vW,vN,vR,vS;in vec4 vD;in float vQ;flat in float vP;out vec4 outC;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sunlit(vec3 s,float r){
  if(any(greaterThan(abs(s-.5),vec3(.4995))))return 1.;float a=ign(gl_FragCoord.xy)*6.2832,o=0.;int n=int(taps);
  for(int i=0;i<n;i++){float q=sqrt((float(i)+.5)/taps),t=float(i)*2.39996+a;o+=texture(shade,vec3(s.xy+vec2(cos(t),sin(t))*q*r*texel,s.z-.0011-q*r*.00006));}return o/taps;
}
vec3 bump(vec3 N,float h){vec3 x=dFdx(vW),y=dFdy(vW),a=cross(y,N),b=cross(N,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
vec3 film(vec3 x){x*=expo;vec3 y=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);return mix(vec3(dot(y,vec3(.2126,.7152,.0722))),y,.86);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
// A: colour, r: roughness, f: reflectance, w: how far light creeps round an edge, per colour, fz: fuzz of cotton
vec3 lit(vec3 N,vec3 A,float r,float f,vec3 w,float fz,float ao,float sh){
  vec3 V=normalize(eye-vW),H=normalize(V+keyD);float nl=dot(N,keyD),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.,k=a*.5+.06,fr=pow(1.-nv,4.);
  vec3 df=clamp((vec3(nl)+w)/((1.+w)*(1.+w)),0.,1.),c=df*keyC*mix(sh,1.,.0)+vec3(w.r*.35,w.g*.2,w.b*.1)*keyC*ss(-.5,.15,nl)*ss(.45,.0,nl)*sh;
  float sp=a2/(3.14159*d*d)*(f+(1.-f)*pow(1.-vh,5.))/(4.*mix(max(nl,0.),1.,k)*mix(nv,1.,k)+.02)*max(nl,0.);
  vec3 o3=mix(vec3(ao),vec3(1.),A*.45*(1.-ao)*2.);vec3 amb=mix(low,sky,N.y*.5+.5)*o3,R=reflect(-V,N);
  vec3 o=A*(c+amb+fillC*max(0.,dot(N,fillD)*.7+.3)*o3)+sp*keyC*sh*ao+(f+(1.-r)*.35*fr)*mix(low,sky,ss(-.25,.5,R.y))*ao*(1.-.55*r);
  float e=pow(1.-nv,2.6);return o+rimC*e*max(0.,dot(N,rimD)*.75+.25)*(A*.75+.06)*ao+fz*A*e*(sky+keyC*max(nl+.3,0.)*sh*.4);
}`,Y0=`${is}${_c}
uniform vec3 eyeC,eyeR;uniform vec2 gaze;uniform float fine;
uniform vec4 foot;
float shirtSeam(vec3 P,float x){float s=9.;if(P.y>4.3)s=abs(x-(1.66+.10*ss(4.2,6.2,P.y)-.16*ss(5.7,6.4,P.y)));if(P.y<4.5&&x>.8)s=min(s,abs(P.z-.02+.04*ss(.4,2.2,P.y)-.07*ss(3.4,4.5,P.y)));if(P.y>5.5&&x>.5&&x<1.62)s=min(s,abs(P.z+.02));return s;}
float shortSeam(vec3 P,float x){float s=x<1.15&&P.y>-.35?x:9.;if(x>1.25)s=min(s,abs(P.z-.03+.016*P.y));return s;}
vec3 col(int h){vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}
void main(){
  vec3 P=vR*10.-vec3(0.,8.4,0.),N=normalize(vN),w=vec3(.02),A;if(!gl_FrontFacing)N=-N;float x=abs(P.x),r=.9,f=.03,fz=0.,h=0.,px=length(fwidth(P)),mic=fine*ss(.022,.006,px),lo=ss(.05,.016,px),ao=vD.x*vD.w,sh=1.,d1=vD.y,d2=vD.z;
  if(vP==0.){ // skin
    float t=noise(P*2.3)*.7+noise(P*7.)*.3,hd=ss(7.1,7.5,P.y)*ss(.9,.75,x*.72);A=mix(col(0xb07c5b),col(0xa26f50),t*.6);A=mix(A,col(0xa45d48),d2*.95*(.75+.5*t));
    w=vec3(.30,.15,.10);r=.54+.1*t;f=.035;h=(noise(P*30.)-.5)*.0012*mic+(noise(P*90.)-.5)*.0009*mic;
    if(hd>0.){
      float jaw=ss(8.02,7.72,P.y-.35*ss(.25,.62,x)+.35*ss(.5,-.1,P.z))*ss(7.28,7.5,P.y)*ss(.05,.35,P.z)+.8*ss(.13,.03,abs(P.y-7.775))*ss(.34,.2,x)*ss(1.2,1.35,P.z);
      A=mix(A,A*vec3(.80,.79,.82),clamp(jaw,0.,1.)*(.62+.35*noise(P*48.)*mic));
      // lips, a soft edge and a dark line between them
      vec2 l=vec2(x/.255,P.y-MOUTH-.036*x*x/.065);float lp=l.y>0.?.070*(1.-l.x*l.x)+.012*cos(x*24.)-l.y:.092*(1.-l.x*l.x)+l.y;lp=mix(-.1,lp,ss(1.,1.1,P.z));
      A=mix(A,mix(col(0x944c3b),col(0xa65b47),ss(.0,-.05,l.y)),ss(-.012,.022,lp)*.72);r=mix(r,.38,ss(0.,.02,lp));A*=1.-.55*ss(.016,.002,abs(l.y+.004))*ss(1.02,.86,l.x)*ss(1.,1.1,P.z);
      // brows: short strokes that follow the arch
      float u=(x-BX0)/BXL,by=BY0+BARC*sin(3.14159*clamp(u*.74+.04,0.,1.))-.018*u,bm=ss(-.05,.10,u)*ss(1.05,.80,u),bw=.066*(1.-.50*u),bs=noise(vec3((x-(P.y-by)*.8)*70.,(P.y-by)*16.,2.)),b=ss(1.15,.35,abs(P.y-by)/bw+(bs-.5)*.62)*bm*ss(.8,.95,P.z);
      A=mix(A,col(0x2e1f16),clamp(b,0.,1.)*.90);
      // lids: a little darker and redder round the eye
      vec2 e=(vec2(x,P.y)-eyeC.xy)/vec2(.27,.20);A*=mix(vec3(1.),vec3(.80,.70,.68),ss(1.25,.55,length(e))*ss(.85,1.05,P.z)*.7);
      // clipped hair at the sides, thinning out to nothing
      float g=d1+(noise(P*7.)-.5)*.06,st=noise(P*vec3(46.,20.,46.)),k=ss(-.02,.42,g)*.86+.16*ss(.0,.06,g),ears=ss(.030,-.02,length((vec2(P.z,P.y)-vec2(.42,8.03))/vec2(1.,1.5))-.22)*ss(.62,.72,x);
      k=max(k*ss(1.35,.75,P.z)*(1.-ss(.55,.78,P.z)*ss(8.5,8.3,P.y)),ss(-.05,.07,g)*ss(.6,.9,P.z)*ss(8.55,8.66,P.y)*.8);k*=1.-ears;A=mix(A,mix(col(0x4a3527),col(0x2c1e16),st),clamp(k*(.72+.55*st),0.,.94));h+=k*(st-.5)*.006*mic;w*=1.-k;
    }
  }else if(vP==1.){ // hair
    float s=noise(vec3(P.x*34.+noise(P*2.2)*7.,P.y*6.,P.z*6.)),e=d1+(noise(vec3(P.x*60.+P.y*9.,P.y*9.,P.z*14.))-.5)*.075+(noise(P*5.)-.5)*.10;if(e<.008)discard;float k=clamp(d2/.6,0.,1.);
    A=mix(col(0x1f1510),col(0x4b3526),.20+.42*k+.38*s);A*=.55+.6*k;r=.50;f=.045;h=(s-.5)*.020*fine;ao*=.55+.5*k;w=vec3(.06);
  }else if(vP==2.||vP==3.){ // eyes: painted from the direction on the eyeball
    vec3 q=vec3(P.x-sign(P.x)*eyeC.x,P.y-eyeC.y,P.z-eyeC.z)/eyeR;q=normalize(q);vec3 g=normalize(vec3(gaze,1.));float c=dot(q,g),a=acos(clamp(c,-1.,1.)),z=max(fwidth(a),.004),R=.475;vec3 t=normalize(q-g*c);float an=atan(t.y,t.x),ray=noise(vec3(an*9.,a*5.,1.))*.6+noise(vec3(an*26.,a*4.,4.))*.4;
    A=mix(col(0xe9e2da),col(0xd6b3a4),ss(.75,1.25,a)*.8);vec3 ir=mix(col(0x6d4c2c),col(0x3b2817),ss(.16,.46,a));ir*=.72+.75*ray;ir*=mix(1.,.34,ss(.37,.47,a));ir=mix(vec3(.004),ir,ss(.175-z,.19+z,a));A=mix(ir,A,ss(R-z*1.2-.02,R+z*1.2+.02,a));
    float lid=ss(.62,-.12,q.y);A*=.34+.66*lid;ao=.35+.65*lid;r=.12;f=.035;w=vec3(.15,.08,.06);
    vec3 C=film(lit(N,A,.35,.02,w,0.,ao,1.)),L=normalize(eye-vW+normalize(keyD)*length(eye-vW)*.55);float hl=ss(.985,.993,dot(normalize(N),L));outC=vec4(srgb(mix(C,vec3(1.),hl*.92)),1.);return;
  }else if(vP==4.){ // sock
    float an=atan(P.z-.2,x-1.95);A=col(0xe6e3dc);h=sin(an*46.)*.006*ss(.05,.0,px)*fine+(noise(P*60.)-.5)*.004*mic;A*=1.-.10*ss(.0,-.8,sin(an*46.));A*=1.-.25*ss(.03,.0,abs(d1-.34))*step(0.,d1);fz=.18;
  }else if(vP==5.){ // cotton T-shirt
    d2=shirtSeam(P,x);float in_=step(d1,-.2),kn=noise(P*vec3(95.,110.,95.))*.6+noise(P*170.)*.4,me=noise(P*17.)*.5+noise(P*41.)*.5;A=mix(col(0x44697f),col(0x527a91),me);A*=.95+.10*kn*mic+.05*(1.-mic);
    h=folds(P,vQ,5.);h+=(kn-.5)*.0035*mic;float ne=step(5.9,P.y)*ss(2.,1.3,x),rib=ne*ss(.205,.19,d1)*step(-.1,d1);
    h+=rib*(.022+sin(atan(P.x,P.z-.1)*95.)*.004*ss(.035,.0,px));A*=1.-.07*rib;float ed=mix(d1-.17,d1-.205,ne),s=abs(ed);A*=1.-.26*ss(.016,.004,s)*(1.-in_)*mix(.7,.55+.45*step(.38,fract((P.y+P.x+P.z)*5.5)),lo);h-=.012*lo*ss(.03,.0,s)*(1.-in_);
    float sm=ss(.030,.0,d2)*(1.-rib)*step(.05,d1);h-=sm*.020*lo;A*=1.-.24*ss(.014+px*.6,.002,d2)*(1.-rib)*step(.05,d1);h+=sin((P.y-x)*11.)*.006*ss(.35,.03,d2);
    A*=1.-.35*in_;ao*=1.-.3*in_;fz=.32;w=vec3(.10,.10,.12);
  }else if(vP==6.){ // shorts
    d2=shortSeam(P,x);float in_=step(d1,-.2),tw=sin((P.x+P.z)*55.+P.y*110.);A=mix(col(0x565b60),col(0x646a70),noise(P*vec3(20.,60.,20.)));A*=.97+.05*tw*mic;h=folds(P,vQ,6.)+tw*.002*mic;
    float s=min(abs(d1-.19),abs(d1-.225));A*=1.-.28*ss(.014,.003,s)*(1.-in_)*mix(.7,.5+.5*step(.4,fract((P.x+P.z)*6.)),lo);h-=.010*lo*ss(.03,0.,abs(d1-.2))*(1.-in_);h-=.018*lo*ss(.03,0.,d2);A*=1.-.26*ss(.014+px*.6,.002,d2)*step(.05,d1);
    A*=1.-.30*in_;ao*=1.-.25*in_;fz=.16;w=vec3(.05);
  }else if(vP==9.){A=col(0x2a1b14);r=.7;
  }else{ // trainers
    float lace=step(.6,d1),zl=d2*4.,xl=(x-foot.x)*cos(foot.z)-(P.z-foot.y)*sin(foot.z)-foot.w;d2=min(min(abs(length(vec2(max(abs(xl)-.27,0.),max(max(.40-zl,zl-1.16),0.)))-.06)+9.*step(P.y,-7.95),abs(zl-1.52+.9*xl*xl)),abs(zl+.28-.25*(P.y+7.8)));if(lace>.5){A=col(0xe9e6df);h=sin((P.x*3.+P.z*9.)*22.)*.004*mic;fz=.2;}
    else if(d1<0.){float y=d1;A=col(0xe7e4dc);r=.72;h=-.020*lo*ss(.022,.006,abs(y+.075));A*=1.-.28*lo*ss(.018,.004,abs(y+.075));A=mix(A,col(0x4a5056),ss(px*.8+.002,-px*.8-.002,P.y+8.375-.13*ss(.9,1.9,P.z)));A*=.94+.1*noise(P*30.);}
    else{float ms=noise(P*52.);A=mix(col(0x39444e),col(0x48545f),ms);h=(ms-.5)*.006*mic+(noise(P*vec3(40.,120.,40.))-.5)*.004*mic;A*=.93+.14*ms*mic;
      h-=.020*lo*ss(.030,.0,d2);A*=1.-.35*ss(.016,.003,abs(d2-.004));A*=1.-.22*ss(.010,.002,abs(d2-.042))*step(.42,fract((P.x+P.y+P.z)*7.5));A*=1.-.4*ss(.05,.0,d1);h-=.02*lo*ss(.04,0.,d1);r=.78;fz=.10;}
  }
  N=bump(N,h*.1);sh=sunlit(vS,soft);sh=min(sh,1.);outC=vec4(srgb(film(lit(N,A,r,f,w,fz,ao,sh))),1.);
}`,Z0=`${is}${_c}${Kr}${xc}
uniform vec3 base;uniform float kind,rough,fine;
void main(){
  vec3 N=normalize(vN),A=base,P=vR*10.;float r=rough,f=.035,h=0.,px=length(fwidth(P)),mic=fine*ss(.03,.006,px),ao=1.;
  if(kind==1.){ // powder-coated iron, the lettering a touch lighter where hands have polished it
    float g=noise(P*95.)*.55+noise(P*190.)*.45;h=(g-.5)*.0075*mic;A*=.90+.2*g*mic+.10*(1.-mic);r=.50+.14*g;f=.045;if(vP>1.5){A=A*1.9+.012;h*=.4;r=.42;}ao=.55+.45*ss(-2.32,-1.6,P.y);
  }else{ao=limbs(vW*vec3(flipX,1.,1.),N*vec3(flipX,1.,1.),-1.);if(kind==2.){h=(noise(P*42.)-.5)*.010*mic;A*=.96+.08*noise(P*42.)*mic;}if(kind==3.){float g=noise(vec3(P.x*.9,P.y*9.,P.z*9.)+noise(P*.7)*3.);A*=.84+.26*g;}}
  float sh=sunlit(vS,soft);outC=vec4(srgb(film(lit(bump(N,h*.1),A,r,f,vec3(.02),0.,ao,sh))),1.);
}`,$0=`${is}${_c}${Kr}${xc}
uniform float deep,glowA;uniform vec3 glowC,mid;uniform float size;
void main(){
  float sh=1.-sunlit(vS,soft*1.35),o=1.-limbs(vec3(vW.x*flipX,vW.y+.004,vW.z),vec3(0.,1.,0.),-1.),d=length((vW.xz-mid.xz)/size),e=ss(1.,.55,d);o=1.-(1.-o*.95)*(1.-sh*.62*max(keyD.y,.3));float a=clamp(o*deep,0.,1.)*e,g=glowA*pow(max(0.,1.-d),1.4);
  float t=a+g*(1.-a);t=max(0.,t+(ign(gl_FragCoord.xy)-.5)/200.*step(.002,t));outC=vec4(glowC*g*(1.-a)/max(t,1e-4),t);
}`,rh=i=>`${is}${i?Kr+oh:""}void main(){vec3 p=position,n=normal;${i?"float q;bend(p,n,q);":""}gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,ie=i=>({value:i}),Jr=class{constructor(t){let e=t.eye[0].map((a,c)=>a*10-(c===1?8.4:0)),n=t.mouth*10-8.4;this.u={eye:ie(new G),keyD:ie(new G(0,1,0)),keyC:ie(new ne),sky:ie(new ne),low:ie(new ne),fillD:ie(new G),fillC:ie(new ne),rimD:ie(new G),rimC:ie(new ne),expo:ie(1),taps:ie(12),texel:ie(1/1024),soft:ie(7),shade:ie(null),sun:ie(new ye),fine:ie(1),nodes:ie(null),uBlink:ie(0),bench:ie(0),flipX:ie(1),cloth:ie(1),benchZ:ie(new bt),wall:ie(new G(-1,1,0)),shank:ie([0,1,2,3].map(()=>new G(9,9,9))),capA:ie(Array.from({length:Cs},()=>new xe(0,-9,0,.01))),capB:ie(Array.from({length:Cs},()=>new xe(0,-9,0,0))),eyeC:ie(new G(...e)),eyeR:ie(new G(...t.eye[1].map(a=>a*10))),gaze:ie(new bt),foot:ie(new xe(...t.shoe))};let s=a=>a.replaceAll("MOUTH",n.toFixed(4)).replaceAll("BX0",".125").replaceAll("BXL",".44").replaceAll("BY0",(e[1]+.222).toFixed(4)).replaceAll("BARC",".060"),r=(a,c,l={},h={})=>new cn({glslVersion:xr,vertexShader:a,fragmentShader:s(c),uniforms:{...this.u,...l},...h});this.body=r(gc(!0),Y0,{},{side:on}),this.prop=(a,c,l)=>r(gc(!1),Z0,{base:ie(new ne(a)),kind:ie(c),rough:ie(l)}),this.ground=r(gc(!1),$0,{deep:ie(.5),glowA:ie(.4),glowC:ie(new ne(1,1,1)),mid:ie(new G),size:ie(1.4)},{transparent:!0,depthWrite:!1});let o=`${is}void main(){}`;this.depthBody=r(rh(!0),o,{},{side:on,colorWrite:!1}),this.depth=r(rh(!1),o,{},{colorWrite:!1})}theme(t){let e=this.u,n=(s,r,o)=>e[s].value.set(r).multiplyScalar(o);t?(n("keyC","#ffeedd",2.05),n("sky","#dfe9f5",.78),n("low","#8d8a88",.55),n("fillC","#cfe0f5",.32),n("rimC","#e2eeff",1.9),e.expo.value=.66,this.ground.uniforms.deep.value=.85,this.ground.uniforms.glowA.value=.3,this.ground.uniforms.glowC.value.set("#5d6669")):(n("keyC","#fff1e0",2.15),n("sky","#eef3f8",.95),n("low","#b9ada2",.72),n("fillC","#e3ecf7",.34),n("rimC","#ffffff",.55),e.expo.value=.66,this.ground.uniforms.deep.value=.5,this.ground.uniforms.glowA.value=.38,this.ground.uniforms.glowC.value.set("#ffffff"))}};var yc=.012,Qr=class{constructor(t){this.body=eh(t),this.rig=new Zr(this.body.meta),this.skin=new $r(this.body),this.moves=sh(this.rig)}floor(t){if(!t.bench)return 0;let{y:e,z:n}=t.bench;return(s,r)=>r>n-.02?e:0}solve(t,e){return this.pose(t.pose((e%t.dur+t.dur)%t.dur))}solveIntro(t,e){return this.pose(t.intro.pose(Math.max(0,Math.min(t.intro.dur,e))))}pose(t){return this.rig.pose(t),t}bend(){let t=this.rig;return t.shanks=this.skin.shanks=[..."LR"].map(e=>[t.at("shin."+e),t.at("foot."+e)]),this.skin.bend(t.matrices())}frame(t,e,n){return n?this.solveIntro(t,e):this.solve(t,e),this.deform(t)}deform(t,e){let n=this.rig;this.skin.shanks=[..."LR"].map(r=>[n.at("shin."+r),n.at("foot."+r)]),e==="rest"&&(t={});let s=this.floor(t);return typeof s=="function"?this.skin.run(this.rig.matrices(),(r,o)=>this.bz(o,t)?t.bench.y:0):this.skin.run(this.rig.matrices(),s,t.wall&&t.wall.plane),this.skin}bz(t,e){return t>e.bench.z+.035&&t<e.bench.z+.3}extent(t,e=16){let n=t.intro?8:0,s=[],r=(o,a)=>s.push([o.x,o.y,o.z,a]);for(let o=-n;o<e;o++){o<0?this.solveIntro(t,(o+n)/n*t.intro.dur):this.solve(t,o/e*t.dur);let a=this.rig;for(let c of["pelvis","spine2","chest","shin.L","shin.R","farmA.L","farmA.R","uarmA.L","uarmA.R"])r(a.at(c),.1);r(a.at("head").add(new G(0,.09,.03).applyQuaternion(a.Q("head"))),.125);for(let c of"LR")r(a.at("hand."+c),.05),r(a.at("f33."+c),.04),r(a.at("foot."+c),.09),r(a.at("toe."+c),.08),r(a.at("toe."+c).add(new G(0,0,.09).applyQuaternion(a.Q("toe."+c))),.04);a.bq&&(r(a.bp,.09),r(a.bp.clone().add(new G(0,Rs.cy-Rs.grip,0).applyQuaternion(a.bq)),.11))}if(t.bench)for(let o of[-.45,.45])for(let a of[0,.34])for(let c of[0,t.bench.y])r(new G(o,c,t.bench.z+a),.02);if(t.wall){let{x:o,z:a,w:c,h:l,turn:h}=t.wall;for(let d of[-c/2,c/2])for(let u of[0,l])r(new G(o+(h?0:d),u,a+(h?d:0)),0)}if(t.mat){let[o,a,c,l]=t.mat;for(let h of[-1,1])for(let d of[-1,1])r(new G(o+h*c/2,0,a+d*l/2),0)}return s}};function uh(i,t={}){let e=new Cr({canvas:i,antialias:!0,alpha:!0,powerPreference:"low-power",...t});return e.setClearColor(0,0),e.outputColorSpace=ni,e.toneMapping=wn,e.autoClear=!0,e}var J0=[["thighB.L","thighB.R",.115],["spine2","neck",.135],["head","head+",.095],["uarmB.L","farmA.L",.048],["farmA.L","f31.L",.038],["uarmB.R","farmA.R",.048],["farmA.R","f31.R",.038],["thighB.L","shin.L",.078],["shin.L","foot.L",.052],["foot.L","toe.L",.046],["thighB.R","shin.R",.078],["shin.R","foot.R",.052],["foot.R","toe.R",.046]],jr=class{constructor(t){this.solver=t;let e=t.body,n=this.scene=new vs,s=e.n,r=this.sh=new Jr(e.meta),o=this.geo=new He,a=(f,x,_,g)=>o.setAttribute(f,new De(x,_,g));this.shadow=new vs,n.matrixWorldAutoUpdate=!0;let c=new Float32Array(s*3);for(let f=0;f<s;f++)c[f*3]=Math.min(1,.3+.78*e.ao[f]/255),c[f*3+1]=e.d1[f]/127,c[f*3+2]=e.d2[f]/127;let l=new Float32Array(s*3);for(let f=0;f<s*3;f++)l[f]=e.blink[f]*1e-5;a("position",e.pos,3),a("normal",mc(e.pos,e.index,new Float32Array(s*3)),3),a("ni",Float32Array.from(e.ni),4),a("nw",e.nw,4,!0),a("aux",c,3),a("blink",l,3),a("part",Float32Array.from(e.part),1),a("limb",Float32Array.from(e.limb),1),o.setIndex(new De(e.index,1));let h=t.skin.M;this.tex=new Pr(h,512,h.length/2048,Qe,gn),this.tex.needsUpdate=!0,r.u.nodes.value=this.tex,this.body=this.mesh(o,r.body,r.depthBody);let d=nh(),u=d.attributes.color;d.setAttribute("tint",new De(Float32Array.from({length:u.count*3},(f,x)=>u.array[x]),3)),this.bellMat=r.prop("#1b1d1f",1,.6),this.bell=this.mesh(d,this.bellMat,r.depth),this.ground=new Pe(ah(new yi(6,6).rotateX(-Math.PI/2)),r.ground),this.ground.renderOrder=-2,this.ground.frustumCulled=!1,n.add(this.ground),this.side=1,this.props=new Fn,n.add(this.props),this.propsD=new Fn,this.shadow.add(this.propsD),this.cam=new Ve(24,1,.3,30),this.sun=new ys(-1,1,1,-1,.1,9),this.size(1024),this.theme(!1)}mesh(t,e,n){let s=new Pe(t,e),r=new Pe(t,n);return s.frustumCulled=r.frustumCulled=!1,this.scene.add(s),this.shadow.add(r),r.matrixAutoUpdate=!1,s.twin=r,s}size(t){this.rt?.dispose();let e=new Qi(t,t,zn);e.compareFunction=Wr,e.minFilter=e.magFilter=an,this.rt=new xn(t,t,{depthTexture:e}),this.sh.u.shade.value=e,this.sh.u.texel.value=1/t,this.sh.u.soft.value=7*t/1024}quality(t){this.level=t,this.sh.u.taps.value=[14,10,6,5][t],this.sh.u.fine.value=t<3?1:0;let e=t<2?1024:512;this.rt.width!==e&&this.size(e)}theme(t){this.dark=t,this.sh.theme(t),this.bellMat.uniforms.base.value.set(t?"#353a3e":"#1b1d1f")}clearProps(){for(let t of[this.props,this.propsD])for(let e of[...t.children])t.remove(e),e.geometry.dispose(),t===this.props&&e.material.dispose();this.marks=null,this.floor(0,0,0,1.2),this.sh.u.bench.value=0,this.sh.u.wall.value.x=-1}floor(t,e,n,s){this.ground.position.y=t-5e-4,this.mid=[e,n],this.ground.uniforms;let r=this.sh.ground.uniforms;r.mid.value.set(e*this.side,0,n),r.size.value=s*1.35}setMove(t){let e=this.mv=this.solver.moves[t];this.clearProps(),this.pts=this.solver.extent(e);let n=e.mat?-yc:0,s=this.sh.u,r=.95,o=(a,c,l,h,d,u=0,f=.9)=>{ah(a),a.translate(l,h,d),this.props.add(new Pe(a,this.sh.prop(c,u,f))),this.propsD.add(new Pe(a,this.sh.depth))};if(e.mat){let[a,c,l,h]=e.mat;o(ch(l,h,yc,.035),"#74877c",a,-yc-5e-4,c,2,.86),r=1.35}if(e.bench){let{y:a,z:c}=e.bench,l=.98;o(ch(l,.36,.038,.012),"#b58a5c",0,a-.038,c+.17,3,.5),o(new An(l-.05,a-.038-.09,.31),"#c9c7c0",0,(a-.038+.09)/2,c+.19,0,.7),o(new An(l-.06,.09,.26),"#7d8180",0,.045,c+.2),o(new An(.004,a-.16,.004),"#8f9190",0,(a+.05)/2,c+.0345),r=1.1,s.bench.value=a,s.benchZ.value.set(c+.035,c+.3)}if(e.wall){let{x:a,z:c,w:l,h,turn:d,plane:u}=e.wall,f=.05,x=u[1]*-f/2,_=(v,M,E)=>new An(d?E:v,M,d?v:E),g=v=>[a+(d?x+v:0),c+(d?0:x+v)],[m,b]=g(0);o(_(l,h,f),"#cfd1cb",m,h/2,b,2,.95),[m,b]=g(u[1]*.006),o(_(l+.004,.09,f),"#979d99",m,.045,b),r=1.15,s.wall.value.set(u[0],u[1],u[2])}if(e.tread){this.marks=[];for(let a=0;a<9;a++){let c=new Pe(new yi(.62,.022),new Ji({transparent:!0,depthWrite:!1}));c.rotation.x=-Math.PI/2,c.renderOrder=-1.5,this.props.add(c),this.marks.push(c)}}return Object.assign(this,hh(this.pts,{},n)),this.floor(n,this.center.x,this.center.z,r),this.yaw=e.cam[0],this.pitch=e.cam[1],e}flip(t){this.side=t?-1:1,this.body.scale.x=this.props.scale.x=this.propsD.scale.x=this.side,this.sh.ground.uniforms.mid.value.x=(this.mid?this.mid[0]:0)*this.side}solveView(t,e,n,s=1.06,r=this){let o=this.side,a=this.cam,{r:c,u:l,dir:h}=lh(e,n),d=Math.tan(a.fov*Se/2)/s,u=d*t,f=0,x=0,_=3,g=r.center.clone().setX(r.center.x*o),m=new G;for(let b=0;b<5;b++){let v=1e9,M=-1e9,E=1e9,C=-1e9,O=0;for(let V of r.pts){m.set(V[0]*o-g.x,V[1]-g.y,V[2]-g.z);let R=m.dot(c)-f,S=m.dot(l)-x,U=m.dot(h),$=_-U;v=Math.min(v,(R-V[3])/$),M=Math.max(M,(R+V[3])/$),E=Math.min(E,(S-V[3])/$),C=Math.max(C,(S+V[3])/$)}f+=(v+M)/2*_,x+=(E+C)/2*_;for(let V of r.pts){m.set(V[0]*o-g.x,V[1]-g.y,V[2]-g.z);let R=Math.abs(m.dot(c)-f)+V[3],S=Math.abs(m.dot(l)-x)+V[3];O=Math.max(O,m.dot(h)+R/u,m.dot(h)+S/d)}_=O}return{t:g.clone().addScaledVector(c,f).addScaledVector(l,x),d:_,yaw:e,pitch:n,c:g,span:r.span,aspect:t}}aim(t){let e=this.cam,n=this.sh.u,{r:s,dir:r}=lh(t.yaw,t.pitch),{t:o,d:a,c}=t;e.aspect=t.aspect,e.position.copy(o).addScaledVector(r,a),e.up.set(0,1,0),e.lookAt(o),e.near=Math.max(.1,a-3),e.far=a+6,e.updateProjectionMatrix(),e.updateMatrixWorld(),n.eye.value.copy(e.position);let l=new G().copy(r).setY(0).normalize(),h=n.keyD.value.copy(l).multiplyScalar(1).addScaledVector(s,-.95).setY(1.95).normalize();n.fillD.value.copy(l).multiplyScalar(.5).addScaledVector(s,1).setY(.25).normalize(),n.rimD.value.copy(l).multiplyScalar(-1).addScaledVector(s,.55).setY(.8).normalize();let d=this.sun,u=t.span+.12;d.left=d.bottom=-u,d.right=d.top=u,d.near=4-u-.5,d.far=4+u+1.4,d.position.copy(c).addScaledVector(h,4),d.up.set(0,1,0),d.lookAt(c),d.updateProjectionMatrix(),d.updateMatrixWorld(),n.sun.value.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse),this.reach=u,n.soft.value=.021/(2*u)*this.rt.width}frameUp(t,e=this.yaw,n=this.pitch,s=1.06){this.aim(this.solveView(t,e,n,s))}restView(t){let e=this.solver.rig,n=[];e.pose(this.solver.moves.easy(0,0));let s=(r,o)=>{let a=e.at(r);n.push([a.x,a.y,a.z,o]),n.push([-a.x,a.y,a.z,o])};for(let r of["pelvis","chest","farmA.L","farmA.R","foot.L","foot.R","toe.L","toe.R"])s(r,.11);{let r=e.at("head");n.push([0,r.y+.1,r.z,.15])}return t&&n.push([t.p.x,t.p.y-.11,t.p.z,.13]),hh(n,{yaw:-24,pitch:5})}bellAt(t=this.solver.rig.bp,e=this.solver.rig.bq){this.bell.visible=this.bell.twin.visible=!!e,e&&(this.bell.position.copy(t),this.bell.quaternion.copy(e),this.side<0&&(this.bell.position.x*=-1,this.bell.quaternion.y*=-1,this.bell.quaternion.z*=-1))}tread(t){if(!this.marks)return;let e=.45,n=this.marks.length;this.marks.forEach((s,r)=>{let o=(r-n/2)*e-this.mv.tread*t%e+e/2,a=Math.max(0,1-Math.abs(o)/1.35);s.position.set(0,-2e-4,o),s.material.color.set(this.dark?"#8b9296":"#8f9492"),s.material.opacity=a*.55})}put(t,e){let n=this.solver.rig,s=this.sh.u;this.solver.bend(),this.tex.needsUpdate=!0,this.bellAt(),n.shanks.forEach((r,o)=>{s.shank.value[o*2].copy(r[0]),s.shank.value[o*2+1].copy(r[1])}),J0.forEach(([r,o,a],c)=>{let l=n.at(r),h=o==="head+"?n.at("head").add(new G(0,.12,.02).applyQuaternion(n.Q("head"))):n.at(o),d=s.capA.value[c],u=s.capB.value[c];d.set(l.x,l.y,l.z,a),u.set(h.x,h.y,h.z,0)})}face(t,e,n){let s=this.sh.u;s.uBlink.value=t,s.gaze.value.set(e,n)}frame(t,e){this.put(t.mv);let n=t.mode!=="rest"&&t.mode!=="ready";if(this.marks)for(let s of this.marks)s.visible=n;if(n&&this.tread(e-t.t0),t.look){let s=t.look(e);this.face(s.blink,s.x,s.y)}}show(t,e){e?this.solver.solveIntro(this.mv,t):this.solver.solve(this.mv,t),this.put(this.mv),this.tread(t)}render(t){for(let n of[this.body,this.bell])n.updateMatrixWorld(),n.twin.matrixWorld.copy(n.matrixWorld);let e=this.side;this.sh.u.flipX.value=e,t.setRenderTarget(this.rt),t.clear(),t.render(this.shadow,this.sun),t.setRenderTarget(null),t.render(this.scene,this.cam)}},ah=i=>{let t=i.attributes.position.count;return i.setAttribute("tint",new De(new Float32Array(t*3).fill(1),3)),i};function ch(i,t,e,n){let s=new Ss,r=i/2,o=t/2;s.moveTo(-r+n,-o),s.lineTo(r-n,-o),s.absarc(r-n,-o+n,n,-Math.PI/2,0),s.lineTo(r,o-n),s.absarc(r-n,o-n,n,0,Math.PI/2),s.lineTo(-r+n,o),s.absarc(-r+n,o-n,n,Math.PI/2,Math.PI),s.lineTo(-r,-o+n),s.absarc(-r+n,-o+n,n,Math.PI,Math.PI*1.5);let a=Math.min(.003,e/3),c=new zr(s,{depth:e-2*a,bevelEnabled:!0,bevelThickness:a,bevelSize:a,bevelOffset:-a,bevelSegments:2,curveSegments:6});return c.rotateX(-Math.PI/2),c.translate(0,a,0),c}var lh=(i,t)=>{let e=i*Se,n=t*Se,s=new G(Math.sin(e)*Math.cos(n),Math.sin(n),Math.cos(e)*Math.cos(n)),r=s.clone().negate(),o=new G().crossVectors(r,new G(0,1,0)).normalize();return{dir:s,r:o,u:new G().crossVectors(o,r)}},hh=(i,t={},e=0)=>{let n=[9,9,9],s=[-9,-9,-9];for(let r of i)for(let o=0;o<3;o++)n[o]=Math.min(n[o],r[o]-r[3]),s[o]=Math.max(s[o],r[o]+r[3]);return{pts:i,center:new G((n[0]+s[0])/2,(Math.max(n[1],e)+s[1])/2,(n[2]+s[2])/2),span:Math.hypot(s[0]-n[0],s[1]-n[1],s[2]-n[2])/2,...t}};var K0=new URL("./body.bin",import.meta.url),eo,ce,Oe,Ds,En=null,Mn=0,dh=null,Ls=matchMedia("(prefers-color-scheme: dark)"),Ps=matchMedia("(prefers-reduced-motion: reduce)"),Q0=()=>dh??=fetch(K0).then(i=>{if(!i.ok)throw new Error("body "+i.status);return i.arrayBuffer()}).then(i=>{eo=new Qr(i)}).catch(i=>{throw dh=null,i});function j0(){Ds||(Oe=document.createElement("canvas"),Oe.setAttribute("aria-hidden","true"),Oe.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none",Ds=uh(Oe),ce=new jr(eo),ce.theme(Ls.matches),Oe.addEventListener("webglcontextlost",i=>{i.preventDefault(),Mc=!0,En?.fail()}),Oe.addEventListener("webglcontextrestored",()=>{Mc=!1,En?.ok()}))}var Mc=!1,fh=[[2.5,15e5],[2,9e5],[1.5,6e5],[1.2,4e5]],si=0,to=[],vc=12,Is=0,bc=!1;function tg(i){if(bc||i>400)return!1;if(vc>0)return vc--,!1;if(to.push(i),to.length<36)return!1;let t=to.sort((e,n)=>e-n)[18];return to=[],Is&&t>Is*.88?(si--,Is=0,bc=!0,ce.quality(si),!0):(Is=0,t<29||si>2?!1:(Is=t,si++,vc=6,ce.quality(si),!0))}var Ag=()=>!!En;function Eg(i,t,e,n){let s=!0,r=1,o=0,a=0,c=0,l=!0,h=!1,d=0,u=0,f=0,x=0,_=0,g=!0,m=!1,b=0,v=!1,M=null,E=null,C=null,O=null,V=0,R=null,S=null,U="IntersectionObserver"in window?new IntersectionObserver(p=>{l=p[p.length-1].isIntersecting,j()},{rootMargin:"40px"}):null,$=new ResizeObserver(()=>{g=!0,j()}),Z={fail(){v=!0,cancelAnimationFrame(Mn),Mn=0,n.fail()},ok(){v=!1,g=!0,n.ready(),j()},steal(){y.destroy(!0)}},J=(p=performance.now())=>(s?p:Math.min(p,a))/1e3-o,j=()=>{!Mn&&!h&&!v&&En===Z&&(c=0,Mn=requestAnimationFrame(rt))},tt=()=>h||v||document.hidden||!l;function dt(){let p=i.getBoundingClientRect();if(!p.width||!p.height)return!1;let w=Math.min(window.devicePixelRatio||1,fh[si][0],Math.sqrt(fh[si][1]/(p.width*p.height)));return(p.width!==x||p.height!==_||w!==Gt)&&(Gt=w,x=p.width,_=p.height,Ds.setPixelRatio(w),Ds.setSize(x,_,!1)),!0}let et=p=>{if(!Ps.matches)return p;let w=E.mv,T=Math.max(0,p-E.t0),A=w.intro?w.intro.dur:0,I=E.mode;if(I==="rest"||I==="ready")return E.t0+6;if(I==="hold")return Math.min(p,E.end)<E.end?E.t0+Math.min(T,(E.end-E.t0)/2)*0+(E.end-E.t0)/2:E.end+6;if(I==="reps"&&p>=E.end)return E.end+6;if(T<A)return E.t0+w.intro.keys.filter(X=>X<=T+1e-6).pop();let k=w.dur,H=!w.rep&&k<4?k/7.6:1,z=(T-A)*H,st=Math.floor(z/k+1e-9);return E.t0+A+(st*k+eg(w).filter(X=>X<=z-st*k+1e-6).pop())};function xt(p){let w=ce.yaw*ce.side+d,T=Math.max(-2,Math.min(60,ce.pitch+u)),A=ce.solveView(x/_,w,T,1.05,C),I=A;if(O){let k=Math.min(1,(performance.now()-V)/Kt),H=k*k*(3-2*k);if(k>=1)O=null;else{let z=ce.solveView(x/_,O.yaw*ce.side+d,Math.max(-2,Math.min(60,O.pitch+u)),1.05,O);I={...A,t:z.t.lerp(A.t,H),c:z.c.lerp(A.c,H),d:z.d+(A.d-z.d)*H,yaw:z.yaw+(A.yaw-z.yaw)*H,pitch:z.pitch+(A.pitch-z.pitch)*H,span:Math.max(z.span,A.span)}}}ce.aim(I),ce.render(Ds)}function St(){if(!x||!_||En!==Z||!Rt)return;R??=Object.assign(document.createElement("canvas"),{ariaHidden:"true"}),R.width=Oe.width,R.height=Oe.height,R.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:1",xt(0),R.getContext("2d").drawImage(Oe,0,0),i.append(R);let p=R;requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.transition="opacity .45s ease-in-out",p.style.opacity=0})),clearTimeout(S),S=setTimeout(()=>p.remove(),620)}let Rt=!1,Gt=0,Kt=900;function rt(p){if(Mn=0,tt())return;let w=c?Math.min(.1,(p-c)/1e3):0;c&&s&&!Ps.matches&&tg(p-c)&&(g=!0),c=p;let T=!!O;if(g&&!dt()){Mn=requestAnimationFrame(rt);return}if(b){let k=Math.exp(-w*9);d*=k,u*=k,Math.abs(d)+Math.abs(u)<.1&&(d=u=b=0),T=!0}else!ht&&Math.abs(f)>2&&(d+=f*w,f*=Math.exp(-w*4),T=!0);let A=et(J()),I=g||A!==M;if(g=!1,I&&(E.sample(A),ce.frame(E,A),M=A),(I||T||ht)&&(xt(A),Rt=!0),!(!s&&!T&&!ht)){if(Ps.matches&&!T&&!ht){setTimeout(j,60);return}Mn=requestAnimationFrame(rt)}}let ht=null,Tt=0,_t=p=>{if(!(p.pointerType==="mouse"&&p.button)){ht={id:p.pointerId,x:p.clientX,y:p.clientY,x0:p.clientX,y0:p.clientY,t:p.timeStamp,far:0},f=0,b=0;try{Oe.setPointerCapture(p.pointerId)}catch{}j()}},Vt=p=>{if(!ht||p.pointerId!==ht.id)return;let w=p.clientX-ht.x,T=p.clientY-ht.y,A=Math.max(1,p.timeStamp-ht.t);ht.far=Math.max(ht.far,Math.hypot(p.clientX-ht.x0,p.clientY-ht.y0)),d-=w*.55,p.pointerType==="mouse"&&(u=Math.max(-25,Math.min(45,u+T*.25))),f=f*.6-w*.55/A*1e3*.4,ht.x=p.clientX,ht.y=p.clientY,ht.t=p.timeStamp},Wt=p=>{if(!ht||p.pointerId!==ht.id)return;let w=ht.far<8&&p.type==="pointerup";p.timeStamp-ht.t>80&&(f=0),ht=null,w&&(p.timeStamp-Tt<350?(d=(d+540)%360-180,b=1,Tt=0):Tt=p.timeStamp),j()},Ft=[["pointerdown",_t],["pointermove",Vt],["pointerup",Wt],["pointercancel",Wt]],$t=()=>{ce.theme(Ls.matches),g=!0,j()},ct=()=>{g=!0,j()},mt=()=>j(),B=()=>E.mode==="rest"?"rest":E.mv.id,It="",pt=null,N=p=>{let w=B();if(p.fade&&St(),w!==It){let T=C&&!p.fade?{...C,yaw:ce.yaw,pitch:ce.pitch}:null;w==="rest"?(p.fade&&ce.clearProps(),C=ce.restView(E.bell),ce.yaw=C.yaw,ce.pitch=C.pitch):((p.fade||ce.mv!==E.mv)&&ce.setMove(w),C={pts:ce.pts,center:ce.center,span:ce.span},ce.yaw=E.mv.cam[0],ce.pitch=E.mv.cam[1]),O=T,V=performance.now();{let A=J(),I=E.list.find(k=>!k.busy&&k.at>A);Kt=p.fade||!I?900:Math.max(900,Math.min(4200,(I.at-A)*1e3))}It=w,p.fade&&(d=u=f=b=0)}M=null,g=!0,j()},L=()=>!h&&En===Z&&!v,D=()=>eo.moves[t],F=p=>{L()&&(r=1,N(p(J())))},y={show(p){if(!h&&(t=p,L())){let w=J();pt={mode:E.mode,mv:E.mv,t:w},N(E.show(D(),w)),r!==1&&E.rate(r,w),queueMicrotask(()=>setTimeout(()=>{pt=null},60))}},play(){s||(o+=(performance.now()-a)/1e3,s=!0),j()},pause(){s&&(a=performance.now(),s=!1)},speed(p){let w=Math.max(.1,Math.min(3,+p||1));w===r&&E?.mode==="show"||(r=w,L()&&E.mode==="show"&&E.rate(w,J()))},restart(){if(L()){let p=J();E.show(D(),p),r!==1&&E.rate(r,p),N({fade:!1})}},ready(){F(p=>{let w=pt;return pt=null,E.ready(D(),p,w&&w.mv?w:void 0)})},reps(p,w){F(T=>E.reps(D(),Math.max(1,Math.round(p)),w===void 0?T:J(w),T))},hold(p,w){F(T=>E.hold(D(),Math.max(1,p),w===void 0?T:J(w),T))},rest(){F(p=>E.rest(p))},mirror(p){m===!!p&&L()||(m=!!p,L()&&((E.mode==="rest"||E.mode==="ready")&&St(),ce.flip(m),d=-d,g=!0,j()))},time(){return L()?E.mode==="show"?(J()-E.t0)*r:J()-E.t0:null},state(){return L()?E.mode:""},quality(){return{level:si,ratio:Gt,fixed:bc}},destroy(p){if(!h){h=!0,clearTimeout(S),R?.remove(),U?.disconnect(),$.disconnect();for(let[w,T]of Ft)Oe?.removeEventListener(w,T);Ls.removeEventListener("change",$t),Ps.removeEventListener("change",ct),document.removeEventListener("visibilitychange",mt),En===Z&&(En=null,cancelAnimationFrame(Mn),Mn=0,Oe.remove()),p&&n.fail()}}};return y.loaded=Q0().then(()=>{if(h)return;if(j0(),Mc)throw new Error("context lost");if(En?.steal(),En=Z,cancelAnimationFrame(Mn),Mn=0,i.append(Oe),Oe.style.pointerEvents=e.controls?"auto":"none",Oe.style.cursor=e.controls?"grab":"",e.controls)for(let[w,T]of Ft)Oe.addEventListener(w,T);Ls.addEventListener("change",$t),Ps.addEventListener("change",ct),document.addEventListener("visibilitychange",mt),U?.observe(i),$.observe(i),x=_=0,ce.theme(Ls.matches),ce.flip(m),E=new zs(eo);let p=J();E.show(D(),p),r!==1&&E.rate(r,p),N({fade:!1}),dt()&&(E.sample(p),ce.frame(E,p),xt(p),Rt=!0),n.ready(),j()}),y}var eg=i=>i.keys??=i.rep&&i.rep<2.5?[0,i.thumb]:[0,.25,.5,.75].map(t=>t*i.dur);export{eo as _solver,Ag as alive,Eg as attach};
