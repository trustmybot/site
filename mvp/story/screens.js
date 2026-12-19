import { THREE, seededRandom } from './kit.js';

const starPaths = [
  ['M32.00 27.50 L28.09 20.65 L32.00 3.00 L35.91 20.65z', '#2dd4bf'],
  ['M35.90 29.75 L39.87 22.94 L57.11 17.50 L43.78 29.71z', '#2bc0ae'],
  ['M35.90 34.25 L43.78 34.29 L57.11 46.50 L39.87 41.06z', '#29ac9d'],
  ['M32.00 36.50 L35.91 43.35 L32.00 61.00 L28.09 43.35z', '#27988d'],
  ['M28.10 34.25 L24.13 41.06 L6.89 46.50 L20.22 34.29z', '#25847c'],
  ['M28.10 29.75 L20.22 29.71 L6.89 17.50 L24.13 22.94z', '#24716b'],
];

function drawStar(context, x, y, size, alpha = 1) {
  context.save();
  context.translate(x, y);
  context.scale(size / 64, size / 64);
  context.globalAlpha = alpha;
  for (const [path, color] of starPaths) {
    context.fillStyle = color;
    context.fill(new Path2D(path));
  }
  context.restore();
}

function pill(context, x, y, width, height, color) {
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, width, height, Math.min(height / 2, 12));
  context.fill();
}

function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, context: canvas.getContext('2d'), texture };
}

