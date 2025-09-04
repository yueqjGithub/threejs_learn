// import gsap from "gsap";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
const BasicPage: FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)
  const main = () => {
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000);
    camera.position.set(0, 200, 400);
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
    const axsHelper = new THREE.AxesHelper(100);
    scene.add(axsHelper);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(0, 400, 300);
    dirLight.target.position.set(0, 0, 0);
    scene.add(dirLight);

    const distance = Math.PI / 11
    const group = new THREE.Group();
    group.position.set(0, 0, 0)
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(20, 20, 20),
      new THREE.MeshPhongMaterial({
        color: 0xff00ff
      })
    )
    ball.name = 'ball_origin'
    group.add(ball)
    for (let i = 0; i < 10; i++) {
      const x = 200 * Math.cos(i * distance)
      const y = 200 * Math.sin(i * distance)
      const copyBall = new THREE.Mesh(
        new THREE.SphereGeometry(20, 20, 20),
        new THREE.MeshPhongMaterial({
          color: 0xff00ff
        })
      )
      copyBall.position.set(x, y, 0)
      copyBall.name = 'ball_' + i
      group.add(copyBall)
    }

    scene.add(group)
    vectorMoveMission(scene, 'ball_0')
    vectorScaleMission(scene, 'ball_1')
    translateMission('ball_2', scene)
    throwMission('ball_3', scene)
  }

  const vectorMoveMission = (scene: THREE.Scene, name: string) => {
    const ball: any = scene.getObjectByName(name)
    const originPosition = ball?.position
    const targetPosition = new THREE.Vector3(100, 100, 0)
    const finalPosition = new THREE.Vector3()
    finalPosition.addVectors(originPosition!, targetPosition)

    ball?.position.set(finalPosition.x, finalPosition.y, finalPosition.z)
    ball.material.color.setHex(0xff0000)
  }

  const vectorScaleMission = (scene: THREE.Scene, name: string) => {
    const ball: any = scene.getObjectByName(name)
    ball?.position.multiplyScalar(2)
    ball?.material.color.setHex(0x00ff00)
  }

  /** 匀速平移动画 */
  const translateMission = (name: string, scene: THREE.Scene) => {
    const target = scene.getObjectByName(name)
    const speed = new THREE.Vector3(1, 1, 0)
    const originPos = target?.position.clone()
    const clock = new THREE.Clock()
    let t = 0
    const _ani = () => {
      const spt = clock.getDelta()
      t += spt
      const dis = speed.clone().multiplyScalar(t * 10)
      const newPos = originPos?.clone().add(dis)
      if (newPos) {
        target?.position.copy(newPos)
      }
      requestAnimationFrame(_ani)
    }
    _ani()
  }
  /** 抛物线 distance = vt + 1/2 * g * t^2*/
  const throwMission = (name: string, scene: THREE.Scene) => {
    const target = scene.getObjectByName(name)
    const speed_x = new THREE.Vector3(30, 20, 0)
    const g = new THREE.Vector3(0, -9.8, 0)
    const originPos = target?.position.clone()
    if (!originPos) {
      return
    }
    const clock = new THREE.Clock()

    const a = new THREE.Vector3(10, 10, 0);
    const b = new THREE.Vector3(20, 0, 0);
    // a、b向量归一化后点乘
    const cos = a.normalize().dot(b.normalize());
    const rad = Math.acos(cos);
    // 弧度转角度
    const angle = THREE.MathUtils.radToDeg(rad);
    console.log('向量夹角角度值', angle);
    console.log(a.multiplyScalar(1 / a.length()) === a.normalize())

    const updateCurrent = () => {
      if (target?.position.y && target.position.y > 0) {
        const spt = clock.getDelta()
        //spV:重力加速度在时间spt内对速度的改变
        const spV = g.clone().multiplyScalar(spt);
        speed_x.add(spV);//v = v + spV  更新当前速度
        // 在spt时间内，以速度v运动的位移量
        const dis = speed_x.clone().multiplyScalar(spt);
        target.position.add(dis);
        requestAnimationFrame(updateCurrent)
      }
    }

    updateCurrent()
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

export default BasicPage