import { initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";
import * as CANNON from 'cannon-es'
const CannonPage: FC = () => {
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
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200, 50, 50),
      new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        side: THREE.DoubleSide,
        roughness: 0.9
      })
    )
    ground.rotateX(-Math.PI / 2)
    scene.add(ground)

    const { world, ball, body, groundMaterial } = mission()
    scene.add(ball)
    const {boxMesh, boxCannon} = missionTwo(scene, world, groundMaterial)

    document.addEventListener('click', () => {
      body.position.y = 40
      boxCannon.position.y = 40
      world.addBody(body)
      world.addBody(boxCannon)
    })


    ref.current!.appendChild(renderer.domElement)

    const draw = () => {
      world.step(1 / 60)
      ball.position.copy(body.position)

      boxMesh.position.copy(boxCannon.position)
      boxMesh.quaternion.copy(boxCannon.quaternion)

      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = () => {
    const bodyMaterial = new CANNON.Material()
    const body = new CANNON.Body({
      mass: 20,
      position: new CANNON.Vec3(-90, 40, 90),
      shape: new CANNON.Sphere(1),
      material: bodyMaterial
    })

    const world = new CANNON.World()
    world.gravity.set(0, -19.82, 0)
    world.addBody(body)

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(1),
      new THREE.MeshStandardMaterial({
        color: 0xff_00_ff,
        metalness: 0.9,
        roughness: 0.1,
      })
    )


    const groundMaterial = new CANNON.Material()
    const groundBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Plane(),
      material: groundMaterial
    })
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
    world.addBody(groundBody)

    const contactMaterial = new CANNON.ContactMaterial(
      groundMaterial,
      bodyMaterial,
      {
        friction: 0.5,
        restitution: 0.6,
      }
    )
    world.addContactMaterial(contactMaterial)

    ball.position.set(-90, 40, 90)

    body.addEventListener('collide', (event: any) => {
      const contact = event.contact;
      const ImpactV = contact.getImpactVelocityAlongNormal();
      console.log('ImpactV', ImpactV);
    })
    

    return {
      world,
      ball,
      body,
      groundMaterial
    }
  }

  const missionTwo = (scene: THREE.Scene, world: CANNON.World, groundMaterial: CANNON.Material) => {
    const _position = new THREE.Vector3(90, 40, -90)
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(20, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xff_ff_00,
        metalness: 0.1,
        roughness: 0.7
      })
    )
    boxMesh.position.copy(_position)
    boxMesh.rotateZ(Math.PI / 6)
    scene.add(boxMesh)
    const boxCannonMaterial = new CANNON.Material()
    const boxCannon = new CANNON.Body({
      mass: 50,
      position: new CANNON.Vec3(_position.x, _position.y, _position.z),
      shape: new CANNON.Box(new CANNON.Vec3(10, 10, 10)),
      material: boxCannonMaterial,
      quaternion: new CANNON.Quaternion().setFromEuler(0, 0, Math.PI / 6)
    })
    world.addBody(boxCannon)

    const contactMaterial = new CANNON.ContactMaterial(
      groundMaterial,
      boxCannonMaterial,
      {
        friction: 0.1,
        restitution: 0.2,
      }
    )
    world.addContactMaterial(contactMaterial)
    return {
      boxCannon,
      boxMesh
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

export default CannonPage