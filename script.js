import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfefdfd);
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
const renderer = new THREE.WebGLRenderer(
    {antialias: true, alpha: true}
);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.querySelector(".model").appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

function basicAnimate() {
  requestAnimationFrame(basicAnimate);
  renderer.render(scene, camera);
}
basicAnimate();

let model;
const loader = new GLTFLoader();
loader.load(
    "./assets/scene.glb",
    function (gltf) {
        model = gltf.scene;
        model.traverse(function (node) {
            if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });
       const box = new THREE.Box3().setFromObject(model);
         const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        
        // Rotate on Z-axis and Y-axis to show front view
        model.rotation.z = Math.PI / 2;
        model.rotation.y = Math.PI / 2
        
        scene.add(model);

        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        camera.position.z = maxDim * 2;

        model.scale.set(0, 0, 0);
        playInitialAnimation();

        animate();


        
    }
);
const floatAmplitude = 0.2;
const floatSpeed = 1.50;
const rotationSpeed = 0.2;
let isFloatingUp = true;
let isFloating = true;
let currentScoll = 0;
let scanTimeOut;

const stickyHeight = window.innerHeight ;
const scannerSection = document.querySelector(".scanner");
const scannerPosition = scannerSection.offsetTop;
const scanContainer = document.querySelector(".scan-container");
gsap.set(scanContainer, {scale:0});

function playInitialAnimation() {
    if (model)  {
        gsap.to(model.scale, {x: 1, y: 1, z: 1, duration: 1.5, ease: "power2.out"});
    }
     gsap.to(scanContainer, {scale:1, duration: 1.5, ease: "power2.out"});

}
ScrollTrigger.create({
    trigger: "body",
    start: "top top",
    end: "top - 10",
    onEnterBack: () => {
       if(model){
        gsap.to(model.scale, {x: 1, y: 1, z: 1, duration: 1.5, ease: "power2.out"});
       isFloating = true;
    }
    gsap.to(scanContainer, {scale:1, duration: 1.5, ease: "power2.out"});
    }
});

ScrollTrigger.create({
    trigger: ".scanner",
    start: "top top",
    end: `${stickyHeight}px`,
    pin: true,
    onEnter : () => {
        if(model){
            isFloating = false;
            model.position.y = 0;
            // Removed scanSound as it's not defined - add if you have an audio file
            // scanTimeOut = setTimeout(() => {
            //     scanSound.currentTime = 0;
            //     scanSound.play();
            // }, 500);
            gsap.to(model.rotation, { y:
             model.rotation.y + Math.PI * 2, duration: 1, ease: "power2.inOut",
            onComplete: () => {
                gsap.to(model.scale, {x: 0, y: 0, z: 0, duration: 1.5, ease: "power2.in",
                onComplete: () => {
                    gsap.to(scanContainer, {scale:0, duration: 0.5, ease: "power2.in"});
                }
                    
                });
            }
            });

        }
    },
    onLeaveBack : () => {
       gsap.set(scanContainer, {scale:0});
       gsap.to(scanContainer, {scale:1, duration: 1, ease: "power2.out"});
        } 
    
});


lenis.on("scroll", (e) => {
    currentScoll = e.scroll;
});

function animate() {
    if (model) {
        if (isFloating) {
            const floatOffset = floatAmplitude * Math.sin(floatSpeed * Date.now() * 0.001);
            model.position.y = floatOffset;
   
        }
        const scrollProgress = Math.min(currentScoll / scannerPosition, 1);

        // Keep 3D scroll effect on X-axis
        if (scrollProgress < 1) {
            model.rotation.x = scrollProgress * Math.PI * 2;
        }
        // Continuous Y-axis rotation for spinning effect
        if (scrollProgress < 1) {
            model.rotation.y += 0.01 * rotationSpeed;
        }
   }

renderer.render(scene, camera);
requestAnimationFrame(animate);
}