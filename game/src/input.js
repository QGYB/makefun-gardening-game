import { canvasPoint, plotAt } from './render.js';

export function bindInput(canvas, actions) {
  canvas.addEventListener('pointermove', event => {
    actions.hover(plotAt(...canvasPoint(canvas, event)));
  });
  canvas.addEventListener('pointerleave', () => actions.hover(-1));
  canvas.addEventListener('click', event => {
    const plot = plotAt(...canvasPoint(canvas, event));
    if (plot !== -1) actions.plot(plot);
  });

  window.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
    const { code } = event;
    const number = /^Digit([1-4])$/.exec(code);
    if (number) actions.tool(Number(number[1]) - 1);
    if (code === 'KeyM') actions.mute();
    if (code === 'KeyR') actions.restart();
    if (code === 'KeyP') actions.pause();
    if (code === 'Space') {
      event.preventDefault();
      actions.day();
    }
    if (event.target === canvas) {
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[code];
      if (direction) {
        event.preventDefault();
        actions.move(direction);
      }
      if (code === 'Enter') actions.keyboardPlot();
    }
  });
}
