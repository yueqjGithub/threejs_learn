import { useEffect, useRef, type FC } from "react";
import styles from './index.module.scss'
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import * as THREE from 'three'
import { OrbitControls } from "three/examples/jsm/Addons.js";
const CssRenderPage:FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const initRef = useRef<boolean>(false)
  const main = () => {
    const w = ref.current?.offsetWidth || 0
    const h = ref.current?.offsetHeight || 0
    const div = document.getElementById('css_2d_test_tag')
    const tag = new CSS2DObject(div!)

    const scene = new THREE.Scene()
    const group = new THREE.Group()
    group.add(tag)
    tag.position.set(0, 150, 0)

    scene.add(group)
    group.position.set(0, 150, 0)

    const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000)
    camera.position.set(0, 300, 800)
    camera.lookAt(new THREE.Vector3(0, 0, 0))
    scene.add(camera)


    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 1)
    ref.current?.appendChild(renderer.domElement)

    const box = new THREE.BoxGeometry(100, 100, 100)
    const material = new THREE.MeshLambertMaterial({ color: 0x00ff00 })
    const mesh = new THREE.Mesh(box, material)
    group.add(mesh)
    mesh.position.set(0, 50, 0)

    const ablight = new THREE.AmbientLight(0xffffff)
    scene.add(ablight)

    const cssRenderer = new CSS2DRenderer()
    cssRenderer.setSize(w, h)
    cssRenderer.render(scene, camera)
    ref.current!.appendChild(cssRenderer.domElement)
    cssRenderer.domElement.style.position = 'absolute'
    cssRenderer.domElement.style.top = '0px'
    cssRenderer.domElement.style.left = '0px'

    const ctrl = new OrbitControls(camera, cssRenderer.domElement)
    ctrl.addEventListener('change', () => {
      renderer.render(scene, camera)
    })


    const draw = () => {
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
    <div className="w-full h-full flex flex-col justify-center items-center relative" ref={ref}>
      <div id='css_2d_test_tag' className={styles.borderImageClipPath}></div>
    </div>
  )
}

export default CssRenderPage
