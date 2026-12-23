
(() => {
"use strict";

const oldEye = document.getElementById("ascii-eye");
if (!oldEye) return;

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 700;

canvas.style.cssText = `
display:block;
width:100%;
max-width:900px;
height:auto;
margin:auto;
filter:drop-shadow(0 0 18px #790000);
`;

oldEye.replaceWith(canvas);

const W = 1000;
const H = 700;
const COLS = 100;
const ROWS = 100;

const CHAR = " .,:-~+=*ox%#@";
const pointer = {x:0,y:0};
const gaze = {x:0,y:0};

let time = 0;
let blink = 0;

function track(x,y) {
    const r = canvas.getBoundingClientRect();
    pointer.x = Math.max(-1,Math.min(1,
        ((x-r.left)/r.width-.5)*2
    ));
    pointer.y = Math.max(-1,Math.min(1,
        ((y-r.top)/r.height-.5)*2
    ));
}

window.addEventListener("pointermove",e =>
    track(e.clientX,e.clientY)
);

window.addEventListener("touchmove",e=>{
    const t=e.touches[0];
    if(t) track(t.clientX,t.clientY);
},{passive:true});

window.addEventListener("pointerdown",()=>{
    blink=1;
});

function smooth(a,b,t) {
    return a+(b-a)*t;
}

function randomNoise(x,y) {
    return Math.sin(x*127.1+y*311.7)*43758.5453%1;
}

function eyeBounds(x) {
    const n=(x-50)/49;
    const curve=Math.sqrt(Math.max(0,1-n*n));
    return {
        top:50-27*curve,
        bottom:50+27*curve
    };
}

function insideEye(x,y) {
    if(x<1||x>99) return false;
    const b=eyeBounds(x);
    return y>=b.top && y<=b.bottom;
}

function drawBackground() {
    ctx.fillStyle="#030000";
    ctx.fillRect(0,0,W,H);

    const glow=ctx.createRadialGradient(
        500,350,40,500,350,510
    );

    glow.addColorStop(0,"#260000");
    glow.addColorStop(.55,"#100000");
    glow.addColorStop(1,"#020000");

    ctx.fillStyle=glow;
    ctx.fillRect(0,0,W,H);
}

function irisValue(x,y) {
    const dx=x-(51+gaze.x*7);
    const dy=y-(50+gaze.y*5);

    const radius=Math.sqrt(dx*dx+dy*dy);
    const angle=Math.atan2(dy,dx);

    const fibers=
        Math.sin(angle*43+radius*.8)*.16+
        Math.sin(angle*71-radius*.4)*.1;

    const rings=Math.sin(radius*.9)*.13;

    return {
        radius,
        angle,
        texture:fibers+rings
    };
}

function shade(x,y) {
    const iris=irisValue(x,y);
    const r=iris.radius;

    let light=.5;

    if(r<22) light=.025;
    else if(r<39) {
        light=.82+iris.texture;
    } else {
        const edge=(r-39)/14;
        light=.75-edge*.4+iris.texture;
    }

    const top=(50-y)/27;
    light+=top*.12;

    light+=Math.sin(time*.025+x*.16+y*.12)*.025;

    return Math.max(0,Math.min(1,light));
}

function drawASCII() {
    const cw=W/COLS;
    const ch=H/ROWS;

    ctx.font="9px monospace";
    ctx.textBaseline="middle";
    ctx.textAlign="center";

    for(let y=0;y<ROWS;y++) {
        for(let x=0;x<COLS;x++) {
            if(!insideEye(x,y)) continue;

            const iris=irisValue(x,y);
            const r=iris.radius;
            const value=shade(x,y);

            const n=(randomNoise(x,y)+1)/2;
            const brightness=value+n*.07;

            let index=Math.floor(
                brightness*(CHAR.length-1)
            );

            index=Math.max(0,Math.min(
                CHAR.length-1,index
            ));

            if(r<22) {
                ctx.fillStyle="#080000";
            } else if(r<39) {
                ctx.fillStyle=`rgb(
                    ${Math.floor(110+brightness*145)},
                    ${Math.floor(8+brightness*24)},
                    ${Math.floor(brightness*9)}
                )`;
            } else {
                ctx.fillStyle=`rgb(
                    ${Math.floor(105+brightness*150)},
                    ${Math.floor(4+brightness*24)},
                    ${Math.floor(brightness*8)}
                )`;
            }

            ctx.fillText(
                CHAR[index],
                x*cw+cw/2,
                y*ch+ch/2
            );
        }
    }
}

function drawIris() {
    const cx=510+gaze.x*70;
    const cy=350+gaze.y*45;

    ctx.save();

    for(let i=0;i<260;i++) {
        const a=i*Math.PI*2/260;
        const inner=105;
        const outer=185+Math.sin(i*2.7)*10;

        ctx.beginPath();
        ctx.moveTo(
            cx+Math.cos(a)*inner,
            cy+Math.sin(a)*inner
        );

        ctx.lineTo(
            cx+Math.cos(a)*outer,
            cy+Math.sin(a)*outer
        );

        ctx.strokeStyle=i%4===0?
            "#ff4b20":"#a8170c";

        ctx.globalAlpha=.3+(i%5)*.035;
        ctx.lineWidth=i%7===0?2:1;
        ctx.stroke();
    }

    for(let r=110;r<195;r+=9) {
        ctx.beginPath();
        ctx.arc(cx,cy,r,0,Math.PI*2);
        ctx.strokeStyle="#ff3217";
        ctx.globalAlpha=.16;
        ctx.lineWidth=2;
        ctx.stroke();
    }

    ctx.restore();
}

function drawVeins() {
    ctx.save();

    ctx.beginPath();
    ctx.moveTo(10,350);
    ctx.quadraticCurveTo(500,20,990,350);
    ctx.quadraticCurveTo(500,680,10,350);
    ctx.clip();

    for(let side of [-1,1]) {
        for(let i=0;i<30;i++) {
            const startY=250+i*7;

            ctx.beginPath();
            ctx.moveTo(
                500+side*220,
                startY
            );

            ctx.bezierCurveTo(
                500+side*300,
                startY-35,
                500+side*370,
                startY+45,
                500+side*490,
                startY+(i-15)*9
            );

            ctx.strokeStyle=i%3===0?
                "#ff2929":"#8b1111";

            ctx.globalAlpha=.12+(i%4)*.025;
            ctx.lineWidth=i%6===0?2:1;
            ctx.stroke();
        }
    }

    ctx.restore();
}

function drawEyelids() {
    ctx.save();

    ctx.shadowColor="#ff1600";
    ctx.shadowBlur=20;

    ctx.strokeStyle="#e52a16";
    ctx.lineWidth=7;

    ctx.beginPath();
    ctx.moveTo(10,350);
    ctx.bezierCurveTo(
        240,110,750,100,990,350
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10,350);
    ctx.bezierCurveTo(
        240,590,750,600,990,350
    );
    ctx.stroke();

    ctx.restore();
}

function drawHighlights() {
    const x=480+gaze.x*65;
    const y=300+gaze.y*40;

    ctx.save();

    const shine=ctx.createRadialGradient(
        x,y,2,x,y,100
    );

    shine.addColorStop(0,"rgba(255,220,190,.65)");
    shine.addColorStop(.2,"rgba(255,100,70,.2)");
    shine.addColorStop(1,"rgba(255,0,0,0)");

    ctx.fillStyle=shine;
    ctx.fillRect(x-100,y-100,200,200);

    ctx.restore();
}

function drawScanlines() {
    ctx.save();

    ctx.fillStyle="rgba(0,0,0,.15)";

    for(let y=0;y<H;y+=4) {
        ctx.fillRect(0,y,W,1);
    }

    ctx.restore();
}

function drawGlow() {
    const g=ctx.createRadialGradient(
        500,350,120,
        500,350,500
    );

    g.addColorStop(0,"rgba(255,0,0,0)");
    g.addColorStop(1,"rgba(0,0,0,.5)");

    ctx.fillStyle=g;
    ctx.fillRect(0,0,W,H);
}

function render() {
    time++;

    gaze.x=smooth(gaze.x,pointer.x,.09);
    gaze.y=smooth(gaze.y,pointer.y,.09);

    blink=smooth(blink,0,.15);

    drawBackground();
    drawASCII();
    drawVeins();
    drawIris();
    drawHighlights();
    drawEyelids();
    drawScanlines();
    drawGlow();

    requestAnimationFrame(render);
}

render();

})();

