import { initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/Addons.js";
const MartixThreePage: FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const initRef = useRef<boolean>(false);
  const main = () => {
    if (!ref.current) {
      return
    }
    const w = ref.current.offsetWidth || 0
    const h = ref.current.offsetHeight || 0


    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    })
    renderer.setSize(w, h)
    renderer.setPixelRatio(window.devicePixelRatio)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000)
    camera.position.set(0, 0, 100)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)

    const cameraCtrl = new OrbitControls(camera, ref.current)
    cameraCtrl.addEventListener('change', () => {
      renderer.render(scene, camera)
    })

    const ablight = new THREE.AmbientLight(0xffffff)
    ablight.intensity = 1.2
    scene.add(ablight)

    const directLight = new THREE.DirectionalLight(0xffffff, 2)
    directLight.position.set(0, 60, -100)
    scene.add(directLight)
    const directLightHelper = new THREE.DirectionalLightHelper(directLight, 5)
    scene.add(directLightHelper)

    const axsHelper = new THREE.AxesHelper(100)
    scene.add(axsHelper)

    initSky(scene, renderer)

    ref.current?.appendChild(renderer.domElement)

    mission(scene)
    const draw = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }

    draw()
  }

  const mission = (scene: THREE.Scene) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(20, 20, 20),
      new THREE.MeshPhongMaterial({ color: 0xffffff })
    )
    scene.add(box)

    const translateMartix = new THREE.Matrix4()
    translateMartix.elements = [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      -40, 0, 0, 1
    ]
    box.applyMatrix4(translateMartix)

    const scaleMartix = new THREE.Matrix4()
    scaleMartix.elements = [
      2, 0, 0, 0,
      0, 2, 0, 0,
      0, 0, 2, 0,
      0, 0, 0, 1
    ]
    box.applyMatrix4(scaleMartix)
  }

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true
    main()
  }, [])
  return (
    <div className="w-full h-full" ref={ref}></div>
  )
}

export default MartixThreePage;