export function createScreens() {
  const chat = surface(640, 404);
  const site = surface(1280, 808);
  const work = surface(640, 404);
  const search = surface(1280, 808);
  const random = seededRandom(5);
  const turns = Array.from({ length: 9 }, () => ({
    ask: 150 + random() * 130,
    lines: Array.from({ length: 2 + Math.floor(random() * 3) }, () => 190 + random() * 210),
  }));
  const turnHeight = turn => 64 + turn.lines.length * 20 + 46;
  const cycle = turns.reduce((sum, turn) => sum + turnHeight(turn), 0);

  // An agent chat with no words: a request on the right, an answer and a green "done" mark on the left, repeating.
  function drawChat(time) {
    const { context, canvas, texture } = chat;
    context.fillStyle = '#f7f6f3';
    context.fillRect(0, 0, canvas.width, canvas.height);
    let y = canvas.height - 96 + ((time * 9) % cycle) - cycle * 2;
    for (let repeat = 0; repeat < 3; repeat++) {
      for (const turn of turns) {
        pill(context, canvas.width - 40 - turn.ask, y, turn.ask, 34, '#dfe3ea');
        context.fillStyle = '#c9c5bd';
        context.beginPath();
        context.arc(170, y + 70, 11, 0, Math.PI * 2);
        context.fill();
        turn.lines.forEach((width, index) => pill(context, 192, y + 62 + index * 20, width, 10, '#d3d0c9'));
        pill(context, 192, y + 66 + turn.lines.length * 20, 74, 18, '#bfe3c8');
        y += turnHeight(turn);
      }
    }
    context.fillStyle = '#eceae5';
    context.fillRect(0, 0, 130, canvas.height);
    for (let index = 0; index < 6; index++) pill(context, 18, 54 + index * 30, 60 + ((index * 37) % 40), 10, '#d6d3cc');
    context.fillStyle = '#f7f6f3';
    context.fillRect(130, canvas.height - 70, canvas.width - 130, 70);
    context.strokeStyle = '#d6d3cc';
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(160, canvas.height - 56, canvas.width - 200, 38, 14);
    context.stroke();
    if (time % 1.1 < .6) pill(context, 176, canvas.height - 46, 3, 18, '#8c8a85');
    texture.needsUpdate = true;
  }

  // The site as it opens: the story's first frame under the page's own navigation and title.
  function drawSite(frame) {
    const { context, canvas, texture } = site;
    const scale = Math.max(canvas.width / frame.width, canvas.height / frame.height);
    const width = frame.width * scale;
    const height = frame.height * scale;
    context.drawImage(frame, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const shade = context.createLinearGradient(0, canvas.height * .45, 0, canvas.height);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,.55)');
    context.fillStyle = shade;
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawStar(context, 60, 34, 44);
    context.fillStyle = '#fff';
    context.font = '650 30px -apple-system, Inter, sans-serif';
    context.textBaseline = 'middle';
    context.fillText('TrustMyBot', 116, 57);
    pill(context, canvas.width - 190, 34, 130, 46, '#0f766e');
    context.fillStyle = '#fff';
    context.font = '600 22px -apple-system, Inter, sans-serif';
    context.fillText('Install', canvas.width - 160, 58);
    context.font = '650 84px -apple-system, Inter, sans-serif';
    context.fillText('One Mac, the next day', 60, canvas.height - 110);
    texture.needsUpdate = true;
  }

  // A plain search page: the query types itself, the results arrive, the first one is picked.
  const query = 'best agent harness';
  const results = [
    ['trustmy.bot', 'Coding agents you can trust with real work'],
    ['', ''],
    ['', ''],
  ];
  function drawSearch(progress) {
    const { context, canvas, texture } = search;
    context.fillStyle = '#c9ced6';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.textBaseline = 'middle';
    pill(context, 120, 70, 1040, 112, '#eef0f3');
    context.strokeStyle = '#3a4250';
    context.lineWidth = 6;
    context.beginPath();
    context.arc(186, 122, 18, 0, Math.PI * 2);
    context.moveTo(200, 136);
    context.lineTo(216, 152);
    context.stroke();
    const typed = query.slice(0, Math.round(Math.min(1, progress / .55) * query.length));
    context.fillStyle = '#10151c';
    context.font = '600 60px -apple-system, Inter, sans-serif';
    context.fillText(typed, 244, 128);
    if (progress < .6) pill(context, 252 + context.measureText(typed).width, 94, 5, 64, '#10151c');
    context.globalAlpha = Math.min(1, Math.max(0, (progress - .62) / .12));
    results.forEach(([host, title], index) => {
      const y = 290 + index * 200;
      if (!host) {
        pill(context, 120, y - 20, 300, 22, '#a9b0bb');
        pill(context, 120, y + 26, 760 - index * 120, 36, '#8f9db8');
        pill(context, 120, y + 86, 940, 20, '#b3b9c3');
        return;
      }
      pill(context, 92, y - 52, 1096, 190, progress > .86 ? '#8fe9dc' : '#eef0f3');
      drawStar(context, 120, y - 28, 52);
      context.fillStyle = '#28303b';
      context.font = '600 36px -apple-system, Inter, sans-serif';
      context.fillText(host, 190, y);
      context.fillStyle = '#064e47';
      context.font = '700 44px -apple-system, Inter, sans-serif';
      context.fillText(title, 120, y + 62);
      context.fillStyle = '#3a4250';
      context.font = '500 30px -apple-system, Inter, sans-serif';
      context.fillText('Your trustworthy agent harness', 120, y + 110);
    });
    context.globalAlpha = 1;
    texture.needsUpdate = true;
  }

  // tmb at work while he sleeps: tasks filling in, one after another.
  function drawWork(time) {
    const { context, canvas, texture } = work;
    context.fillStyle = '#071917';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawStar(context, 44, 36, 40);
    pill(context, 100, 48, 120, 14, '#1d4a45');
    const done = (time * .22) % 5;
    for (let row = 0; row < 4; row++) {
      const y = 120 + row * 64;
      const fill = Math.min(1, Math.max(0, done - row));
      pill(context, 44, y, 552, 44, '#0d2a27');
      pill(context, 100, y + 16, 200 + row * 50, 12, '#1d4a45');
      context.strokeStyle = '#2dd4bf';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(70, y + 22, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fill);
      context.stroke();
      if (fill >= 1) {
        context.fillStyle = '#2dd4bf';
        context.beginPath();
        context.arc(70, y + 22, 6, 0, Math.PI * 2);
        context.fill();
      }
    }
    texture.needsUpdate = true;
  }

  return { chat: chat.texture, site: site.texture, work: work.texture, search: search.texture, drawChat, drawSite, drawWork, drawSearch };
}
