import { initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { GLTFLoader, OrbitControls } from "three/examples/jsm/Addons.js";

const keyState = {
  KeyW: false,
  KeyA: false,
  KeyS: false,
  KeyD: false,
  KeyQ: false,
  KeyE: false,
}

let signal = new AbortController()
const KeyboardPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)

  const main = () => {
    const w = ref.current!.offsetWidth || 0
    const h = ref.current!.offsetHeight || 0
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000)
    camera.position.set(0, 40, 200)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)

    const ablight = new THREE.AmbientLight(0xa3a300, 3)
    scene.add(ablight)

    const directLight = new THREE.DirectionalLight(0xffffff, 2)
    directLight.position.set(0, 40, -100)
    directLight.target.position.set(0, 0, 0)
    scene.add(directLight)

    const axsHelper = new THREE.AxesHelper(100)
    scene.add(axsHelper)

    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 1)

    const cameraCtrl = new OrbitControls(camera, ref.current!)
    cameraCtrl.addEventListener('change', () => {
      renderer.render(scene, camera)
    })

    initSky(scene, renderer)

    ref.current!.appendChild(renderer.domElement)

    loaderHandler(scene)

    mission(scene, camera)

    const draw = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const loaderHandler = async (scene: THREE.Scene) => {
    try {
      const loader = new GLTFLoader()
      const zy = await loader.loadAsync('/model/chair.glb')
      const player = scene.getObjectByName('player')
      player?.add(zy.scene)
    } catch (e) {
      console.error(e)
    }
  }

  const mission = (scene: THREE.Scene, camera: THREE.Camera) => {
    const player = new THREE.Mesh(
      new THREE.SphereGeometry(20, 20, 20),
      new THREE.MeshPhongMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3
      })
    )
    const group = new THREE.Group()
    
    group.add(player)
    const arrowHelper = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 0), 50, 0x00ff00)
    player.add(arrowHelper)

    group.add(camera)
    group.name = 'player'
    camera.position.set(0, 10, 40)
    // player.rotateY(Math.PI / 4)
    scene.add(group)

    const player_current_position = new THREE.Vector3()
    const loop = () => {
      // const delta = clock.getDelta()
      if (keyState.KeyW) {
        const _q = group.quaternion.clone()
        group.position.add(new THREE.Vector3(0, 0, -1).applyQuaternion(_q))
      }
      if (keyState.KeyS) {
        const _q = group.quaternion.clone()
        group.position.add(new THREE.Vector3(0, 0, 1).applyQuaternion(_q))
      }
      if (keyState.KeyQ) {
        if (group.rotation.y < Math.PI / 2) {
          group.rotation.y += 0.01
        }
      }
      if (keyState.KeyE) {
        if (group.rotation.y > -Math.PI / 2) {
          group.rotation.y -= 0.01
        }
      }
      if (keyState.KeyD) {
        const _dir = new THREE.Vector3()
        group.getWorldDirection(_dir)
        const _pos = new THREE.Vector3()
        group.getWorldPosition(_pos)
        const _t = new THREE.Vector3(0, 1, 0)
        const _left = _t.clone().cross(_dir)

        group.position.add(_left.clone().multiplyScalar(1))
      }

      if (keyState.KeyA) {
        const _dir = new THREE.Vector3()
        group.getWorldDirection(_dir)
        const _pos = new THREE.Vector3()
        group.getWorldPosition(_pos)
        const _t = new THREE.Vector3(0, 1, 0)
        const _right = _dir.clone().cross(_t)

        group.position.add(_right.clone().multiplyScalar(1))
      }

      player.getWorldPosition(player_current_position)
      camera.lookAt(player_current_position)

      requestAnimationFrame(loop)
    }
    loop()
  }

  const keyEventer = () => {
    document.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'KeyW':
          keyState.KeyW = true
          break
        case 'KeyS':
          keyState.KeyS = true
          break
        case 'KeyA':
          keyState.KeyA = true
          break
        case 'KeyD':
          keyState.KeyD = true
          break
        case 'KeyQ':
          keyState.KeyQ = true
          break
        case 'KeyE':
          keyState.KeyE = true
          break
        default:
          return
      }
    }, {
      signal: signal.signal
    })
    document.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
          keyState.KeyW = false
          break
        case 'KeyS':
          keyState.KeyS = false
          break
        case 'KeyA':
          keyState.KeyA = false
          break
        case 'KeyD':
          keyState.KeyD = false
          break
        case 'KeyQ':
          keyState.KeyQ = false
          break
        case 'KeyE':
          keyState.KeyE = false
          break
        default:
          return
      }
    }, {
      signal: signal.signal
    })
  }

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true
    main()
  }, [])

  useEffect(() => {
    signal = new AbortController()
    keyEventer()
    return () => signal.abort()
  }, [])


  return (
    <div className="w-full h-full" ref={ref}></div>
  )
}

export default KeyboardPage;