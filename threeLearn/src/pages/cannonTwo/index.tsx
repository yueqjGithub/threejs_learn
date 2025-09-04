import { generateTerrain, initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { DRACOLoader, GLTFLoader, OrbitControls } from "three/examples/jsm/Addons.js";
import * as CANNON from 'cannon-es'
const CannonTwoPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)

  const main = async () => {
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
    // generateTerrain(scene)
    const { world, chairBody, chair, ground } = await mission(scene)

    const groundBox = new THREE.Box3().setFromObject(ground)
    const _min_y = groundBox.min.y

    ref.current!.appendChild(renderer.domElement)

    const draw = () => {
      if (chairBody.position.y > _min_y) {
        world.step(1 / 60)
        chair.scene.position.copy(chairBody.position)
        chair.scene.quaternion.copy(chairBody.quaternion)

        const _currentCameraPosition = new THREE.Vector3(chairBody.position.x, chairBody.position.y, chairBody.position.z + 80)
        camera.position.copy(_currentCameraPosition)
        camera.lookAt(chairBody.position.x, chairBody.position.y, chairBody.position.z)
        camera.updateProjectionMatrix()
      }

      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = async (scene: THREE.Scene) => {
    const loader = new GLTFLoader()
    const deraco = new DRACOLoader()
    deraco.setDecoderPath('/draco/')
    loader.setDRACOLoader(deraco)

    const chair = await loader.loadAsync('/model/chair.glb')
    scene.add(chair.scene)

    const _position = new THREE.Vector3(0, 100, 0)
    const quart = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 6))

    chair.scene.position.copy(_position)
    chair.scene.quaternion.copy(quart)
    const box = new THREE.Box3().setFromObject(chair.scene)

    const world = new CANNON.World()
    world.gravity.set(0, -9.8, 0)

    const chairCannonMaterial = new CANNON.Material()
    const chairBody = new CANNON.Body({
      mass: 200,
      shape: new CANNON.Box(new CANNON.Vec3((box.max.x - box.min.x) / 2, (box.max.y - box.min.y) / 2, (box.max.z - box.min.z) / 2)),
      material: chairCannonMaterial,
      position: new CANNON.Vec3(_position.x, _position.y, _position.z),
      quaternion: new CANNON.Quaternion(quart.x, quart.y, quart.z, quart.w)
    })
    world.addBody(chairBody)

    const groundMaterial = new CANNON.Material()
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200, 50, 50),
      new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        side: THREE.DoubleSide,
        roughness: 1,
      }),
    )
    ground.rotateX(-Math.PI / 4)
    scene.add(ground)

    const groundBody = new CANNON.Body({
      shape: new CANNON.Plane(),
      mass: 0,
      material: groundMaterial,
    })
    groundBody.quaternion.setFromEuler(-Math.PI / 4, 0, 0)
    world.addBody(groundBody)

    const contractMaterial = new CANNON.ContactMaterial(
      groundMaterial,
      chairCannonMaterial,
      {
        friction: 0.5,
        restitution: 0.6,
      }
    )
    world.addContactMaterial(contractMaterial)

    return {
      world,
      groundBody,
      chairBody,
      chair,
      ground
    }
  }

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true
    main()
  }, [])
  // useEffect(() => {
  //   keyBind()
  //   return () => {
  //     key_signal?.abort()
  //   }
  // }, [])
  return (
    <div className="w-full h-full" ref={ref}></div>
  )
}

export default CannonTwoPage