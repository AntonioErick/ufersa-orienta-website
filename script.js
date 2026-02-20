// background
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('hero-canvas-container');

    // camera perspectiva
    if (container) {
        const scene = new THREE.Scene();
        const getFOV = () => window.innerWidth < 768 ? 85 : 75;
        
        const camera = new THREE.PerspectiveCamera(
            getFOV(), 
            container.clientWidth / container.clientHeight, 
            0.1, 
            3000
        );
        camera.position.z = 1000;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
        container.appendChild(renderer.domElement);
        
        // estrelas
        const starsCount = window.innerWidth < 768 ? 2000 : 5000; 
        const spread = 2500;

        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starsCount * 3);
        const colors = new Float32Array(starsCount * 3);

        const colorPalette = [
            new THREE.Color(0x00f5ff), 
            new THREE.Color(0x0077be), 
            new THREE.Color(0x4da6ff), 
            new THREE.Color(0xffffff)
        ];

        for (let i = 0; i < starsCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * spread;
            positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
            positions[i * 3 + 2] = (Math.random() - 0.5) * spread;

            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: window.innerWidth < 768 ? 3 : 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        const starField = new THREE.Points(geometry, material);
        scene.add(starField);

        // movimento interativo
        let mouseX = 0;
        let mouseY = 0;
        const targetX = window.innerWidth / 2;
        const targetY = window.innerHeight / 2;

        const handleMove = (x, y) => {
            mouseX = (x / window.innerWidth) - 0.5;
            mouseY = (y / window.innerHeight) - 0.5;
        };

        window.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
        window.addEventListener('touchmove', (e) => {
            if(e.touches.length > 0) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        // animacao
        function animate() {
            requestAnimationFrame(animate);

            starField.rotation.y += 0.0004; 
            starField.rotation.x += 0.0001;

            const movementSpeed = 0.05;
            camera.position.x += (mouseX * 400 - camera.position.x) * movementSpeed;
            camera.position.y += (-mouseY * 400 - camera.position.y) * movementSpeed;
            camera.lookAt(scene.position);

            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener('resize', () => {
            const width = container.clientWidth;
            const height = container.clientHeight;

            camera.aspect = width / height;
            camera.fov = getFOV(); 
            camera.updateProjectionMatrix();
            
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        });
    }
});

//cards
const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

document.querySelectorAll(".card").forEach((card) => {
    
    if (!isTouch) {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10; 
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transition = "none";
            
            card.style.transform = `
                perspective(1000px)
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg) 
                scale3d(1.05, 1.05, 1.05)
            `;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transition = "transform 0.5s ease, box-shadow 0.5s ease";
            card.style.transform = ""; 
        });
    }
});