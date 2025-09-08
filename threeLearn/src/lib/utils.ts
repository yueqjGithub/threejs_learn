import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as THREE from 'three'
import { Sky } from "three/examples/jsm/Addons.js"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const initSky = (scene: THREE.Scene, renderer: THREE.WebGLRenderer, effectControllerCustom?: any) => {
  // 初始化天空模型  
  const sky = new Sky()
  // 设置太阳盒子的大小，要把整个场景包含进去  
  sky.scale.setScalar(45000)
  // 将天空模型添加到场景中  
  scene.add(sky)
  // 初始化效果控制器，用于调整天空和太阳的效果  
  const effectController = effectControllerCustom || {
    turbidity: 10, // 浑浊度    
    rayleigh: 3, // 阳光散射，黄昏效果的程度    
    mieCoefficient: 0.005, // 太阳对比度，清晰度    
    mieDirectionalG: 0.7,
    elevation: 2, // 太阳高度    
    azimuth: 180, // 太阳水平方向位置    
    exposure: renderer.toneMappingExposure // 光线昏暗程度  
  }
  // 初始化太阳位置向量  
  const sun = new THREE.Vector3()
  // 获取天空材质的uniforms，用于传递环境参数  
  const uniforms = sky.material.uniforms
  // 从效果控制器中更新uniforms参数  
  uniforms['turbidity'].value = effectController.turbidity
  uniforms['rayleigh'].value = effectController.rayleigh
  uniforms['mieCoefficient'].value = effectController.mieCoefficient
  uniforms['mieDirectionalG'].value = effectController.mieDirectionalG  // 计算太阳的位置  
  const phi = THREE.MathUtils.degToRad(90 - effectController.elevation)
  const theta = THREE.MathUtils.degToRad(effectController.azimuth)
  sun.setFromSphericalCoords(1, phi, theta)
  uniforms['sunPosition'].value.copy(sun)  // 更新渲染器的光线昏暗程度  
  renderer.toneMappingExposure = effectController.exposure
}

/** 地形生成 */
export const generateTerrain = (scene: THREE.Scene) => {
  // 创建平面几何体
  const width = 200;
  const height = 200;
  const widthSegments = 200;
  const heightSegments = 200;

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