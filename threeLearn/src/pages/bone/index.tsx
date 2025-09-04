import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";
import GUI from "three/examples/jsm/libs/lil-gui.module.min.js";
const BonePage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)

  const main = () => {
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000);
    camera.position.set(0, 0, 200);
    camera.lookAt(new THREE.Vector3(0, 0, 0));
    const ctrl = new OrbitControls(camera, ref.current);
    ctrl.addEventListener('change', () => {
      renderer.render(scene, camera);
    });

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 1.0);

    const ablight = new THREE.AmbientLight(0xffffff);
    const directLight = new THREE.DirectionalLight(0xffffff);
    directLight.position.set(0, 400, 400);
    directLight.target.position.set(0, 0, 0);
    scene.add(ablight, directLight);
    scene.add(camera);

    ref.current?.appendChild(renderer.domElement);

    mission(scene)
    const draw = () => {
      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = (scene: THREE.Scene) => {
    const Bone1 = new THREE.Bone()
    const Bone2 = new THREE.Bone()
    const Bone3 = new THREE.Bone()

    Bone2.add(Bone3)
    Bone1.add(Bone2)

    Bone2.position.y = 60
    Bone3.position.y = 120
    Bone1.position.set(0, 0, 0)

    // 在 mission 函数内添加
    const marker = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0), // 方向 (Y轴)
      new THREE.Vector3(0, 0, 0), // 起点
      50,                         // 长度
      0xff0000,                   // 颜色 (红色)
    );
    Bone3.add(marker); // 绑定到骨骼
    // Bone1.rotateX(Math.PI / 6)
    // Bone2.rotateX(Math.PI / 6)
    // Bone3.rotateX(Math.PI / 4)

    const group = new THREE.Group()
    group.add(Bone1)

    const skeletonHelper = new THREE.SkeletonHelper(group)
    group.add(skeletonHelper)

    scene.add(group)

    const gui = new GUI()
    gui.add(Bone1.rotation, 'z', 0, Math.PI / 3)
    gui.add(Bone2.rotation, 'z', 0, Math.PI / 3)
    gui.add(Bone3.rotation, 'z', 0, Math.PI / 3)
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

export default BonePage;