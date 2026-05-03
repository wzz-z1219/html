// 粒子动画 - 移动端优化
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
let animationId;

function resizeCanvas() {
    // 移动端优化：使用window.innerWidth和innerHeight
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // 移动端减少粒子数量
        this.size = Math.random() * 2 + 0.5;
        const speedFactor = window.innerWidth < 768 ? 0.3 : 1;
        this.speedX = (Math.random() * 1 - 0.5) * speedFactor;
        this.speedY = (Math.random() * 1 - 0.5) * speedFactor;
        this.opacity = Math.random() * 0.3 + 0.1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // 边界检测
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(46, 125, 50, ${this.opacity})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    // 移动端减少粒子数量
    const particleCount = Math.floor((canvas.width * canvas.height) / 25000);

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(46, 125, 50, ${0.15 * (1 - distance / 100)})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    connectParticles();

    animationId = requestAnimationFrame(animate);
}

// 鼠标/触摸交互
let mouseX = 0;
let mouseY = 0;
let isTouchDevice = false;

// 检测是否为触摸设备
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    isTouchDevice = true;
}

function handleInteraction(x, y) {
    mouseX = x;
    mouseY = y;

    particles.forEach(particle => {
        const dx = particle.x - mouseX;
        const dy = particle.y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 80) {
            const force = (80 - distance) / 80;
            particle.x += dx * force * 0.03;
            particle.y += dy * force * 0.03;
        }
    });
}

// 鼠标事件
canvas.addEventListener('mousemove', (e) => {
    handleInteraction(e.clientX, e.clientY);
});

// 触摸事件
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
}, { passive: false });

canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
});

// 初始化
resizeCanvas();
initParticles();
animate();

// 窗口大小改变时重新初始化
window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

// 页面滚动动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.module-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'all 0.6s ease';
    observer.observe(card);
});

// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
