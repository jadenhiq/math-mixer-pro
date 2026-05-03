const VERSION = 5;
const SIZE = 21 + (VERSION - 1) * 4;
const DATA_CODEWORDS = 108;
const EC_CODEWORDS = 26;
const FORMAT_XOR = 0x5412;
const FORMAT_GENERATOR = 0x537;

type Matrix = (boolean | null)[][];

const gfExp = new Array<number>(512);
const gfLog = new Array<number>(256);

let gfReady = false;

function initGf() {
  if (gfReady) return;
  let x = 1;
  for (let i = 0; i < 255; i++) {
    gfExp[i] = x;
    gfLog[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
  gfReady = true;
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return gfExp[gfLog[a] + gfLog[b]];
}

function rsGenerator(degree: number): number[] {
  initGf();
  let result = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(result.length + 1).fill(0);
    for (let j = 0; j < result.length; j++) {
      next[j] ^= gfMul(result[j], gfExp[i]);
      next[j + 1] ^= result[j];
    }
    result = next;
  }
  return result;
}

function rsRemainder(data: number[], degree: number): number[] {
  const generator = rsGenerator(degree);
  const result = new Array(degree).fill(0);
  for (const value of data) {
    const factor = value ^ result.shift()!;
    result.push(0);
    for (let i = 0; i < degree; i++) {
      result[i] ^= gfMul(generator[i], factor);
    }
  }
  return result;
}

function appendBits(bits: number[], value: number, length: number) {
  for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
}

function encodeData(text: string): number[] {
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 106) {
    throw new Error("QR 링크가 너무 깁니다.");
  }

  const bits: number[] = [];
  appendBits(bits, 0b0100, 4);
  appendBits(bits, bytes.length, 8);
  for (const byte of bytes) appendBits(bits, byte, 8);

  const capacityBits = DATA_CODEWORDS * 8;
  appendBits(bits, 0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let value = 0;
    for (let j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
    data.push(value);
  }

  for (let pad = 0xec; data.length < DATA_CODEWORDS; pad ^= 0xec ^ 0x11) {
    data.push(pad);
  }

  return data;
}

function emptyMatrix(): Matrix {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
}

function setModule(matrix: Matrix, x: number, y: number, value: boolean) {
  if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) matrix[y][x] = value;
}

function drawFinder(matrix: Matrix, x: number, y: number) {
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= SIZE || yy >= SIZE) continue;
      const dark =
        dx >= 0 &&
        dx <= 6 &&
        dy >= 0 &&
        dy <= 6 &&
        (dx === 0 ||
          dx === 6 ||
          dy === 0 ||
          dy === 6 ||
          (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
      setModule(matrix, xx, yy, dark);
    }
  }
}

function drawAlignment(matrix: Matrix, cx: number, cy: number) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dark = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
      setModule(matrix, cx + dx, cy + dy, dark);
    }
  }
}

function drawFunctionPatterns(matrix: Matrix) {
  drawFinder(matrix, 0, 0);
  drawFinder(matrix, SIZE - 7, 0);
  drawFinder(matrix, 0, SIZE - 7);
  drawAlignment(matrix, 30, 30);

  for (let i = 8; i < SIZE - 8; i++) {
    setModule(matrix, i, 6, i % 2 === 0);
    setModule(matrix, 6, i, i % 2 === 0);
  }

  setModule(matrix, 8, SIZE - 8, true);

  for (let i = 0; i < 9; i++) {
    if (matrix[8][i] === null) matrix[8][i] = false;
    if (matrix[i][8] === null) matrix[i][8] = false;
  }
  for (let i = SIZE - 8; i < SIZE; i++) {
    if (matrix[8][i] === null) matrix[8][i] = false;
    if (matrix[i][8] === null) matrix[i][8] = false;
  }
}

