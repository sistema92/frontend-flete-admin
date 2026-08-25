import { useEffect, useState } from "react";
import { getReports } from "../services/reportsService";

export function useReports(filter: string) {

  const [loading, setLoading] = useState(true);

  const [data, setData] = useState({
    stats: {},
    byStatus: [],
    byDate: [],
    topDrivers: [],
  });

  const fetchReports = async () => {
    try {
      setLoading(true);

      const reports = await getReports(filter);

      setData(reports);

    } catch (error) {
      console.error(error);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();

    const interval = setInterval(() => {
      fetchReports();
    }, 30000);

    return () => clearInterval(interval);

  }, [filter]);

  return {
    data,
    loading,
    fetchReports,
  };
}