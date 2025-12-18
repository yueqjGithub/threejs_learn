import { initSky } from "@/lib/utils";
import { useEffect, useRef, type FC } from "react";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";
const ShaderPage: FC = () => {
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
    mission(scene, w, h)
    missionTwo(scene)

    ref.current!.appendChild(renderer.domElement)

    const draw = () => {

      renderer.render(scene, camera)
      requestAnimationFrame(draw)
    }
    draw()
  }

  const mission = (scene: THREE.Scene, w: number, h: number) => {
    const gemotry = new THREE.BufferGeometry()
    const _position = new THREE.BufferAttribute(new Float32Array([
      -50, 20, 10,
      0, 10, 0,
      -25, 40, -20,
      0, 0, -10,
      25, 40, -20,
      50, 20, 10
    ]), 3)
    gemotry.attributes.position = _position
    const material = new THREE.ShaderMaterial({
      uniforms: {
        // 给透明度uniform变量opacity传值
        opacity: { value: 1 },
        w: { value: w / 2 },
        h: { value: h / 2 }
      },
      vertexShader: `
      void main(){
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0);
      }
      `,
      fragmentShader: `
      uniform float opacity;
      uniform float w;
      uniform float h;
      void main(){
        if (gl_FragCoord.x < w) {
          gl_FragColor = vec4(1.0, gl_FragCoord.y / (h * 2.0), 0.0, opacity);
        } else {
          gl_FragColor = vec4(0.0, gl_FragCoord.y / (h * 2.0), 1.0, opacity);
        }
      }
      `,
      side: THREE.DoubleSide,
      transparent: true
    })
    const mesh = new THREE.Mesh(gemotry, material)
    // mesh.position.x = 100
    scene.add(mesh)
  }

  const missionTwo = (scene: THREE.Scene) => {
    const gemotry = new THREE.BufferGeometry()
    const geoPos = new THREE.BufferAttribute(new Float32Array([
      -50, 80, 0,
      0, 120, 0,
      50, 80, 0
    ]), 3)
    gemotry.attributes.position = geoPos

    const colors = new Float32Array([
      1, 0, 0, //顶点1颜色 
      0, 0, 1, //顶点2颜色
      0, 1, 0, //顶点3颜色
    ]);
    gemotry.attributes.color = new THREE.BufferAttribute(colors, 3);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        // 给透明度uniform变量opacity传值
        opacity: { value: 1 },
      },
      vertexShader: `
      varying vec3 vColor;// varying关键字声明一个变量表示顶点颜色插值后的结果
      void main(){
        vColor = color;// 顶点颜色数据进行插值计算
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0);
      }
      `,
      fragmentShader: `
      varying vec3 vColor;// 顶点片元化后有多少个片元,顶点颜色插值后就有多少个颜色数据
      void main() {
        gl_FragColor = vec4(vColor,1.0);
      }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      vertexColors:true,
    })
    const mesh = new THREE.Mesh(gemotry, material)
    // mesh.position.x = 100
    scene.add(mesh)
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

export default ShaderPage