import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { EffectComposer, GlitchPass, OrbitControls, OutlinePass, RenderPass, UnrealBloomPass } from "three/examples/jsm/Addons.js";

let inited = false
const drawMain = (ref?: HTMLDivElement | null) => {
  if (!ref) {
    return
  }
  if (inited) {
    return
  }
  inited = true
  const w = ref.offsetWidth || 0
  const h = ref.offsetHeight || 0
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1500);
  camera.position.set(0, 100, 600)
  camera.lookAt(new THREE.Vector3(0, 0, 0))
  scene.add(camera);

  const light = new THREE.AmbientLight(0xffffff);
  light.intensity = 0.8
  scene.add(light);

  const renderer = new THREE.WebGLRenderer({
    antialias: true
  });
  renderer.setSize(w, h);
  renderer.setClearColor(0x000000, 1);
  ref.appendChild(renderer.domElement);

  genGround(scene)

  genDirectLight(scene)

  renderer.shadowMap.enabled = true
  renderer.render(scene, camera);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.addEventListener('change', () => {
    renderer.render(scene, camera);
  })

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const outlinePass = new OutlinePass(new THREE.Vector2(w, h), scene, camera)
  const _cube = scene.getObjectByName('cube1')
  outlinePass.selectedObjects = [_cube!]

  outlinePass.visibleEdgeColor.set(0xff0000)
  outlinePass.edgeThickness = 4
  outlinePass.edgeStrength = 6
  outlinePass.pulsePeriod = 1

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.1, 0.1, 0.1)

  const glitchPass = new GlitchPass()

  composer.addPass(outlinePass)
  composer.addPass(bloomPass)
  composer.addPass(glitchPass)

  const _render = () => {
    // renderer.render(scene, camera);
    composer.render();
    requestAnimationFrame(_render)
  }

  _render()
}

const genGround = (scene: THREE.Scene) => {
  const pointArr = [
    new THREE.Vector2(-400, -400),
    new THREE.Vector2(400, -400),
    new THREE.Vector2(400, 400),
    new THREE.Vector2(-400, 400)
  ]

  const shape = new THREE.Shape(pointArr)
  const geometry = new THREE.ShapeGeometry(shape)
  const material = new THREE.MeshLambertMaterial({
    color: 0x00ff00,
    side: THREE.DoubleSide
  })
  const mesh = new THREE.Mesh(geometry, material)

  mesh.rotateX(Math.PI / 2)

  scene.add(mesh)

  genCube(scene)

  genBall(scene)

  mesh.receiveShadow = true
}

const genDirectLight = (scene: THREE.Scene) => {
  const dLight = new THREE.DirectionalLight(0xffffff)
  dLight.position.set(100, 200, 100)
  dLight.intensity = 1000
  scene.add(dLight)
  dLight.target.position.set(0, 0, 0)

  dLight.castShadow = true

  const cameraHelper = new THREE.CameraHelper(dLight.shadow.camera)

  dLight.shadow.camera.left = -200
  dLight.shadow.camera.right = 200
  dLight.shadow.camera.top = 200
  dLight.shadow.camera.bottom = -200
  dLight.shadow.camera.near = 1
  dLight.shadow.camera.far = 1500

  dLight.shadow.mapSize.width = 1200
  dLight.shadow.mapSize.height = 1200
  dLight.shadow.radius = 8

  scene.add(cameraHelper)
}

const genCube = (scene: THREE.Scene) => {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(100, 100, 100),
    new THREE.MeshPhongMaterial({
      color: 0x00ffff,
    })
  )

  scene.add(cube)

  cube.name = 'cube1'
  cube.position.set(0, 100, 0)

  cube.castShadow = true


  const _r = () => {
    cube.rotation.y += 0.01
    cube.rotation.x += 0.02
    cube.rotation.z += 0.04
    requestAnimationFrame(_r)
  }

  _r()
}

const genBall = (scene: THREE.Scene) => {
  const _ball = new THREE.Mesh(
    new THREE.SphereGeometry(25, 25),
    new THREE.MeshPhongMaterial({
      color: 0xff00ff,
    })
  )
  scene.add(_ball)
  _ball.name = 'circle1'
  _ball.position.set(-100, 150, 100)
  _ball.castShadow = true
}

const HomePage:FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    drawMain(ref.current)
  }, [])
  return (
    <div className="w-full h-full" ref={ref}></div>
  )
}

export default HomePage
