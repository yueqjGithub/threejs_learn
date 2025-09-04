import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three';
import { OrbitControls } from "three/examples/jsm/Addons.js";
const MathPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)
  const main = () => {
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000);
    camera.position.set(0, 50, 150);
    camera.lookAt(new THREE.Vector3(0, 0, 0));

    const dir = camera.getWorldDirection(new THREE.Vector3())
    console.log(dir.length)
    // const dis = dir.multiplyScalar(dir.length())
    // gsap.to(camera.position, {
    //   x: dis.x, y: dis.y, z: dis.z, duration: 5, onComplete: () => {
    //     camera.lookAt(new THREE.Vector3(0, 0, 0));
    //     ctrl.update()
    //   }
    // })

    const axisHelper = new THREE.AxesHelper(100);
    scene.add(axisHelper);

    const ctrl = new OrbitControls(camera, ref.current);
    ctrl.addEventListener('change', () => {
      renderer.render(scene, camera);
    });

    const renderer = new THREE.WebGLRenderer({
      antialias: true
    });
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 1.0);
    ref.current!.appendChild(renderer.domElement);

    const abLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(abLight);

    mission(scene)

    const draw = () => {
      renderer.render(scene, camera);
      requestAnimationFrame(draw);
    }
    draw()
  }

  const mission = (scene: THREE.Scene) => {
    const a = new THREE.Vector3(50, 0, 0)
    const b = new THREE.Vector3(30, 0, 30)
    const O = new THREE.Vector3(0,0,0)

    const arrowA = new THREE.ArrowHelper(a.clone().normalize(), O, a.length(), 0xff0000)
    const arrowB = new THREE.ArrowHelper(b.clone().normalize(), O, b.length(), 0x00ff00)
    scene.add(arrowA, arrowB)

    const c = new THREE.Vector3()
    c.crossVectors(a, b)
    const arrowC = new THREE.ArrowHelper(c.clone().normalize(), O, c.length() / 30, 0x0000ff)
    scene.add(arrowC)

    const cosValue = a.clone().normalize().dot(b.clone().normalize())
    const angle = Math.acos(cosValue)
    console.log(angle)

    console.log(c.length() === a.length() * b.length() * Math.sin(angle))

    /** mesh */
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(10, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    )
    box.position.set(-20, 0, -20)
    scene.add(box)

    /** vector-person */
    const vertualPerson = new THREE.Vector3(0,0,-10)
    const pArrowHelper = new THREE.ArrowHelper(vertualPerson.clone().normalize(), O, vertualPerson.length(), 0xffff00, 1.2, 0.5)
    scene.add(pArrowHelper)

    /** vector-box */
    const boxVector = new THREE.Vector3(box.position.x, box.position.y, box.position.z)
    const boxArrowHelper = new THREE.ArrowHelper(boxVector.clone().normalize(), O, box.position.length(), 0xff00ff, 1.2, 0.5)
    scene.add(boxArrowHelper)

    /** left or right ? */
    const dependVector = new THREE.Vector3()
    dependVector.crossVectors(vertualPerson, boxVector)
    const _y = dependVector.y
    if (_y > 0) {
      console.log('left')
    } else if (_y < 0) {
      console.log('right')
    } else {
      console.log('center')
    }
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

export default MathPage;