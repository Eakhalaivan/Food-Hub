/**
 * ====================================================================
 * FoodHub Enterprise — Asynchronous & Promise Engineering Utilities
 * ====================================================================
 *
 * This module demonstrates essential and production-grade asynchronous
 * programming patterns using native JavaScript Promises and async/await:
 *
 * 1. delay(ms): Promisified non-blocking timer
 * 2. withTimeout(promise, ms): Guarding slow async operations via Promise.race
 * 3. retryAsync(fn, retries, delayMs): Resilient network requests with exponential backoff
 * 4. parallelSettled(promisesMap): Resilient multi-endpoint loading via Promise.allSettled
 * 5. preloadVideoPromise(src): Promisified HTML5 video caching and buffering
 * 6. createAsyncDebounce(asyncFn, delayMs): Cancelable debounced async search/filter
 */

/**
 * 1. Promisified Timer (delay)
 * Converts setTimeout callback into a clean Promise that can be awaited.
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
export const delay = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

/**
 * 2. Promise Timeout Guard (Promise.race)
 * Races the target promise against an expiration timer to prevent hanging requests.
 * @template T
 * @param {Promise<T>} promise - Target async promise
 * @param {number} ms - Timeout threshold in milliseconds
 * @param {string} errorMsg - Custom error message
 * @returns {Promise<T>}
 */
export const withTimeout = (promise, ms = 7000, errorMsg = "Request timed out") => {
  let timerId;

  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(`[AsyncTimeout] ${errorMsg} after ${ms}ms`));
    }, ms);
  });

  return Promise.race([
    promise.then((res) => {
      clearTimeout(timerId);
      return res;
    }),
    timeoutPromise,
  ]);
};

/**
 * 3. Exponential Backoff Retry (async/await + Promise loop)
 * Automatically retries failed network calls with geometric delay scaling.
 * @template T
 * @param {() => Promise<T>} asyncFn - Function that returns a Promise
 * @param {number} maxRetries - Maximum number of retry attempts
 * @param {number} initialDelayMs - Initial delay before retry (e.g., 400ms)
 * @returns {Promise<T>}
 */
export const retryAsync = async (asyncFn, maxRetries = 3, initialDelayMs = 400) => {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      return await asyncFn();
    } catch (err) {
      attempt++;
      if (attempt >= maxRetries) {
        console.warn(`[retryAsync] Max retries (${maxRetries}) exhausted:`, err);
        throw err;
      }
      const backoffTime = initialDelayMs * Math.pow(2, attempt - 1);
      console.info(`[retryAsync] Attempt ${attempt} failed. Retrying in ${backoffTime}ms...`);
      await delay(backoffTime);
    }
  }
};

/**
 * 4. Multi-Endpoint Resilient Loader (Promise.allSettled)
 * Executes multiple async API requests concurrently without letting a single failure
 * abort the remaining successful responses.
 * @param {Record<string, Promise<any>>} promisesMap - Map of labeled async calls
 * @returns {Promise<Record<string, { success: boolean, data?: any, error?: any }>>}
 */
export const parallelSettled = async (promisesMap) => {
  const keys = Object.keys(promisesMap);
  const tasks = Object.values(promisesMap);

  const results = await Promise.allSettled(tasks);

  const output = {};
  results.forEach((res, index) => {
    const key = keys[index];
    if (res.status === "fulfilled") {
      output[key] = {
        success: true,
        data: res.value?.data !== undefined ? res.value.data : res.value,
      };
    } else {
      output[key] = {
        success: false,
        error: res.reason?.message || res.reason || "Operation failed",
      };
    }
  });

  return output;
};

/**
 * 5. Promisified Video Buffer Loader
 * Preloads high-definition commercial videos asynchronously, resolving once buffered.
 * @param {string} src - Video URL or path
 * @returns {Promise<{ src: string, duration: number }>}
 */
export const preloadVideoPromise = (src) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.src = src;
    video.preload = "auto";
    video.muted = true;

    // Resolve when initial frames can play smoothly
    video.oncanplay = () => {
      resolve({
        src,
        duration: video.duration || 0,
        status: "buffered",
      });
    };

    video.onerror = () => {
      reject(new Error(`Failed to preload video at ${src}`));
    };
  });
};

/**
 * 6. Asynchronous Debounced Search
 * Delays invoking an asynchronous search action until user input pauses.
 * @param {(query: string) => Promise<any>} asyncFn - Async query function
 * @param {number} delayMs - Debounce window in milliseconds
 * @returns {(query: string) => Promise<any>}
 */
export const createAsyncDebounce = (asyncFn, delayMs = 300) => {
  let timeoutId = null;
  let activeReject = null;

  return (...args) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      if (activeReject) {
        activeReject({ canceled: true, message: "New keystroke debounced" });
      }
    }

    return new Promise((resolve, reject) => {
      activeReject = reject;

      timeoutId = setTimeout(async () => {
        try {
          const result = await asyncFn(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delayMs);
    });
  };
};
