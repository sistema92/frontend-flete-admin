import { useEffect, useRef, useState } from "react";
import { getMovings } from "../api/movings.api";

export const useMovings = () => {
  const [movings, setMovings] = useState([]);
  const previousIds = useRef(new Set());

  const fetchMovings = async () => {
    const token = localStorage.getItem("token");
    const res = await getMovings(token);

    const newMovings = res.data.movings;

    // detectar nuevos
    newMovings.forEach((m) => {
      if (!previousIds.current.has(m.id) && previousIds.current.size > 0) {
        console.log("🆕 nuevo flete", m.id);
      }
    });

    previousIds.current = new Set(newMovings.map((m) => m.id));
    setMovings(newMovings);
  };

  useEffect(() => {
    fetchMovings();
    const interval = setInterval(fetchMovings, 5000);
    return () => clearInterval(interval);
  }, []);

  return { movings, fetchMovings };
};