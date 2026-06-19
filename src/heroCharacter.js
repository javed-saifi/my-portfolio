import * as THREE from 'three';

const LOOK_ANGLES = {
  front: 0,
  right: -0.75,
  left: 0.75,
};

const LOOK_SEQUENCE = ['front', 'right', 'left'];

function createMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.05,
    ...opts,
  });
}

function createCartoonBoy() {
  const boy = new THREE.Group();
  const body = new THREE.Group();
  body.name = 'body';

  const skin = createMaterial(0xffcc99);
  const shirt = createMaterial(0x1a1a1a);
  const pants = createMaterial(0x243b55);
  const shoes = createMaterial(0x111111);
  const accent = createMaterial(0xc8f542, { emissive: 0x334400, emissiveIntensity: 0.15 });
  const hair = createMaterial(0x2c1810);
  const eyeWhite = createMaterial(0xffffff);
  const pupilMat = createMaterial(0x111111);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.55, 8, 16), shirt);
  torso.position.y = 0.95;
  body.add(torso);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.88), accent);
  stripe.position.set(0, 1.05, 0);
  body.add(stripe);

  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.45, 6, 12), pants);
  leftLeg.position.set(-0.2, 0.28, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.2;
  body.add(leftLeg, rightLeg);

  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.34), shoes);
  leftShoe.position.set(-0.2, 0.02, 0.04);
  const rightShoe = leftShoe.clone();
  rightShoe.position.x = 0.2;
  body.add(leftShoe, rightShoe);

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.38, 6, 10), shirt);
  leftArm.position.set(-0.55, 1.0, 0);
  leftArm.rotation.z = 0.25;
  const rightArm = leftArm.clone();
  rightArm.position.x = 0.55;
  rightArm.rotation.z = -0.25;
  body.add(leftArm, rightArm);

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), skin);
  leftHand.position.set(-0.68, 0.72, 0);
  const rightHand = leftHand.clone();
  rightHand.position.x = 0.68;
  body.add(leftHand, rightHand);

  const head = new THREE.Group();
  head.name = 'head';
  head.position.y = 1.62;

  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), skin));

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hair
  );
  hairTop.position.y = 0.08;
  head.add(hairTop);

  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.32), hair);
  hairSideL.position.set(-0.36, 0.02, 0);
  const hairSideR = hairSideL.clone();
  hairSideR.position.x = 0.36;
  head.add(hairSideL, hairSideR);

  const pupils = [];

  const makeEye = (x) => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.04, 0.32);
    eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), eyeWhite));
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), pupilMat);
    pupil.position.z = 0.045;
    eye.add(pupil);
    pupils.push(pupil);
    return eye;
  };

  head.add(makeEye(-0.14), makeEye(0.14));

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.018, 8, 16, Math.PI),
    createMaterial(0xcc6666)
  );
  smile.position.set(0, -0.1, 0.34);
  smile.rotation.x = Math.PI;
  head.add(smile);

  body.add(head);
  boy.add(body);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  boy.add(shadow);

  return { boy, head, body, leftArm, rightArm, pupils };
}

export function initHeroCharacter() {
  const container = document.getElementById('hero-character-wrap');
  const canvas = document.getElementById('hero-character');
  if (!container || !canvas) return;

  const showFallback = () => {
    container.style.display = 'none';
    document.querySelector('.hero__fallback')?.classList.add('hero__fallback--visible');
    document.querySelector('.hero__model-hint')?.remove();
  };

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    showFallback();
    return;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 1.15, 3.8);
  camera.lookAt(0, 1.0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc8f542, 0.35);
  fillLight.position.set(-4, 2, 2);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xc8f542, 0.6, 12);
  rimLight.position.set(0, 2, -2);
  scene.add(rimLight);

  const { boy, head, body, leftArm, rightArm, pupils } = createCartoonBoy();
  boy.position.y = 0.05;
  scene.add(boy);

  let lookIndex = 0;
  let baseLookY = LOOK_ANGLES.front;
  let targetLookY = LOOK_ANGLES.front;
  const mouse = { x: 0, y: 0 };
  const smoothMouse = { x: 0, y: 0 };
  const clock = new THREE.Clock();

  const cycleTimer = setInterval(() => {
    lookIndex = (lookIndex + 1) % LOOK_SEQUENCE.length;
    targetLookY = LOOK_ANGLES[LOOK_SEQUENCE[lookIndex]];
  }, 1000);

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  window.addEventListener('mousemove', onPointerMove);

  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08;
    smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08;
    baseLookY += (targetLookY - baseLookY) * 0.08;

    head.rotation.y = baseLookY + smoothMouse.x * 0.45;
    head.rotation.x = smoothMouse.y * 0.12;
    body.rotation.y = smoothMouse.x * 0.12;

    pupils.forEach((p) => {
      p.position.x = smoothMouse.x * 0.025;
      p.position.y = -smoothMouse.y * 0.015;
    });

    boy.position.y = 0.05 + Math.sin(t * 2) * 0.03;
    body.scale.y = 1 + Math.sin(t * 2.5) * 0.008;
    leftArm.rotation.z = 0.25 + Math.sin(t * 1.5) * 0.05;
    rightArm.rotation.z = -0.25 - Math.sin(t * 1.5) * 0.05;

    renderer.render(scene, camera);
  }

  animate();

  return () => {
    clearInterval(cycleTimer);
    window.removeEventListener('mousemove', onPointerMove);
    resizeObserver.disconnect();
    renderer.dispose();
  };
}
