import { useEffect, useState } from "react";
import { api } from "../services/api";

// true cuando el servidor usa la base embebida con datos ficticios
export function useModoDemo() {
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    api<{ demo: boolean }>("/config")
      .then((config) => setDemo(config.demo))
      .catch(() => setDemo(false));
  }, []);

  return demo;
}
