import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";

const areaOfTriangle = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const _a = b.clone().sub(a)
  const _b = c.clone().sub(a)
  return _a.cross(_b).length() / 2
}
const AreaPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)
  const main = () => {
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000)
    camera.position.set(0, 0, 200)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)

    const ctrl = new OrbitControls(camera, ref.current)
    ctrl.addEventListener('change', () => {
      renderer.render(scene, camera)
    })

    const ablight = new THREE.AmbientLight(0xffffff)
    ablight.intensity = 1.2
    scene.add(ablight)

    const directLight = new THREE.DirectionalLight(0xffffff, 2)
    directLight.position.set(0, 200, 100)
    directLight.target.position.set(0, 0, 0)
    const directLightHelper = new THREE.DirectionalLightHelper(directLight)
    scene.add(directLightHelper)
    scene.add(directLight)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 1)
    renderer.setSize(w, h)
    ref.current?.appendChild(renderer.domElement)

    mission(scene)
    mission_two(scene)
    mission_three(scene)
    const draw = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = (scene: THREE.Scene) => {
    const boxGeo = new THREE.BoxGeometry(20, 20, 20)
    const boxMat = new THREE.MeshPhongMaterial({ color: 0xffffff })
    const box = new THREE.Mesh(boxGeo, boxMat)
    box.name = 'box_1'
    scene.add(box)

    const pos = boxGeo.attributes.position
    const step = pos.itemSize
    const index = boxGeo.index
    let S = 0;//表示物体表面积
    for (let i = 0; i < index!.count; i += step) {
      // 获取当前三角形对应三个顶点的索引
      const i1 = index!.getX(i);
      const i2 = index!.getX(i + 1);
      const i3 = index!.getX(i + 2);

      //获取三个顶点的坐标 
      const p1 = new THREE.Vector3(pos.getX(i1), pos.getY(i1), pos.getZ(i1));
      const p2 = new THREE.Vector3(pos.getX(i2), pos.getY(i2), pos.getZ(i2));
      const p3 = new THREE.Vector3(pos.getX(i3), pos.getY(i3), pos.getZ(i3));
      S += areaOfTriangle(p1, p2, p3);
    }
    console.log(S)
  }

  const mission_three = (scene: THREE.Scene) => {
    const geo = new THREE.BoxGeometry(20, 20, 20)
    const mat = new THREE.MeshPhongMaterial({ color: 0xffffff })
    const box = new THREE.Mesh(geo, mat)
    scene.add(box)

    box.position.set(-40, 0, 0)

    const quartion = new THREE.Quaternion()
    quartion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)
    const q2 = new THREE.Quaternion()
    q2.setFromAxisAngle(new THREE.Vector3(0,0,1), Math.PI / 4)
    const q3 = quartion.clone().multiply(q2)
    box.quaternion.multiply(q3)
  }

  const mission_two = (scene: THREE.Scene) => {
    const target = scene.getObjectByName('box_1')
    const euler = new THREE.Euler(20, 20, 0, 'XYZ')
    target?.rotation.copy(euler)
  }

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true
    main()
  }, [])
  return (
    <div ref={ref} className="w-full h-full"></div>
  )
}

export default AreaPage 