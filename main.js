(async () => {
  const pause = (time) => new Promise(resolve => setTimeout(resolve, time));

  const getText = (element) =>
    (element.textContent || "").replace(/\s+/g, " ").trim();

  const acceptPendingRequests = () => {
    const acceptButtons = [...document.querySelectorAll("button")]
      .filter(button =>
        getText(button) === "Accept" &&
        button.offsetParent !== null
      );

    acceptButtons.forEach(button => {
      try {
        button.click();
      } catch (_) {}
    });

    return acceptButtons.length;
  };

  const locateLoadMoreButton = () => {
    return [...document.querySelectorAll("button")].find(button =>
      getText(button) === "Load more" &&
      button.offsetParent !== null
    );
  };

  const MAX_ITERATIONS = 200;
  let iteration = 0;

  while (iteration < MAX_ITERATIONS) {
    try {
      let remaining = acceptPendingRequests();

      let retryCount = 0;
      while (remaining > 0 && retryCount < 50) {
        await pause(250); // slower between Accept clicks
        remaining = acceptPendingRequests();
        retryCount++;
      }

      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
      });

      await pause(2000); // wait for new cards to load

      const loadMoreButton = locateLoadMoreButton();

      if (!loadMoreButton) {
        console.log(`Finished after ${iteration} iterations. No more Load more button.`);
        break;
      }

      loadMoreButton.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      await pause(1200);
      loadMoreButton.click();

      iteration++;
      console.log(`Load more clicked (${iteration})`);

      await pause(3500); // give page plenty of time to load
    } catch (error) {
      console.error(`Stopped at iteration ${iteration}:`, error);
      break;
    }
  }

  if (iteration >= MAX_ITERATIONS) {
    console.warn("Maximum iteration limit reached.");
  }
})();
