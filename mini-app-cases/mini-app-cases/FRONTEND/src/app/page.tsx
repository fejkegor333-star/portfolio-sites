  "use client";

  import { useEffect, useRef, useState } from "react";
  import SplashScreen from "@/components/SplashScreen";
  import { Onboarding } from "@/components/Onboarding";
  import { AppHeader } from "@/components/header/AppHeader";
  import { BottomTabs } from "@/components/BottomTabs";
  import { MarketPage } from "@/components/pages/MarketPage";
  import { GiveawaysPage } from "@/components/pages/GiveawaysPage";
  import { ExtendedHallOfFamePage } from "@/components/pages/ExtendedHallOfFamePage";
  import { ProfilePage } from "@/components/pages/ProfilePage";
  import { HomePageContent } from "@/components/home";
  import { useTheme } from "@/contexts/ThemeContext";
  import { useDailyRewardsStore } from "@/store/dailyRewardsStore";
  import { useAuthStore } from "@/store/authStore";
  import { getMiniAppGreetingName } from "@/lib/utils/telegram";
  import { useI18n } from "@/i18n/I18nContext";

  export default function Home() {
    const { t } = useI18n();
    const profileUser = useAuthStore((s) => s.user);
    const authToken = useAuthStore((s) => s.token);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const [user, setUser] = useState<string>(t("common.player"));
    const [showSplash, setShowSplash] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [level, setLevel] = useState(1);
    const [giftsCollected, setGiftsCollected] = useState(0);
    const [balance, setBalance] = useState(0);
    const [activeTab, setActiveTab] = useState<
      "home" | "giveaways" | "craft" | "market" | "profile"
    >("home");
    const [showExtendedHallOfFame, setShowExtendedHallOfFame] = useState(false);
    const { theme, toggleTheme } = useTheme();

    // Check for tab parameter in URL
    useEffect(() => {
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get("tab") as
          | "home"
          | "giveaways"
          | "craft"
          | "market"
          | "profile";
        if (
          tabParam &&
          ["home", "giveaways", "craft", "market", "profile"].includes(tabParam)
        ) {
          setActiveTab(tabParam);
        }
      }
    }, []);
    const checkDailyReward = useDailyRewardsStore(
      (state) => state.checkDailyReward
    );
    const ensureDailyRewardsForTelegramUser = useDailyRewardsStore(
      (state) => state.ensureForTelegramUser
    );
    const boundDailyRewardsTelegramUserId = useDailyRewardsStore(
      (state) => state.boundTelegramUserId
    );
    const dailyRewardsHydrated = useDailyRewardsStore((state) => state.hasHydrated);
    const openDailyIfUnclaimedToday = useDailyRewardsStore(
      (state) => state.openIfUnclaimedToday
    );
    const closeDailyModal = useDailyRewardsStore((state) => state.closeDailyModal);
    const didDailyCheckRef = useRef(false);

    // Check if user has seen splash screen before
    useEffect(() => {
      const hasSeenSplash = sessionStorage.getItem("hasSeenSplash");
      if (!hasSeenSplash) {
        setShowSplash(true);
      }
    }, []);

    // Check if user has seen onboarding before
    useEffect(() => {
      const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");
      if (!hasSeenOnboarding) {
        setShowOnboarding(true);
      }
    }, []);

    // Never show Daily Rewards over Splash/Onboarding (persist may reopen it too early).
    useEffect(() => {
      if (showSplash || showOnboarding) {
        closeDailyModal();
      }
    }, [showSplash, showOnboarding, closeDailyModal]);

    useEffect(() => {
      setUser(getMiniAppGreetingName(profileUser, t("common.player")));
    }, [profileUser, authToken, isAuthenticated]);

    /** initData появляется асинхронно без смены profile — коротко пересчитываем приветствие. */
    useEffect(() => {
      if (typeof window === "undefined" || !window.Telegram?.WebApp) return;
      let n = 0;
      const id = setInterval(() => {
        n += 1;
        setUser(
          getMiniAppGreetingName(useAuthStore.getState().user, t("common.player"))
        );
        if (n >= 80 || window.Telegram?.WebApp?.initData?.trim()) {
          clearInterval(id);
        }
      }, 100);
      return () => clearInterval(id);
    }, []);

    const handleStartGame = () => {
      console.log("Starting game...");
      // TODO: Implement game start logic
    };

    const handleHowToPlay = () => {
      console.log("Opening how to play...");
      // TODO: Implement how to play modal
    };

    const handleOnboardingComplete = () => {
      localStorage.setItem("hasSeenOnboarding", "true");
      setShowOnboarding(false);
    };

    const handleSplashComplete = () => {
      sessionStorage.setItem("hasSeenSplash", "true");
      setShowSplash(false);
    };

    // Open Daily Rewards after app is ready and profile is loaded.
    // Using profile.telegramId is more reliable than polling initDataUnsafe.user.id.
    useEffect(() => {
      if (showSplash || showOnboarding) return;
      if (!dailyRewardsHydrated) return;
      const tgIdStr = profileUser?.telegramId?.trim();
      if (!tgIdStr) return;
      const tgIdNum = Number(tgIdStr);
      if (!Number.isFinite(tgIdNum)) return;
      if (didDailyCheckRef.current) return;
      didDailyCheckRef.current = true;

      ensureDailyRewardsForTelegramUser(tgIdNum);
      checkDailyReward();
      openDailyIfUnclaimedToday();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      showSplash,
      showOnboarding,
      dailyRewardsHydrated,
      profileUser?.telegramId,
      ensureDailyRewardsForTelegramUser,
      checkDailyReward,
      openDailyIfUnclaimedToday,
      boundDailyRewardsTelegramUserId,
    ]);

    if (showSplash) {
      return <SplashScreen onComplete={handleSplashComplete} />;
    }

    if (showOnboarding) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
    }

    // Render active page
    const renderPage = () => {
      // If Extended Hall of Fame is active, show it regardless of activeTab
      if (showExtendedHallOfFame) {
        return (
          <>
            <AppHeader balance={balance} onBalanceUpdate={setBalance} />
            <ExtendedHallOfFamePage
              onBack={() => setShowExtendedHallOfFame(false)}
            />
          </>
        );
      }

      switch (activeTab) {
        case "home":
          return (
            <>
              <AppHeader balance={balance} onBalanceUpdate={setBalance} />
              <HomePageContent
                onNavigateToGiveaways={() => setActiveTab("giveaways")}
                onNavigateToHallOfFame={() => setShowExtendedHallOfFame(true)}
              />
            </>
          );
        case "giveaways":
          return (
            <>
              <AppHeader balance={balance} onBalanceUpdate={setBalance} />
              <GiveawaysPage />
            </>
          );
        case "craft":
          // Redirect to craft page
          if (typeof window !== "undefined") {
            window.location.href = "/craft";
          }
          return null;
        case "market":
          return (
            <>
              <AppHeader balance={balance} onBalanceUpdate={setBalance} />
              <MarketPage theme={theme} />
            </>
          );
        case "profile":
          return (
            <>
              <AppHeader balance={balance} onBalanceUpdate={setBalance} />
              <ProfilePage />
            </>
          );
        default:
          return null;
      }
    };

    return (
      <main
        className="flex flex-col transition-colors duration-300"
        style={{ backgroundColor: "#F8F4E8" }}
      >
        <h1
          className="pointer-events-none fixed left-1/2 z-[200] -translate-x-1/2 xxs:text-xl text-2xl font-black text-purple-600 bg-clip-text"
          style={{
            top: "max(0.5rem, env(safe-area-inset-top, 0px))",
          }}
        >
          MergeVerse
        </h1>
        {renderPage()}
        <BottomTabs
          activeTab={showExtendedHallOfFame ? "home" : activeTab}
          onTabChange={(tab) => {
            if (showExtendedHallOfFame) {
              setShowExtendedHallOfFame(false);
            }
            setActiveTab(tab);
          }}
        />
      </main>
    );
  }
