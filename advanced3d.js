// Testimonial Carousel Logic
document.addEventListener('DOMContentLoaded', function () {
    const track = document.querySelector('.testi-carousel-track');
    const cards = document.querySelectorAll('.testi-card');
    const left = document.querySelector('.testi-arrow-left');
    const right = document.querySelector('.testi-arrow-right');
    const dots = document.querySelectorAll('.testi-dot');
    let idx = 0;
    function updateCarousel(newIdx) {
        idx = (newIdx + cards.length) % cards.length;
        track.style.transform = `translateX(-${idx * 100}%)`;
        dots.forEach((d,i)=>d.classList.toggle('active',i===idx));
    }
    if(track && cards.length && left && right && dots.length) {
        left.addEventListener('click',()=>updateCarousel(idx-1));
        right.addEventListener('click',()=>updateCarousel(idx+1));
        dots.forEach((d,i)=>d.addEventListener('click',()=>updateCarousel(i)));
        updateCarousel(0);
    }
});

// Skills Animation
function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target;
                const targetWidth = progressBar.getAttribute('data-width');
                
                // Set CSS custom property for animation
                progressBar.style.setProperty('--target-width', targetWidth + '%');
                
                // Animate the width
                setTimeout(() => {
                    progressBar.style.width = targetWidth + '%';
                }, 300);
                
                // Unobserve after animation
                observer.unobserve(progressBar);
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    });
    
    skillBars.forEach(bar => observer.observe(bar));
}

// Initialize skills animation when DOM is loaded
document.addEventListener('DOMContentLoaded', animateSkillBars);

// advanced3d.js
// 3D background with GSAP and ScrollTrigger animations
let scene, camera, renderer, light, galaxyPoints, galaxyMaterial;

function init3D() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('bg-3d').appendChild(renderer.domElement);

    createGalaxy();

    // Lighting
    light = new THREE.PointLight(0xffffff, 1.2, 100);
    light.position.set(5, 5, 10);
    scene.add(light);

    camera.position.z = 5;
    animate();
}

function createGalaxy() {
    // Helper to make a soft circular gradient texture for smooth stars
    function generateStarTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext('2d');
        const g = ctx.createRadialGradient(64,64,0,64,64,64);
        g.addColorStop(0,'rgba(255,255,255,1)');
        g.addColorStop(0.25,'rgba(255,255,255,0.9)');
        g.addColorStop(0.5,'rgba(255,255,255,0.35)');
        g.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(64,64,64,0,Math.PI*2);
        ctx.fill();
        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 4;
        return tex;
    }

    const params = {
        count: 4200,
        radius: 20,
        branches: 6,
        spin: 1.25,
        randomness: 0.85,
        randomnessPower: 2.6,
        insideColor: new THREE.Color(0xffffff)
    };

    const colorPalette = [
        new THREE.Color('#4fd1c5'), // teal
        new THREE.Color('#0d80f2'), // blue
        new THREE.Color('#ffb86c'), // orange
        new THREE.Color('#ff6f91'), // pink
        new THREE.Color('#a271ff'), // purple
        new THREE.Color('#ffd4f0')  // soft light
    ];

    const positions = new Float32Array(params.count * 3);
    const colors = new Float32Array(params.count * 3);

    for (let i = 0; i < params.count; i++) {
        const i3 = i * 3;
        const radius = Math.random() * params.radius;
        const branchAngle = (i % params.branches) / params.branches * Math.PI * 2;
        const spinAngle = radius * params.spin;

        const randPow = params.randomnessPower;
        const randomness = params.randomness;
        const sign = () => (Math.random() < 0.5 ? 1 : -1);
        const randomX = Math.pow(Math.random(), randPow) * sign() * randomness * (params.radius - radius);
        const randomY = Math.pow(Math.random(), randPow) * sign() * randomness * 0.55;
        const randomZ = Math.pow(Math.random(), randPow) * sign() * randomness * (params.radius - radius);

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY * 0.45; // keep flatter disk
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        // Color mixing: pick palette color, blend toward white center based on radius
        const base = colorPalette[Math.floor(Math.random() * colorPalette.length)].clone();
        const mixIntensity = radius / params.radius; // 0 center -> 1 edge
        base.lerp(new THREE.Color('#0a0f1d'), mixIntensity * 0.35); // subtle darkening toward edge
        colors[i3] = base.r;
        colors[i3 + 1] = base.g;
        colors[i3 + 2] = base.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starTexture = generateStarTexture();
    galaxyMaterial = new THREE.PointsMaterial({
        size: 0.22,
        map: starTexture,
        alphaMap: starTexture,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        transparent: true,
        opacity: 0.9
    });

    galaxyPoints = new THREE.Points(geometry, galaxyMaterial);
    galaxyPoints.rotation.x = -0.38;
    galaxyPoints.rotation.z = 0.18;
    scene.add(galaxyPoints);
}

function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.00005;
    if (galaxyPoints) {
        galaxyPoints.rotation.y += 0.0008; // slow drift
        galaxyPoints.rotation.x = -0.4 + Math.sin(t) * 0.05;
    }
    renderer.render(scene, camera);
}

function onScroll() {
    if (!galaxyPoints) return;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollY / docHeight : 0;
    // Parallax: rotate & slight zoom
    galaxyPoints.rotation.y = 0.2 + progress * Math.PI * 0.6;
    galaxyPoints.rotation.z = 0.2 + progress * Math.PI * 0.2;
    const scale = 1 + progress * 0.6;
    galaxyPoints.scale.set(scale, scale, scale);
    // Subtle pulsating opacity
    if (galaxyMaterial) {
        galaxyMaterial.opacity = 0.85 + Math.sin(progress * Math.PI * 2) * 0.1;
    }
    // Camera depth shift (keep content readable)
    camera.position.z = 5 + progress * 2.5;
}

window.addEventListener('scroll', onScroll);
window.addEventListener('resize', () => {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('DOMContentLoaded', () => {
    init3D();
    // GSAP Animations
    gsap.from('.hero h1', { y: 100, opacity: 0, duration: 1.4, ease: 'power4.out' });
    gsap.from('.hero p', { y: 60, opacity: 0, duration: 1, delay: 0.35, ease: 'power3.out' });
    gsap.from('.primary-btn', { y: 30, opacity: 0, duration: .8, delay: 0.9, ease: 'power2.out' });

    const revealSelectors = ['.about','.services .svc-card','.projects .project-card','.skills .skill-tags li','.experience .entry','.testimonials .testi','.contact'];
    revealSelectors.forEach(sel => {
        gsap.utils.toArray(sel).forEach((el,i)=>{
            gsap.from(el,{
                scrollTrigger:{
                    trigger:el,
                    start:'top 85%',
                    toggleActions:'play none none none'
                },
                y:50,
                opacity:0,
                duration:1,
                delay: (sel.includes('svc-card')||sel.includes('project-card')||sel.includes('skill-tags li')||sel.includes('.entry')||sel.includes('.testi')) ? i*0.08 : 0,
                ease:'power2.out'
            });
        });
    });

    // Navbar toggle
    document.body.classList.remove('no-js');
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click',()=>{
            const open = links.classList.toggle('show');
            toggle.classList.toggle('active', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.body.classList.toggle('menu-open', open);
        });
    links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('show'); toggle.classList.remove('active'); toggle.setAttribute('aria-expanded','false'); document.body.classList.remove('menu-open');}));
        window.addEventListener('resize',()=>{
            if (window.innerWidth > 900) { links.classList.remove('show'); document.body.classList.remove('menu-open'); }
        });
    }
});
