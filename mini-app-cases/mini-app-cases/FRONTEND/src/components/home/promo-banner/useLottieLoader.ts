import { useEffect, useState } from "react";

const LOTTIE_URLS = [
  "https://nft.fragment.com/gift/DurovsCap-505.lottie.json",
  "https://nft.fragment.com/gift/PlushPepe-505.lottie.json",
  "https://nft.fragment.com/gift/HeroicHelmet-505.lottie.json",
];

export function useLottieLoader() {
  const [lottieData1, setLottieData1] = useState(null);
  const [lottieData2, setLottieData2] = useState(null);
  const [lottieData3, setLottieData3] = useState(null);

  useEffect(() => {
    const loadLottie = async (url: string, setter: (data: any) => void) => {
      try {
        const response = await fetch(url);
        const data = await response.json();
        setter(data);
      } catch (error) {
        console.error(`Failed to load Lottie from ${url}:`, error);
      }
    };

    loadLottie(LOTTIE_URLS[0], setLottieData1);
    loadLottie(LOTTIE_URLS[1], setLottieData2);
    loadLottie(LOTTIE_URLS[2], setLottieData3);
  }, []);

  return { lottieData1, lottieData2, lottieData3 };
}
