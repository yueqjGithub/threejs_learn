import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";
const MorphPage:FC = () => {
  const ctxRef = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)
  const main = () => {
    const w = ctxRef.current?.offsetWidth || 0
    const h = ctxRef.current?.offsetHeight || 0

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(95, w / h, 0.1, 1000)
    camera.position.set(0, 300, 800)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    const ctrl = new OrbitControls(camera, ctxRef.current!)
    scene.add(camera)
    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 1)
    ctxRef.current?.appendChild(renderer.domElement)
    ctrl.addEventListener('change', () => { 
      renderer.render(scene, camera)
    })
    const amblight = new THREE.AmbientLight(0xffffff)
    scene.add(amblight)

    const pointLight = new THREE.PointLight(0xffffff)
    pointLight.position.set(0, 300, 800)

    mission(scene)
    const draw = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = (scene: THREE.Scene) => {
    const geometry = new THREE.BoxGeometry(100, 100, 100)
    const target1 = new THREE.BoxGeometry(100,200,100)
    const target2 = new THREE.BoxGeometry(100,200,200)

    geometry.morphAttributes.position = [target1.attributes.position, target2.attributes.position]

    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color: 0xffffff
    }))

    mesh.morphTargetInfluences![1] = 1

    scene.add(mesh)
  }

  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true
      main()
    }
  }, [])
  return (
    <div className="w-full h-full" ref={ctxRef}></div>
  )
}

export default MorphPage