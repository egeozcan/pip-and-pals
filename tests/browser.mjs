import { chromium, firefox } from 'playwright'

export function launchBrowser() {
  return (process.env.PIP_BROWSER === 'firefox' ? firefox : chromium).launch()
}

// Chromium can dispatch a real touch sequence, including any scroll momentum.
// In Firefox use the same path with a held mouse button.
export async function swipe(page, points, steps = 6) {
  const touch = page.context().browser().browserType().name() === 'chromium'
  const session = touch ? await page.context().newCDPSession(page) : null
  const send = (type, x, y) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
  })
  try {
    if (touch) await send('touchStart', ...points[0])
    else {
      await page.mouse.move(...points[0])
      await page.mouse.down()
    }
    for (let n = 1; n < points.length; n++) {
      const [x, y] = points[n - 1]
      const [endX, endY] = points[n]
      if (!touch) await page.mouse.move(endX, endY, { steps })
      else for (let i = 1; i <= steps; i++) {
        await send('touchMove', x + (endX - x) * i / steps, y + (endY - y) * i / steps)
      }
    }
    if (touch) await send('touchEnd')
    else await page.mouse.up()
  } finally {
    await session?.detach()
  }
}
