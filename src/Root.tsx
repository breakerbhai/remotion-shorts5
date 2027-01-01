import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { Day6Short, DAY6_FRAMES } from "./videos/day6/Day6Short";
import { Day7Short, DAY7_FRAMES } from "./videos/day7/Day7Short";
import { Day8Short, DAY8_FRAMES } from "./videos/day8/Day8Short";
import { Day9Short, DAY9_FRAMES } from "./videos/day9/Day9Short";
import { Day10Short, DAY10_FRAMES } from "./videos/day10/Day10Short";
import { SnowTrainCodeReveal, SNOWTRAIN_FRAMES } from "./videos/snowtrain/SnowTrainShort";
import { Day30Progression, DAY30_PROG_FRAMES, DAY30_PROG_FPS } from "./videos/day30prog/Day30Progression";
import { TankSnowmanShort, TANK_SNOWMAN_FRAMES, TANK_SNOWMAN_FPS } from "./videos/tanksnowman/TankSnowmanShort";
import { RainyCrossingShort, RAINY_CROSSING_FRAMES, RAINY_CROSSING_FPS } from "./videos/rainycrossing/RainyCrossingShort";
import { BridgeJumpShort, BRIDGE_JUMP_FRAMES, BRIDGE_JUMP_FPS } from "./videos/bridgejump/BridgeJumpShort";
import { Day11Short, DAY11_FRAMES, DAY11_FPS } from "./videos/day11/Day11Short";
import { Day12Short, DAY12_FRAMES, DAY12_FPS } from "./videos/day12/Day12Short";
import { Day1IndiaKiFauj, DAY1_INDIA_FRAMES, DAY1_INDIA_FPS } from "./videos/day1india/Day1IndiaKiFauj";
import { Day2IndiaKiFauj, DAY2_INDIA_FRAMES, DAY2_INDIA_FPS } from "./videos/day2india/Day2IndiaKiFauj";
import { Day3IndiaKiFauj, DAY3_INDIA_FRAMES, DAY3_INDIA_FPS } from "./videos/day3india/Day3IndiaKiFauj";
import { Day4IndiaKiFauj, DAY4_INDIA_FRAMES, DAY4_INDIA_FPS, DAY4_INDIA_WIDTH, DAY4_INDIA_HEIGHT } from "./videos/day4india/Day4IndiaKiFauj";
import { Day5IndiaKiFauj, DAY5_INDIA_FRAMES, DAY5_INDIA_FPS, DAY5_INDIA_WIDTH, DAY5_INDIA_HEIGHT } from "./videos/day5india/Day5IndiaKiFauj";
import { Day6IndiaKiFauj, DAY6_INDIA_FRAMES, DAY6_INDIA_FPS, DAY6_INDIA_WIDTH, DAY6_INDIA_HEIGHT } from "./videos/day6india/Day6IndiaKiFauj";
import { Day7IndiaKiFauj, DAY7_INDIA_FRAMES, DAY7_INDIA_FPS, DAY7_INDIA_WIDTH, DAY7_INDIA_HEIGHT } from "./videos/day7india/Day7IndiaKiFauj";
import { Day8IndiaKiFauj, DAY8_INDIA_FRAMES, DAY8_INDIA_FPS, DAY8_INDIA_WIDTH, DAY8_INDIA_HEIGHT } from "./videos/day8india/Day8IndiaKiFauj";
import { Day9IndiaKiFauj, DAY9_INDIA_FRAMES, DAY9_INDIA_FPS, DAY9_INDIA_WIDTH, DAY9_INDIA_HEIGHT } from "./videos/day9india/Day9IndiaKiFauj";
import { Day10IndiaKiFauj, DAY10_INDIA_FRAMES, DAY10_INDIA_FPS, DAY10_INDIA_WIDTH, DAY10_INDIA_HEIGHT } from "./videos/day10india/Day10IndiaKiFauj";
import { Day11IndiaKiFauj, DAY11_INDIA_FRAMES, DAY11_INDIA_FPS, DAY11_INDIA_WIDTH, DAY11_INDIA_HEIGHT } from "./videos/day11india/Day11IndiaKiFauj";
import { Day12IndiaKiFauj, DAY12_INDIA_FRAMES, DAY12_INDIA_FPS, DAY12_INDIA_WIDTH, DAY12_INDIA_HEIGHT } from "./videos/day12india/Day12IndiaKiFauj";
import { Day14IndiaKiFauj, DAY14_INDIA_FRAMES, DAY14_INDIA_FPS, DAY14_INDIA_WIDTH, DAY14_INDIA_HEIGHT } from "./videos/day14india/Day14IndiaKiFauj";
import { GopalBorderPart1, GOPAL_P1_FRAMES, GOPAL_P1_FPS, GOPAL_P1_WIDTH, GOPAL_P1_HEIGHT } from "./videos/gopalBorderPart1/GopalBorderPart1";
import { Day13MegaBattle, DAY13_MEGA_FRAMES, DAY13_MEGA_FPS, DAY13_MEGA_WIDTH, DAY13_MEGA_HEIGHT } from "./videos/day13mega/Day13MegaBattle";
import {
  NewYearLivePromo,
  NEW_YEAR_PROMO_FRAMES,
  NEW_YEAR_PROMO_FPS,
  NEW_YEAR_PROMO_WIDTH,
  NEW_YEAR_PROMO_HEIGHT,
} from "./videos/newYearPromo/NewYearLivePromo";
import { Day13KarkhanaShort, DAY13_FRAMES, DAY13_FPS } from "./videos/day13/Day13KarkhanaShort";
import { Day14ViewsShort, DAY14_FRAMES, DAY14_FPS } from "./videos/day14/Day14ViewsShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={BRIDGE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day6Short"
        component={Day6Short}
        durationInFrames={DAY6_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day7Short"
        component={Day7Short}
        durationInFrames={DAY7_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day8Short"
        component={Day8Short}
        durationInFrames={DAY8_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day9Short"
        component={Day9Short}
        durationInFrames={DAY9_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day10Short"
        component={Day10Short}
        durationInFrames={DAY10_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="SnowTrainCodeReveal"
        component={SnowTrainCodeReveal}
        durationInFrames={SNOWTRAIN_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day30Progression"
        component={Day30Progression}
        durationInFrames={DAY30_PROG_FRAMES}
        fps={DAY30_PROG_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="TankSnowmanShort"
        component={TankSnowmanShort}
        durationInFrames={TANK_SNOWMAN_FRAMES}
        fps={TANK_SNOWMAN_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="RainyCrossingShort"
        component={RainyCrossingShort}
        durationInFrames={RAINY_CROSSING_FRAMES}
        fps={RAINY_CROSSING_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BridgeJumpShort"
        component={BridgeJumpShort}
        durationInFrames={BRIDGE_JUMP_FRAMES}
        fps={BRIDGE_JUMP_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day11Short"
        component={Day11Short}
        durationInFrames={DAY11_FRAMES}
        fps={DAY11_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day12Short"
        component={Day12Short}
        durationInFrames={DAY12_FRAMES}
        fps={DAY12_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day1IndiaKiFauj"
        component={Day1IndiaKiFauj}
        durationInFrames={DAY1_INDIA_FRAMES}
        fps={DAY1_INDIA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day2IndiaKiFauj"
        component={Day2IndiaKiFauj}
        durationInFrames={DAY2_INDIA_FRAMES}
        fps={DAY2_INDIA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day3IndiaKiFauj"
        component={Day3IndiaKiFauj}
        durationInFrames={DAY3_INDIA_FRAMES}
        fps={DAY3_INDIA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day4IndiaKiFauj"
        component={Day4IndiaKiFauj}
        durationInFrames={DAY4_INDIA_FRAMES}
        fps={DAY4_INDIA_FPS}
        width={DAY4_INDIA_WIDTH}
        height={DAY4_INDIA_HEIGHT}
      />
      <Composition
        id="Day5IndiaKiFauj"
        component={Day5IndiaKiFauj}
        durationInFrames={DAY5_INDIA_FRAMES}
        fps={DAY5_INDIA_FPS}
        width={DAY5_INDIA_WIDTH}
        height={DAY5_INDIA_HEIGHT}
      />
      <Composition
        id="Day6IndiaKiFauj"
        component={Day6IndiaKiFauj}
        durationInFrames={DAY6_INDIA_FRAMES}
        fps={DAY6_INDIA_FPS}
        width={DAY6_INDIA_WIDTH}
        height={DAY6_INDIA_HEIGHT}
      />
      <Composition
        id="Day7IndiaKiFauj"
        component={Day7IndiaKiFauj}
        durationInFrames={DAY7_INDIA_FRAMES}
        fps={DAY7_INDIA_FPS}
        width={DAY7_INDIA_WIDTH}
        height={DAY7_INDIA_HEIGHT}
      />
      <Composition
        id="Day8IndiaKiFauj"
        component={Day8IndiaKiFauj}
        durationInFrames={DAY8_INDIA_FRAMES}
        fps={DAY8_INDIA_FPS}
        width={DAY8_INDIA_WIDTH}
        height={DAY8_INDIA_HEIGHT}
      />
      <Composition
        id="Day9IndiaKiFauj"
        component={Day9IndiaKiFauj}
        durationInFrames={DAY9_INDIA_FRAMES}
        fps={DAY9_INDIA_FPS}
        width={DAY9_INDIA_WIDTH}
        height={DAY9_INDIA_HEIGHT}
      />
      <Composition
        id="Day10IndiaKiFauj"
        component={Day10IndiaKiFauj}
        durationInFrames={DAY10_INDIA_FRAMES}
        fps={DAY10_INDIA_FPS}
        width={DAY10_INDIA_WIDTH}
        height={DAY10_INDIA_HEIGHT}
      />
      <Composition
        id="Day11IndiaKiFauj"
        component={Day11IndiaKiFauj}
        durationInFrames={DAY11_INDIA_FRAMES}
        fps={DAY11_INDIA_FPS}
        width={DAY11_INDIA_WIDTH}
        height={DAY11_INDIA_HEIGHT}
      />
      <Composition
        id="Day12IndiaKiFauj"
        component={Day12IndiaKiFauj}
        durationInFrames={DAY12_INDIA_FRAMES}
        fps={DAY12_INDIA_FPS}
        width={DAY12_INDIA_WIDTH}
        height={DAY12_INDIA_HEIGHT}
      />
      <Composition
        id="Day13MegaBattle"
        component={Day13MegaBattle}
        durationInFrames={DAY13_MEGA_FRAMES}
        fps={DAY13_MEGA_FPS}
        width={DAY13_MEGA_WIDTH}
        height={DAY13_MEGA_HEIGHT}
      />
      <Composition
        id="Day14IndiaKiFauj"
        component={Day14IndiaKiFauj}
        durationInFrames={DAY14_INDIA_FRAMES}
        fps={DAY14_INDIA_FPS}
        width={DAY14_INDIA_WIDTH}
        height={DAY14_INDIA_HEIGHT}
      />
      <Composition
        id="GopalBorderPart1"
        component={GopalBorderPart1}
        durationInFrames={GOPAL_P1_FRAMES}
        fps={GOPAL_P1_FPS}
        width={GOPAL_P1_WIDTH}
        height={GOPAL_P1_HEIGHT}
      />
      <Composition
        id="NewYearLivePromo"
        component={NewYearLivePromo}
        durationInFrames={NEW_YEAR_PROMO_FRAMES}
        fps={NEW_YEAR_PROMO_FPS}
        width={NEW_YEAR_PROMO_WIDTH}
        height={NEW_YEAR_PROMO_HEIGHT}
      />
      <Composition
        id="Day13KarkhanaShort"
        component={Day13KarkhanaShort}
        durationInFrames={DAY13_FRAMES}
        fps={DAY13_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Day14ViewsShort"
        component={Day14ViewsShort}
        durationInFrames={DAY14_FRAMES}
        fps={DAY14_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