function maskBit(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function placeData(base: Matrix, codewords: number[], mask: number): boolean[][] {
  const matrix = base.map((row) => [...row]);
  const bits: number[] = [];
  for (const codeword of codewords) appendBits(bits, codeword, 8);

  let bitIndex = 0;
  let upward = true;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right--;
    for (let vert = 0; vert < SIZE; vert++) {
      const y = upward ? SIZE - 1 - vert : vert;
      for (let dx = 0; dx < 2; dx++) {
        const x = right - dx;
        if (matrix[y][x] !== null) continue;
        const bit = bitIndex < bits.length ? bits[bitIndex++] === 1 : false;
        matrix[y][x] = bit !== maskBit(mask, x, y);
      }
    }
    upward = !upward;
  }

  return matrix as boolean[][];
}

function formatBits(mask: number): number {
  const data = (1 << 3) | mask; // Error correction level L = 01.
  let bits = data << 10;
  for (let i = 14; i >= 10; i--) {
    if (((bits >>> i) & 1) !== 0) bits ^= FORMAT_GENERATOR << (i - 10);
  }
  return ((data << 10) | bits) ^ FORMAT_XOR;
}

function drawFormat(matrix: boolean[][], mask: number) {
  const bits = formatBits(mask);
  const get = (i: number) => ((bits >>> i) & 1) !== 0;

  for (let i = 0; i <= 5; i++) matrix[i][8] = get(i);
  matrix[7][8] = get(6);
  matrix[8][8] = get(7);
  matrix[8][7] = get(8);
  for (let i = 9; i < 15; i++) matrix[8][14 - i] = get(i);

  for (let i = 0; i < 8; i++) matrix[8][SIZE - 1 - i] = get(i);
  for (let i = 8; i < 15; i++) matrix[SIZE - 15 + i][8] = get(i);
  matrix[SIZE - 8][8] = true;
}

function penalty(matrix: boolean[][]): number {
  let score = 0;

  for (let y = 0; y < SIZE; y++) {
    let runColor = matrix[y][0];
    let run = 1;
    for (let x = 1; x < SIZE; x++) {
      if (matrix[y][x] === runColor) run++;
      else {
        if (run >= 5) score += 3 + (run - 5);
        runColor = matrix[y][x];
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }

  for (let x = 0; x < SIZE; x++) {
    let runColor = matrix[0][x];
    let run = 1;
    for (let y = 1; y < SIZE; y++) {
      if (matrix[y][x] === runColor) run++;
      else {
        if (run >= 5) score += 3 + (run - 5);
        runColor = matrix[y][x];
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }

  for (let y = 0; y < SIZE - 1; y++) {
    for (let x = 0; x < SIZE - 1; x++) {
      const color = matrix[y][x];
      if (
        matrix[y][x + 1] === color &&
        matrix[y + 1][x] === color &&
        matrix[y + 1][x + 1] === color
      ) {
        score += 3;
      }
    }
  }

  const dark = matrix.flat().filter(Boolean).length;
  score += Math.floor(Math.abs((dark * 20) / (SIZE * SIZE) - 10)) * 10;
  return score;
}

function toSvg(matrix: boolean[][]): string {
  const scale = 8;
  const quiet = 4;
  const box = (SIZE + quiet * 2) * scale;
  const rects: string[] = [
    `<rect width="${box}" height="${box}" fill="white"/>`,
  ];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!matrix[y][x]) continue;
      rects.push(
        `<rect x="${(x + quiet) * scale}" y="${(y + quiet) * scale}" width="${scale}" height="${scale}" fill="black"/>`
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges">${rects.join(
    ""
  )}</svg>`;
}

export function createQrSvgDataUrl(text: string): string {
  const data = encodeData(text);
  const codewords = [...data, ...rsRemainder(data, EC_CODEWORDS)];
  const base = emptyMatrix();
  drawFunctionPatterns(base);

  let best = placeData(base, codewords, 0);
  drawFormat(best, 0);
  let bestPenalty = penalty(best);

  for (let mask = 1; mask < 8; mask++) {
    const candidate = placeData(base, codewords, mask);
    drawFormat(candidate, mask);
    const score = penalty(candidate);
    if (score < bestPenalty) {
      best = candidate;
      bestPenalty = score;
    }
  }

  const svg = toSvg(best);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
