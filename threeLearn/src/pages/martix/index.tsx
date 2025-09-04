import { useEffect, useRef, type FC } from "react";
// import { OrbitControls } from "three/examples/jsm/Addons.js";
// import * as THREE from "three";

const MartixPage: FC = () => {
  const ref = useRef<HTMLCanvasElement>(null)
  const initRef = useRef<boolean>(false)
  const main = async () => {
    if (!navigator.gpu) {
      return
    }
    const cav = ref.current
    if (!cav) {
      return
    }
    const adapter = await navigator.gpu.requestAdapter();
    const device = await adapter?.requestDevice();

    const context = cav.getContext('webgpu')
    if (!context || !device) {
      return
    }
    const format = navigator.gpu.getPreferredCanvasFormat()
    context.configure({
      device,
      format
    })

    mission(context)
    // const w = ref.current?.offsetWidth || 0
    // const h = ref.current?.offsetHeight || 0

    // const scene = new THREE.Scene();
    // const camera = new THREE.PerspectiveCamera(90, w / h, 0.1, 1000);
    // camera.position.set(0, 0, 150);
    // camera.lookAt(new THREE.Vector3(0, 0, 0));

    // const axisHelper = new THREE.AxesHelper(100);
    // scene.add(axisHelper);

    // const ctrl = new OrbitControls(camera, ref.current);
    // ctrl.addEventListener('change', () => {
    //   renderer.render(scene, camera);
    // });

    // const renderer = new THREE.WebGLRenderer({
    //   antialias: true
    // });
    // renderer.setSize(w, h);
    // renderer.setClearColor(0x000000, 1.0);
    // ref.current!.appendChild(renderer.domElement);

    // const abLight = new THREE.AmbientLight(0xffffff, 0.5);
    // scene.add(abLight);

    // const draw = () => {
    //   renderer.render(scene, camera);
    //   requestAnimationFrame(draw);
    // }
    // draw()
  }

  const mission = (gpu: GPUCanvasContext) => {
    const vertexArray = new Float32Array([
      0.0, 0.0, 0.0,//顶点1坐标
      1.0, 0.0, 0.0,//顶点2坐标
      0.0, 1.0, 0.0,//顶点3坐标
    ]);

    const device = gpu.getConfiguration()?.device
    if (!device) {
      return
    }
    const vertextBuffer = device.createBuffer({
      size: vertexArray.byteLength, // 9 * 4byte
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      mappedAtCreation: false,
    })

    device.queue.writeBuffer(vertextBuffer, 0, vertexArray)

    const pipeline = device.createRenderPipeline({
      layout: 'auto',
      vertex: {
        // 顶点着色器
        module: device.createShaderModule({
          code: `@vertex
fn main(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32>{
    return vec4<f32>(pos,1.0);
}`}),
        entryPoint: "main",
        buffers: [{
          arrayStride: 3 * 4, // 每个顶点3个float，每个float4字节
          attributes: [{
            shaderLocation: 0, // 对应@location(0)
            offset: 0,
            format: 'float32x3' // 3个float32
          }]
        }]
      },
      fragment: {
        // 片元着色器
        module: device.createShaderModule({
          code: `
          @fragment
          fn main() -> @location(0) vec4<f32> {
            return vec4<f32>(1.0, 0.0, 0.0, 1.0);
          }
` }),
        entryPoint: "main",
        targets: [{ format: navigator.gpu.getPreferredCanvasFormat() }]
      },
      primitive: {
        topology: "triangle-list",//三角形绘制顶点数据
      }
    })

    const commandEncoder = device.createCommandEncoder()
    const renderPass = commandEncoder.beginRenderPass({
      // 给渲染通道指定颜色缓冲区，配置指定的缓冲区
      colorAttachments: [{
        // 指向用于Canvas画布的纹理视图对象(Canvas对应的颜色缓冲区)
        // 该渲染通道renderPass输出的像素数据会存储到Canvas画布对应的颜色缓冲区(纹理视图对象)
        view: gpu.getCurrentTexture().createView(),
        storeOp: 'store',//像素数据写入颜色缓冲区
        loadOp: 'clear',
        clearValue: { r: 0.5, g: 0.5, b: 0.5, a: 1.0 }, //背景颜色
      }]
    })

    renderPass.setPipeline(pipeline);

    renderPass.setVertexBuffer(0, vertextBuffer);

    renderPass.draw(3);

    renderPass.end();

    const commandBuffer = commandEncoder.finish();

    device.queue.submit([commandBuffer]);
  }

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true
    main()
  }, [])
  return (
    <div className="w-full flex-1">
      <canvas className="w-full h-full" ref={ref}></canvas>
    </div> 
  )
};

export default MartixPage
