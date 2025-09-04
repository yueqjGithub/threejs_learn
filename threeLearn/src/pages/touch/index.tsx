import { initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { Capsule, DRACOLoader, GLTFLoader, Octree, OrbitControls } from "three/examples/jsm/Addons.js";
import * as CANNON from 'cannon-es'

/** 按钮绑定 */
const KEY_CENTER: { [key: string]: boolean } = {
  keyW: false,
  keyA: false,
  keyS: false,
  keyD: false,
  keyQ: false,
  keyE: false
}

/** 按钮绑定 */
let key_signal: AbortController | null = null

/** 按钮绑定 */
const keyBind = () => {
  key_signal = new AbortController()
  document.addEventListener('keydown', (e) => {
    console.log('keydown', e.code)
    switch (e.code) {
      case 'KeyW':
        KEY_CENTER.keyW = true
        break
      case 'KeyS':
        KEY_CENTER.keyS = true
        break
      case 'KeyA':
        KEY_CENTER.keyA = true
        break
      case 'KeyD':
        KEY_CENTER.keyD = true
        break
      case 'KeyQ':
        KEY_CENTER.keyQ = true
        break
      case 'KeyE':
        KEY_CENTER.keyE = true
        break
      default:
    }
  }, {
    signal: key_signal.signal
  })
  document.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'KeyW':
        KEY_CENTER.keyW = false
        break
      case 'KeyS':
        KEY_CENTER.keyS = false
        break
      case 'KeyA':
        KEY_CENTER.keyA = false
        break
      case 'KeyD':
        KEY_CENTER.keyD = false
        break
      case 'KeyE':
        KEY_CENTER.keyE = false
        break
      case 'KeyQ':
        KEY_CENTER.keyQ = false
        break
      default:
    }

  }, {
    signal: key_signal.signal
  })
}

