import type { Metadata } from "next";
import { SunShadowApp } from "@/src/app/SunShadowApp";

export const metadata: Metadata = {
  title: "태양·그림자 관계 기록국 | 하루 관측 자료 탐구",
  description: "태양 고도, 그림자 길이, 기온의 하루 변화를 표와 그래프로 비교하는 초등 과학 학습 앱",
};

export default function Home() {
  return <SunShadowApp />;
}
