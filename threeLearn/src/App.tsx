import { Button } from "@/components/ui/button"
import { useState } from "react"
import HomePage from "./pages/home"
import TestPage from "./pages/test"
import CssRenderPage from "./pages/css2d"
import AnimationPage from "./pages/animation"
import MorphPage from "./pages/morph"
import BonePage from "./pages/bone"
import BasicPage from "./pages/highLevel/basic"
import MathPage from "./pages/math"
import AreaPage from "./pages/area"
import MartixPage from "./pages/martix"
import MartixThreePage from "./pages/martixThree"
import KeyboardPage from "./pages/keyboard"
import TouchPage from "./pages/touch"
import CannonPage from "./pages/cannon"
import CannonTwoPage from "./pages/cannonTwo"
import ShaderPage from "./pages/shader"

const _Router = {
  HOME: "HOME",
  TEST: "TEST",
  CSS_2D_RENDER: "CSS_2D_RENDER",
  ANIMATION: "ANIMATION",
  MORPH: "MORPH",
  BONE: "BONE",
  HIGH_BASIC: "HIGH_BASIC",
  MATH_PAGE: "MATH_PAGE",
  AREA: "AREA", // 表面积
  /** 矩阵库-后用作GPU入门教程 */
  MARTIX: "MARTIX",
  /** 矩阵计算 */
  MARTIX_THREE: "MARTIX_THREE",
  /** 交互 */
  KEYBOARD: "KEYBOARD",
  /** 八叉树/碰撞等 */
  TOUCH: "TOUCH",
  /** CANNON */
  CANNON: 'CANNON',
  /** CANNON2 */
  CANNON_TWO: 'CANNON_TWO',
  /** THREE-SHADER */
  SHADDER: "SHADDER",
} as const

function App() {
  const [selfRouter, setSelfRouter] = useState<typeof _Router[keyof typeof _Router]>(_Router.SHADDER)
  return (
    <div className="w-screen h-screen flex flex-col justify-start items-start">
      <div className="w-full">
        <Button onClick={() => setSelfRouter(_Router.HOME)}>Home</Button>
        <Button onClick={() => setSelfRouter(_Router.TEST)}>Test</Button>
        <Button onClick={() => setSelfRouter(_Router.CSS_2D_RENDER)}>CSS_2D_RENDER</Button>
        <Button onClick={() => setSelfRouter(_Router.ANIMATION)}>ANIMATION</Button>
        <Button onClick={() => setSelfRouter(_Router.MORPH)}>MORPH</Button>
        <Button onClick={() => setSelfRouter(_Router.BONE)}>BONE</Button>
        <Button onClick={() => setSelfRouter(_Router.HIGH_BASIC)}>HIGH_BASIC</Button>
        <Button onClick={() => setSelfRouter(_Router.MATH_PAGE)}>MATH_PAGE</Button>
        <Button onClick={() => setSelfRouter(_Router.AREA)}>AREA</Button>
        <Button onClick={() => setSelfRouter(_Router.MARTIX)}>MARTIX</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.MARTIX_THREE)}>MARTIX</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.KEYBOARD)}>KEYBOARD</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.TOUCH)}>TOUCH</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.CANNON)}>CANNON</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.CANNON_TWO)}>CANNON_TWO</Button>
        <Button variant={"destructive"} onClick={() => setSelfRouter(_Router.SHADDER)}>SHADDER</Button>
      </div>
      <div className="w-full flex-1">
        {
          selfRouter === _Router.HOME && (
            <HomePage></HomePage>
          )
        }
        {
          selfRouter === _Router.TEST && (
            <TestPage></TestPage>
          )
        }
        {
          selfRouter === _Router.CSS_2D_RENDER && (
            <CssRenderPage></CssRenderPage>
          )
        }
        {
          selfRouter === _Router.ANIMATION && (
            <AnimationPage></AnimationPage>
          )
        }
        {
          selfRouter === _Router.MORPH && (
            <MorphPage></MorphPage>
          )
        }
        {
          selfRouter === _Router.BONE && (
            <BonePage></BonePage>
          )
        }
        {
          selfRouter === _Router.HIGH_BASIC && (
            <BasicPage></BasicPage>
          )
        }
        {
          selfRouter === _Router.MATH_PAGE && (
            <MathPage></MathPage>
          )
        }
        {
          selfRouter === _Router.AREA && (
            <AreaPage></AreaPage>
          )
        }
        {
          selfRouter === _Router.MARTIX && (
            <MartixPage></MartixPage>
          )
        }
        {
          selfRouter === _Router.MARTIX_THREE && (
            <MartixThreePage></MartixThreePage>
          )
        }
        {
          selfRouter === _Router.KEYBOARD && (
            <KeyboardPage></KeyboardPage>
          )
        }
        {
          selfRouter === _Router.TOUCH && (
            <TouchPage></TouchPage>
          )
        }
        {
          selfRouter === _Router.CANNON && (
            <CannonPage></CannonPage>
          )
        }
        {
          selfRouter === _Router.CANNON_TWO && (
            <CannonTwoPage></CannonTwoPage>
          )
        }
        {
          selfRouter === _Router.SHADDER && (
            <ShaderPage></ShaderPage>
          )
        }
      </div>
    </div>
  )
}

export default App
