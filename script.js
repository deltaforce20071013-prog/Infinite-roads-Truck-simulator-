
import * as THREE from "three";

import { GLTFLoader } from
"three/addons/loaders/GLTFLoader.js";

// SCENE
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9db6c8);

scene.fog = new THREE.Fog(
  0x9db6c8, 80, 180
);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("scene"),
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

// LIGHTS
scene.add(
  new THREE.HemisphereLight(
    0xffffff,
    0x59634e,
    2
  )
);

const sunlight = new THREE.DirectionalLight(
  0xffffff,
  2.5
);

sunlight.position.set(-25, 40, 20);
sunlight.castShadow = true;

scene.add(sunlight);

// GROUND 100x100
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({
    color: 0x65745b,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;

scene.add(ground);

// ROAD
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(11, 100),
  new THREE.MeshStandardMaterial({
    color: 0x30353a,
    roughness: 1
  })
);

road.rotation.x = -Math.PI / 2;
road.position.y = 0.01;
road.receiveShadow = true;

scene.add(road);

// ROAD LINES
for (let z = -46; z <= 46; z += 8) {

  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 4),
    new THREE.MeshBasicMaterial({
      color: 0xffffff
    })
  );

  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.025, z);

  scene.add(line);
}

// TRUCK GROUP
const truckGroup = new THREE.Group();
scene.add(truckGroup);

// CAMERA SETTINGS
let angle = 0.7;
let distance = 19;
let height = 7;

const target = new THREE.Vector3(0, 2, 0);

function updateCamera() {

  camera.position.set(
    Math.sin(angle) * distance,
    target.y + height,
    Math.cos(angle) * distance
  );

  camera.lookAt(target);
}

updateCamera();

// MODEL LOADING
const loader = new GLTFLoader();

loader.load(
  "./assets/skania_s730_v8.glb",

  (gltf) => {

    const model = gltf.scene;

    // Model o'lchamini taxminan 12 metrga moslash
    const box = new THREE.Box3().setFromObject(model);

    const size = new THREE.Vector3();

    box.getSize(size);

    const maxSize = Math.max(
      size.x,
      size.y,
      size.z
    );

    if (maxSize > 0) {
      model.scale.setScalar(12 / maxSize);
    }

    const newBox = new THREE.Box3().setFromObject(model);

    const center = new THREE.Vector3();

    newBox.getCenter(center);

    model.position.sub(center);

    const finalBox = new THREE.Box3().setFromObject(model);

    model.position.y -= finalBox.min.y;

    model.traverse((object) => {

      if (object.isMesh) {

        object.castShadow = true;
        object.receiveShadow = true;

      }

    });

    truckGroup.add(model);

    document.getElementById("loading").style.display = "none";

    document.getElementById("status").textContent =
      "SKANIA S730 V8 READY";

  },

  (event) => {

    if (event.lengthComputable) {

      const percent = Math.round(
        event.loaded / event.total * 100
      );

      document.getElementById("progressBar")
        .style.width = percent + "%";

      document.getElementById("progressValue")
        .textContent = percent + "%";

    }

  },

  (error) => {

    console.error(error);

    document.getElementById("loading").style.display = "none";

    document.getElementById("error").hidden = false;

    document.getElementById("status").textContent =
      "MODEL ERROR";

  }
);

// TOUCH CAMERA
let dragging = false;
let lastX = 0;
let lastY = 0;

const canvas = renderer.domElement;

canvas.addEventListener("pointerdown", (e) => {

  dragging = true;

  lastX = e.clientX;
  lastY = e.clientY;

  canvas.setPointerCapture(e.pointerId);

});

canvas.addEventListener("pointermove", (e) => {

  if (!dragging) return;

  angle += (e.clientX - lastX) * 0.008;

  height = THREE.MathUtils.clamp(
    height + (lastY - e.clientY) * 0.035,
    1.5,
    18
  );

  lastX = e.clientX;
  lastY = e.clientY;

  updateCamera();

});

canvas.addEventListener("pointerup", () => {
  dragging = false;
});

canvas.addEventListener("pointercancel", () => {
  dragging = false;
});

// CAMERA BUTTON
document.getElementById("cameraBtn")
  .addEventListener("click", () => {

    angle += Math.PI / 2;

    updateCamera();

  });

// RESET BUTTON
document.getElementById("resetBtn")
  .addEventListener("click", () => {

    angle = 0.7;
    distance = 19;
    height = 7;

    updateCamera();

  });

// ANIMATION
function animate() {

  requestAnimationFrame(animate);

  renderer.render(scene, camera);

}

animate();

// RESIZE
window.addEventListener("resize", () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});
  
