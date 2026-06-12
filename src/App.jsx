import { useState, useCallback, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import Starfield from "./components/Starfield.jsx";
import AmbientAudio from "./components/AmbientAudio.jsx";
import SceneTransition from "./components/SceneTransition.jsx";
import Cover from "./components/Cover.jsx";
import QuizView from "./components/QuizView.jsx";
import { initScores, applyStarRipple } from "./utils/algorithm.js";
import storyNodes, { START_NODE_ID } from "./data/storyData.js";

// Recharts 较大，按需懒加载
const ResultView = lazy(() => import("./components/ResultView.jsx"));

/** 加载占位 */
function LoadingFallback() {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
      <motion.div
        className="w-16 h-16 rounded-full border-2 border-stardust/20 border-t-nebula/60"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
      <p className="text-xs text-stardust/25 tracking-[0.2em] mt-4">星图解析中...</p>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("cover");
  const [scores, setScores] = useState(initScores);
  const [currentNodeId, setCurrentNodeId] = useState(START_NODE_ID);
  const [nodeHistory, setNodeHistory] = useState([]);
  const [rippleLog, setRippleLog] = useState(null);
  const [endingNode, setEndingNode] = useState(null);

  const handleStart = useCallback(() => {
    setScores(initScores());
    setCurrentNodeId(START_NODE_ID);
    setNodeHistory([START_NODE_ID]);
    setRippleLog(null);
    setEndingNode(null);
    setView("quiz");
  }, []);

  const handleAnswer = useCallback(
    (_chosenIndex, choice) => {
      const { newScores, rippleLog: log } = applyStarRipple(scores, choice.effects);
      setScores(newScores);
      setRippleLog(log);

      const nextNode = storyNodes[choice.nextId];
      if (!nextNode) { console.error(`Missing story node: ${choice.nextId}`); return; }

      if (nextNode.isEnding) {
        setEndingNode(nextNode);
        setView("result");
      } else {
        setCurrentNodeId(choice.nextId);
        setNodeHistory((prev) => [...prev, choice.nextId]);
      }
    },
    [scores]
  );

  const handleRestart = useCallback(() => {
    setScores(initScores());
    setCurrentNodeId(START_NODE_ID);
    setNodeHistory([]);
    setRippleLog(null);
    setEndingNode(null);
    setView("cover");
  }, []);

  return (
    <div className="relative min-h-screen bg-space-900 text-stardust/80">
      <Starfield />
      {/* 环境音：封面和问答环节播放 */}
      <AmbientAudio active={view === "cover" || view === "quiz"} />

      <SceneTransition id={view + (view === "quiz" ? `-${currentNodeId}` : "")}>
        {view === "cover" && <Cover onStart={handleStart} />}

        {view === "quiz" && storyNodes[currentNodeId] && (
          <QuizView
            key={currentNodeId}
            node={storyNodes[currentNodeId]}
            onAnswer={handleAnswer}
            currentNodeIndex={nodeHistory.length}
            rippleLog={rippleLog}
          />
        )}

        {view === "result" && (
          <Suspense fallback={<LoadingFallback />}>
            <ResultView
              scores={scores}
              endingNode={endingNode}
              onRestart={handleRestart}
            />
          </Suspense>
        )}
      </SceneTransition>
    </div>
  );
}
