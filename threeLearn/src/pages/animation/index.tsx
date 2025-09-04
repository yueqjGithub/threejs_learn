import { useEffect, useRef, type FC } from "react";
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/Addons.js";
import GUI from "three/examples/jsm/libs/lil-gui.module.min.js";
const AnimationPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)

  const main = () => {
    const ANI_ALL_TIME = 6
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000)
    camera.position.set(0, 300, 800)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)

    const dLight = new THREE.DirectionalLight(0xffffff)
    dLight.position.set(0, 400, 400)
    dLight.intensity = 1000
    scene.add(dLight)
    const lightHelper = new THREE.DirectionalLightHelper(dLight, 5)
    scene.add(lightHelper)
    dLight.target.position.set(0, 0, 0)



    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 1)
    ref.current?.appendChild(renderer.domElement)

    const ctr = new OrbitControls(camera, renderer.domElement)
    ctr.addEventListener('change', () => {
      renderer.render(scene, camera)
    })

    const ablight = new THREE.AmbientLight(0xffffff, 2)
    scene.add(ablight)

    const box = new THREE.BoxGeometry(100, 100, 100)
    const mat = new THREE.MeshPhongMaterial({
      color: 0xff0000
    })
    const mesh = new THREE.Mesh(box, mat)
    scene.add(mesh)
    mesh.name = 'box'

    const gui = new GUI()

    // animation
    const clock = new THREE.Clock()
    const times = [0, ANI_ALL_TIME / 2, ANI_ALL_TIME]
    const ani_positions = [0,0,0,0,100,0,100,0,0]

    const posKf = new THREE.KeyframeTrack('box.position', times, ani_positions)
    const colorKf = new THREE.KeyframeTrack('box.material.color', times, [1,0,0,0,1,0,0,0,1])

    const aniClip = new THREE.AnimationClip('box_ani', ANI_ALL_TIME, [posKf, colorKf])

    const mixer = new THREE.AnimationMixer(mesh)

    const clipAct = mixer.clipAction(aniClip)

    // clipAct.loop = THREE.LoopPingPong
    clipAct.loop = THREE.LoopOnce
    clipAct.clampWhenFinished = true

    clipAct.play()
    clipAct.time = 0
    clipAct.paused = true

    gui.add(clipAct, 'time', 0, ANI_ALL_TIME)

    const draw = () => {
      const frameT = clock.getDelta()
      mixer.update(frameT)
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }

    draw()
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

export default AnimationPage