/** 地形生成 */
const generateTerrain = (scene: THREE.Scene) => {
  // 创建平面几何体
  const width = 200;
  const height = 200;
  const widthSegments = 50;
  const heightSegments = 50;

  const geometry = new THREE.PlaneGeometry(
    width,
    height,
    widthSegments,
    heightSegments
  );

  // 获取顶点位置数组
  const positions = geometry.attributes.position.array as Float32Array;

  // 修改顶点Y坐标创建崎岖效果
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const z = positions[i + 1]; // 注意：PlaneGeometry的第二个坐标是Y，但实际上是平面内的另一个轴

    // 使用多种噪声函数组合创建自然地形
    const y = (
      Math.sin(x * 0.1) * Math.cos(z * 0.1) * 5 +
      Math.sin(x * 0.05) * Math.cos(z * 0.05) * 10 +
      Math.sin(x * 0.02) * Math.cos(z * 0.02) * 20
    );

    positions[i + 2] = y >= 0 ? y : 0; // 设置Z坐标（在PlaneGeometry中是第三个坐标）
  }

  // 确保计算法线
  geometry.computeVertexNormals();

  // 创建材质
  const material = new THREE.MeshStandardMaterial({
    color: 0x00ff00,
    side: THREE.DoubleSide,
    wireframe: false,
    roughness: 100,
    metalness: 1
  });

  // 创建网格并添加到场景
  const terrain = new THREE.Mesh(geometry, material);
  terrain.rotateX(-Math.PI / 2); // 旋转使其水平，法线朝上
  terrain.name = 'ground'

  scene.add(terrain);

  // 添加坐标轴辅助器
  const axesHelper = new THREE.AxesHelper(20);
  scene.add(axesHelper);

  return terrain;
};
/** 地面对应的点的y-初始化时，给椅子一个y */
const getGroundY = (point: THREE.Vector3, target: THREE.Mesh) => {
  const raycaster = new THREE.Raycaster(new THREE.Vector3(point.x, -1000, point.z), new THREE.Vector3(0, 1, 0)); // 射线
  const intersects = raycaster.intersectObject(target); // 射线与地面相交
  return intersects[0]?.point.y
}
/** 椅子 */
const genChair = async (scene: THREE.Scene, ground: THREE.Mesh) => {
  const deacoloader = new DRACOLoader()
  deacoloader.setDecoderPath('/draco/')
  const loader = new GLTFLoader()
  loader.setDRACOLoader(deacoloader)

  const chair = await loader.loadAsync('/model/chair.glb')
  chair.scene.name = 'chair'
  scene.add(chair.scene)

  const group = new THREE.Group()
  group.name = 'group_chair'
  group.add(chair.scene)
  scene.add(group)


  const initPosition = group.position
  const _y = getGroundY(initPosition, ground)
  group.position.y = _y
  const box = new THREE.Box3().setFromObject(group)
  const distance = Math.abs(_y - box.min.y)
  group.position.y += distance
}
/** MOVE */
const draw_move = (scene: THREE.Scene) => {
  const ground = scene.getObjectByName('ground')
  const chair = scene.getObjectByName('chair')
  const group = scene.getObjectByName('group_chair')
  if (group && chair && ground) {


    const ocTree = new Octree()
    ocTree.fromGraphNode(ground)

    // 胶囊绑定group
    const box = new THREE.Box3().setFromObject(group)
    const distance_y_center = Math.abs(group.position.y - box.min.y)
    const H = box.max.y - box.min.y
    const R = (box.max.x - box.min.x) / 2
    const capusle = new Capsule(new THREE.Vector3(group.position.x, box.min.y, group.position.z), new THREE.Vector3(group.position.x, box.max.y, group.position.z), R)
    const capusleMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(capusle.radius, H, 16, 16),
      new THREE.MeshPhongMaterial({
        color: 0xffffff,
        wireframe: true,
      })
    )
    scene.add(capusleMesh)
    capusleMesh.position.copy(capusle.start)
    capusleMesh.translateY(H / 2)
    /** TODO */
    const ani = () => {
      let keyTouch = false
      const group_origin_position = group.position.clone()
      // 按钮监听
      if (KEY_CENTER.keyW) {
        keyTouch = true
        group.translateZ(-0.05)
      }
      if (KEY_CENTER.keyD) {
        keyTouch = true
        group.translateX(0.05)
      }
      // TODO
      // 位置更新
      if (keyTouch) {
        let _current_p = group.position
        const _current_y = getGroundY(_current_p, ground as THREE.Mesh)
        group.position.y = _current_y || group.position.y
        group.position.y += distance_y_center
        _current_p = group.position

        const v = new THREE.Vector3().subVectors(_current_p, group_origin_position)
        capusle.translate(v)
        capusleMesh.position.copy(capusle.start)
        capusleMesh.translateY(H / 2)

        const _x = ocTree.capsuleIntersect(capusle)
        if (_x) {
          const { normal } = _x
          console.log(normal)
          // chair根据normal从当前角度转向noraml反角度

          // chair.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(normal.x * -1, normal.y, normal.z * -1))
        }
      }
      requestAnimationFrame(ani)
    }
    ani()
  } else {
    requestAnimationFrame(() => draw_move(scene))
  }
}

const TouchPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)

  const main = () => {
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0), // m/s²
    })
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
    const ground = generateTerrain(scene)


    genChair(scene, ground)

    ref.current!.appendChild(renderer.domElement)

    draw_move(scene)

    const radius = 10 // m
    const sphereBody = new CANNON.Body({
      mass: 5, // kg
      shape: new CANNON.Sphere(radius),
    })
    sphereBody.position.set(0, 50, 0) // m
    world.addBody(sphereBody)

    const gBall = new THREE.Mesh(
      new THREE.SphereGeometry(radius),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.3,
        metalness: 0.7,
        clearcoat: 0.5, // 清漆强度
        clearcoatRoughness: 0.1 // 清漆粗糙度
      })
    )
    scene.add(gBall)
    const draw = () => {
      renderer.render(scene, camera)
      world.fixedStep()
      gBall.position.copy(sphereBody.position)
      gBall.quaternion.copy(sphereBody.quaternion)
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
  useEffect(() => {
    keyBind()
    return () => {
      key_signal?.abort()
    }
  }, [])
  return (
    <div className="w-full h-full" ref={ref}></div>
  )
}

export default TouchPage