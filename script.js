// Background Responsivo e Otimizado
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('hero-canvas-container');

    if (container) {
        // --- 1. CONFIGURAÇÃO DA CENA ---
        const scene = new THREE.Scene();
        
        // FOV ajustado dinamicamente para manter a escala visual em telas verticais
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
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limita o pixel ratio para performance
        container.appendChild(renderer.domElement);

        // --- 2. CRIAÇÃO DAS ESTRELAS (SISTEMA DE PARTÍCULAS DINÂMICO) ---
        
        // Ajusta a quantidade de estrelas conforme a potência do dispositivo/tela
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

        // --- 3. INTERAÇÃO (SUAVE E MOBILE-FRIENDLY) ---
        let mouseX = 0;
        let mouseY = 0;
        const targetX = window.innerWidth / 2;
        const targetY = window.innerHeight / 2;

        const handleMove = (x, y) => {
            mouseX = (x / window.innerWidth) - 0.5;
            mouseY = (y / window.innerHeight) - 0.5;
        };

        window.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
        
        // Suporte para touch (Opcional: efeito de paralaxe com o dedo)
        window.addEventListener('touchmove', (e) => {
            if(e.touches.length > 0) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        // --- 4. ANIMAÇÃO ---
        function animate() {
            requestAnimationFrame(animate);

            // Rotação constante
            starField.rotation.y += 0.0004; 
            starField.rotation.x += 0.0001;

            // Interação de paralaxe suavizada (Lerping)
            const movementSpeed = 0.05;
            camera.position.x += (mouseX * 400 - camera.position.x) * movementSpeed;
            camera.position.y += (-mouseY * 400 - camera.position.y) * movementSpeed;
            camera.lookAt(scene.position);

            renderer.render(scene, camera);
        }

        animate();

        // --- 5. RESPONSIVIDADE (RE-CALCULO TOTAL) ---
        window.addEventListener('resize', () => {
            const width = container.clientWidth;
            const height = container.clientHeight;

            camera.aspect = width / height;
            camera.fov = getFOV(); // Reajusta o campo de visão
            camera.updateProjectionMatrix();
            
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        });
    }
});

//cards
const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

document.querySelectorAll(".card").forEach((card) => {
    
    // Se não for celular, ativa o efeito
    if (!isTouch) {
        
        // 1. O Mouse entra e se move: Calcula a inclinação
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            
            // Posição do mouse dentro do card
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Encontra o centro do card
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Matemática da rotação (O '20' define a intensidade da inclinação)
            // Multiplicamos por -1 no X para o movimento parecer natural (física)
            const rotateX = ((y - centerY) / centerY) * -10; 
            const rotateY = ((x - centerX) / centerX) * 10;

            // Removemos a transição suave DURANTE o movimento para evitar "lag" (atraso)
            card.style.transition = "none";
            
            // Aplicamos a transformação 3D
            // perspective(1000px): Essencial para o efeito 3D acontecer
            // scale3d(1.05...): Dá um leve zoom extra além do CSS
            card.style.transform = `
                perspective(1000px)
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg) 
                scale3d(1.05, 1.05, 1.05)
            `;
        });

        // 2. O Mouse sai: Reseta tudo
        card.addEventListener("mouseleave", () => {
            // Adiciona transição suave para o card voltar à posição original devagar
            card.style.transition = "transform 0.5s ease, box-shadow 0.5s ease";
            
            // Remove os estilos inline para que o CSS original (.card:hover) volte a mandar
            card.style.transform = ""; 
        });
    }
});