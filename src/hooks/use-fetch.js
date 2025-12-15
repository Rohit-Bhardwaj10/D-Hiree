import { useState } from "react";

/**
 * Custom hook for fetching data from blockchain APIs
 * No longer requires Clerk/Supabase authentication - uses Web3 wallet instead
 */
const useFetch = (cb, options = {}) => {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const fn = async (...args) => {
    setLoading(true);
    setError(null);

    try {
      // Call the API function directly - blockchain APIs use wallet for auth
      const response = await cb(null, options, ...args);
      setData(response);
      setError(null);
    } catch (error) {
      console.error("useFetch error:", error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn };
};

export default useFetch;
