const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let stars = [];

// Nebula layers
let nebulaCanvasA, nebulaCanvasB, nebulaCtxA, nebulaCtxB;
let colorShift = 0;
let fadeProgress = 0;
let fading = false;

// Rotation states
let rotationA = 0;
let rotationB = 0;
let rotationSpeedA = 0.0003;
let rotationSpeedB = -0.0002;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    nebulaCanvasA = document.createElement('canvas');
    nebulaCanvasB = document.createElement('canvas');
    nebulaCanvasA.width = nebulaCanvasB.width = canvas.width * 2;
    nebulaCanvasA.height = nebulaCanvasB.height = canvas.height * 2;
    nebulaCtxA = nebulaCanvasA.getContext('2d');
    nebulaCtxB = nebulaCanvasB.getContext('2d');

    generateNebula(nebulaCtxA, 0);
    generateNebula(nebulaCtxB, 60);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Stars
for (let i = 0; i < 300; i++) {
    stars.push({
        x: Math.random() * canvas.width - canvas.width / 2,
        y: Math.random() * canvas.height - canvas.height / 2,
        z: Math.random() * canvas.width,
        color: getStarColor(),
        baseSize: Math.random() * 1.5 + 0.5,
        twinkleSpeed: Math.random() * 0.02 + 0.005
    });
}

function getStarColor() {
    const colors = ['#ffffff', '#ffe9c4', '#c4e1ff', '#ffd1dc'];
    return colors[Math.floor(Math.random() * colors.length)];
}

function drawGradientBackground() {
    let gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width
    );
    gradient.addColorStop(0, '#0b0c2a');
    gradient.addColorStop(0.4, '#1a1c4b');
    gradient.addColorStop(0.8, '#2d1b4e');
    gradient.addColorStop(1, '#000000');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function generateNebula(context, hueOffset) {
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    for (let i = 0; i < 100; i++) {
        let x = Math.random() * context.canvas.width;
        let y = Math.random() * context.canvas.height;
        let radius = Math.random() * 300 + 150;
        let hue = (colorShift + hueOffset + Math.random() * 60) % 360;
        let grad = context.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, `hsla(${hue}, 70%, 60%, 0.08)`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        context.fillStyle = grad;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
    }
}

function drawNebulaLayer(layerCanvas, rotation, alpha, blurAmount) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = `blur(${blurAmount}px)`; // depth blur
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rotation);
    ctx.drawImage(layerCanvas, -layerCanvas.width / 4, -layerCanvas.height / 4);
    ctx.restore();
    ctx.filter = 'none';
}

function drawStars(time) {
    drawGradientBackground();

    rotationA += rotationSpeedA;
    rotationB += rotationSpeedB;

    // Back layer (blurrier, fainter)
    drawNebulaLayer(nebulaCanvasA, rotationA, 1 - fadeProgress, 8);
    // Front layer (sharper, more visible)
    drawNebulaLayer(nebulaCanvasB, rotationB, fadeProgress, 3);

    for (let star of stars) {
        star.z -= 1.5;
        if (star.z <= 0) {
            star.x = Math.random() * canvas.width - canvas.width / 2;
            star.y = Math.random() * canvas.height - canvas.height / 2;
            star.z = canvas.width;
        }
        let k = 128.0 / star.z;
        let sx = star.x * k + canvas.width / 2;
        let sy = star.y * k + canvas.height / 2;
        let twinkle = Math.sin(time * star.twinkleSpeed) * 0.5 + 0.5;
        let size = star.baseSize * (1 - star.z / canvas.width) * 3 * (0.7 + 0.3 * twinkle);
        if (sx >= 0 && sx <= canvas.width && sy >= 0 && sy <= canvas.height) {
            ctx.fillStyle = star.color;
            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function animate(time) {
    colorShift += 0.05;
    if (colorShift > 360) colorShift -= 360;

    if (!fading && Math.floor(time / 8000) !== Math.floor((time - 16) / 8000)) {
        fading = true;
        fadeProgress = 0;
        generateNebula(nebulaCtxB, colorShift);
    }

    if (fading) {
        fadeProgress += 0.005;
        if (fadeProgress >= 1) {
            [nebulaCanvasA, nebulaCanvasB] = [nebulaCanvasB, nebulaCanvasA];
            [nebulaCtxA, nebulaCtxB] = [nebulaCtxB, nebulaCtxA];
            [rotationA, rotationB] = [rotationB, rotationA];
            [rotationSpeedA, rotationSpeedB] = [rotationSpeedB, rotationSpeedA];
            fading = false;
            fadeProgress = 0;
        }
    }

    drawStars(time);
    requestAnimationFrame(animate);
}

animate();
