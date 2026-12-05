"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
}

const PULL_THRESHOLD = 70;
const MAX_PULL = 100;

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const pullY = useMotionValue(0);
  const rotate = useTransform(pullY, [0, PULL_THRESHOLD], [0, 200]);
  const indicatorOpacity = useTransform(pullY, [0, 24], [0, 1]);

  function handleTouchStart(e: React.TouchEvent) {
    if (window.scrollY === 0 && !refreshing) {
      startY.current = e.touches[0].clientY;
    } else {
      startY.current = null;
    }
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (startY.current === null) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 0 && window.scrollY === 0) {
      pullY.set(Math.min(delta * 0.5, MAX_PULL));
    }
  }

  async function handleTouchEnd() {
    if (startY.current === null) return;
    const pulled = pullY.get();
    startY.current = null;

    if (pulled >= PULL_THRESHOLD && !refreshing) {
      setRefreshing(true);
      animate(pullY, PULL_THRESHOLD, { duration: 0.15 });
      await onRefresh();
      setRefreshing(false);
    }

    animate(pullY, 0, { duration: 0.2 });
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <motion.div
        style={{ height: pullY, opacity: indicatorOpacity }}
        className="flex items-center justify-center overflow-hidden"
      >
        <motion.div style={!refreshing ? { rotate } : undefined} className={refreshing ? "animate-spin" : ""}>
          <RefreshCw className="h-5 w-5 text-primary" />
        </motion.div>
      </motion.div>
      {children}
    </div>
  );
}
