import { motion, AnimatePresence } from "framer-motion";

/**
 * 场景切换包装器
 * 在不同视图之间提供 fade + slide 过渡
 */
export default function SceneTransition({ children, id }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ opacity: 0, filter: "blur(4px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: 0.35 } }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
