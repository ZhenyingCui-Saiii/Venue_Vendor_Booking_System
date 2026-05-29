import { useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";

// Custom hook for using local storage state
export function useLocalStorageState<T>(key: string | null, initialValue: T) {
  // State for value stored in local storage
  const [value, setValue] = useState<T>(initialValue);
  // State to check whether valua has been loaded from local storage
  const [isLoaded, setIsLoaded] = useState(false);

  /* If key is empty string, set value state to given initial value
   * and isLoaded to false. Else stored value is read
   * from storage and stored in value state and isLoaded is set
   * to true
   */
  useEffect(() => {
    // Check if key is given
    if (!key) {
      setValue(initialValue);
      setIsLoaded(false);
      return;
    }

    // Read value from local storage
    const stored = readStorage<T>(key, initialValue);

    // Update value state
    setValue(stored);
    // Set isLoaded to true
    setIsLoaded(true);
  }, [key]);

  /* If valid key is given and value has been read from local
   * storage, update local storage if value changes
   */
  useEffect(() => {
    // Check for valid key and if value was loaded from storage
    if (!key || !isLoaded) return;

    // Update value stored in storage
    writeStorage(key, value);
  }, [key, value, isLoaded]);

  // Return states and setter to update local storage value
  return {
    value,
    setValue,
    isLoaded,
  };
}
