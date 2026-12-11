window.setTimeout(() => {
  const root = document.getElementById("root")
  if (!root || root.querySelector(".portfolio-root")) return
  const screen = document.createElement("main")
  screen.className = "boot-state"
  screen.setAttribute("role", "alert")
  const message = document.createElement("p")
  message.textContent = "The portfolio is taking longer to load."
  const retry = document.createElement("button")
  retry.type = "button"
  retry.textContent = "Try again"
  retry.addEventListener("click", () => window.location.reload())
  screen.append(message, retry)
  root.replaceChildren(screen)
}, 12000)
