import { useEffect, useRef, type FC } from "react";
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/Addons.js";

const createMeshs = (scene: THREE.Scene) => {
  const gemotry = new THREE.SphereGeometry(50, 50)
  const matrial = new THREE.MeshPhongMaterial({
    color: 0xff00ff
  })
  const group = new THREE.Group()

  const ball = new THREE.Mesh(gemotry, matrial)
  ball.name = 'circle1'
  ball.position.set(-100, 100, 0)
  group.add(ball)

  const ball1 = ball.clone()
  ball1.material = ball.material.clone()
  ball1.name = 'circle2'
  ball1.position.set(100, 100, 0)
  group.add(ball1)

  const ball2 = ball.clone()
  ball2.material = ball.material.clone()
  ball2.name = 'circle3'
  ball2.position.set(0, 100, 0)
  group.add(ball2)

  group.position.set(0, 0, 0)
  scene.add(group)

  group.updateMatrixWorld(true)
}

const genRay = (scene: THREE.Scene) => {
  const raycaster = new THREE.Raycaster()
  raycaster.ray.origin = new THREE.Vector3(-200, 100, 0)
  raycaster.ray.direction = new THREE.Vector3(1, 0, 0).normalize()
  
  const circles = [
    scene.getObjectByName('circle1')!,
    scene.getObjectByName('circle2')!,
    scene.getObjectByName('circle3')!,
  ]

  const intersects = raycaster.intersectObjects(circles)

  intersects.forEach((i: any, idx: number) => {
    if (idx === 1) {
      i.object.material.color.set(0x0000ff)
    }
  })
}
const TestPage: FC = () => {
  const main = () => {
    if (!contextRef.current) {
      return
    }
    const w = contextRef.current.offsetWidth || 0
    const h = contextRef.current.offsetHeight || 0

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1500)
    camera.position.set(0, 300, 800)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const directLight = new THREE.DirectionalLight(0xffffff)
    directLight.intensity = 10
    directLight.position.set(0, 300, 700)
    directLight.target.position.set(0, 0, 0)

    const lightHelper = new THREE.DirectionalLightHelper(directLight, 5)
    scene.add(lightHelper)
    scene.add(directLight)

    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })

    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 1)
    contextRef.current.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.addEventListener('change', () => {
      renderer.render(scene, camera)
    })

    createMeshs(scene)
    genRay(scene)

    const _render = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(_render)
    }
    _render()

    const circles = [
      scene.getObjectByName('circle1')!,
      scene.getObjectByName('circle2')!,
      scene.getObjectByName('circle3')!,
    ]

    contextRef.current.addEventListener('click', e => {
      const cx = e.offsetX
      const cy = e.offsetY
      
      const _x = (cx / w) * 2 - 1
      const _y = -(cy / h) * 2 + 1

      const _ray = new THREE.Raycaster()
      _ray.setFromCamera(new THREE.Vector2(_x, _y), camera)

      _ray.intersectObjects(circles).forEach((item: any) => {
        const _color = item.object.material.color
        // item.object.material.color.set(0x0000ff)
        if ((_color as THREE.Color).getHex() === 0x0000ff) {
          item.object.material.color.set(0x00ff00)
        } else {
          item.object.material.color.set(0x0000ff)
        }
      })
    })
  }

  

  const initRef = useRef<boolean>(false)
  const contextRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true
      main()
    }
  }, [])
  return (
    <>
      <div className="w-full h-full" ref={contextRef}></div>
    </>
  )
}

export default TestPage
