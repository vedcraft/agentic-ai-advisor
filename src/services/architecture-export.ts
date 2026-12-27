// SPDX-License-Identifier: Apache-2.0
import { ARCHITECTURE_LAYERS, ARCHITECTURE_PLANES } from '@/data/architecture-layers';

/** Editable draw.io and Excalidraw versions of the generated reference architecture. */

interface Box { id: string; group: string; x: number; y: number; w: number; h: number; fill: string; stroke: string; color: string; size: number; text: string }
interface Edge { id: string; from: string; to: string; color: string; points: Array<[number, number]> }

// Both editors need literal colors; CSS variables do not resolve there.
const HEX: Record<string, string> = { 'var(--color-primary)': '#2454ff', 'var(--color-success)': '#0e9384', 'var(--color-warning)': '#a56a00' };
const DARK = '#15151a';
const LINE_HEIGHT = 1.25;

// ponytail: estimates glyph width instead of measuring; a single word longer than a line is not split.
function wrap(value: string, width: number, size: number) {
  const max = Math.floor((width - 16) / (size * 0.58));
  const lines = [''];
  for (const word of value.split(' ')) {
    const line = lines[lines.length - 1];
    if (line && line.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines.join('\n');
}
const textHeight = (text: string, size: number) => text.split('\n').length * size * LINE_HEIGHT;

function layout(selectedByLayer: Map<string, string[]>) {
  const boxes: Box[] = [];
  const edges: Edge[] = [];
  const headerW = 210, cardW = 190, cardGap = 30, planeW = headerW + 5 * (cardW + cardGap) + 10, centerX = planeW / 2;
  const free = { fill: 'transparent', stroke: 'transparent' };
  boxes.push({ id: 'title', group: 'title', x: 0, y: 0, w: planeW, h: 36, ...free, color: DARK, size: 24, text: 'Decision-backed Enterprise Reference Architecture' });

  let y = 56;
  let previous: Box | undefined;
  const planes: Box[] = [];
  ARCHITECTURE_PLANES.forEach((plane) => {
    const color = HEX[plane.color] ?? plane.color;
    const group = `plane-${plane.num}`;
    const cards = plane.layers.map((num) => {
      const layer = ARCHITECTURE_LAYERS.find((candidate) => candidate.num === num)!;
      const selected = selectedByLayer.get(num) ?? [];
      const text = [`LAYER ${num}`, layer.name, selected.join(' + ') || 'Decision not selected'].map((part) => wrap(part, cardW, 11)).join('\n');
      return { num, text, selected: selected.length > 0 };
    });
    const header = [`${plane.num}. ${plane.title}`, plane.subtitle].map((part) => wrap(part, headerW, 12)).join('\n');
    const h = Math.ceil(Math.max(textHeight(header, 12), ...cards.map((card) => textHeight(card.text, 11)))) + 36;
    const box: Box = { id: group, group, x: 0, y, w: planeW, h, fill: '#f6f6f8', stroke: color, color: DARK, size: 12, text: '' };
    boxes.push(box, { id: `${group}-header`, group, x: 0, y, w: headerW, h, fill: color, stroke: color, color: '#ffffff', size: 12, text: header });
    cards.forEach((card, index) => {
      const x = headerW + 10 + index * (cardW + cardGap);
      const id = `layer-${card.num}`;
      boxes.push({ id, group, x, y: y + 10, w: cardW, h: h - 20, fill: card.selected ? '#ffffff' : '#e4e4e9', stroke: card.selected ? color : '#9a9aa5', color: DARK, size: 11, text: card.text });
      if (index > 0) edges.push({ id: `${id}-in`, from: `layer-${plane.layers[index - 1]}`, to: id, color, points: [[x - cardGap, y + h / 2], [x, y + h / 2]] });
    });
    if (previous) edges.push({ id: `${group}-in`, from: previous.id, to: group, color: previous.stroke, points: [[centerX, previous.y + previous.h], [centerX, y]] });
    planes.push(box);
    previous = box;
    y += h + 30;
  });

  const first = planes[0], last = planes[planes.length - 1], bottom = y + 10;
  const accent = HEX['var(--color-primary)'];
  edges.push({ id: 'feedback', from: last.id, to: first.id, color: accent, points: [[60, last.y + last.h], [60, bottom], [-40, bottom], [-40, first.y + first.h / 2], [0, first.y + first.h / 2]] });
  boxes.push({ id: 'feedback-label', group: 'feedback', x: 80, y: bottom - 30, w: 320, h: 24, ...free, color: accent, size: 14, text: 'Closed decision and feedback loop' });
  return { boxes, edges };
}

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function toDrawio(selectedByLayer: Map<string, string[]>) {
  const { boxes, edges } = layout(selectedByLayer);
  const cells = boxes.map((box) => {
    // html=1 labels are HTML inside an XML attribute, hence the double escape.
    const value = escape(escape(box.text).replace(/\n/g, '<br>'));
    const style = `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=${box.fill === 'transparent' ? 'none' : box.fill};strokeColor=${box.stroke === 'transparent' ? 'none' : box.stroke};fontColor=${box.color};fontSize=${box.size};`;
    return `<mxCell id="${box.id}" value="${value}" style="${style}" vertex="1" parent="1"><mxGeometry x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" as="geometry"/></mxCell>`;
  });
  const lines = edges.map((edge) => {
    const source = boxes.find((box) => box.id === edge.from)!, target = boxes.find((box) => box.id === edge.to)!;
    const anchor = (box: Box, [x, y]: [number, number], end: 'exit' | 'entry') => `${end}X=${(x - box.x) / box.w};${end}Y=${(y - box.y) / box.h};`;
    const style = `html=1;rounded=1;endArrow=block;strokeWidth=2;strokeColor=${edge.color};${anchor(source, edge.points[0], 'exit')}${anchor(target, edge.points[edge.points.length - 1], 'entry')}`;
    const bends = edge.points.slice(1, -1).map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join('');
    return `<mxCell id="${edge.id}" style="${style}" edge="1" parent="1" source="${edge.from}" target="${edge.to}"><mxGeometry relative="1" as="geometry">${bends ? `<Array as="points">${bends}</Array>` : ''}</mxGeometry></mxCell>`;
  });
  return `<mxfile><diagram name="Reference architecture"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}${lines.join('')}</root></mxGraphModel></diagram></mxfile>`;
}

export function toExcalidraw(selectedByLayer: Map<string, string[]>) {
  const { boxes, edges } = layout(selectedByLayer);
  let seed = 1;
  const element = (id: string, type: string, group: string, x: number, y: number, width: number, height: number, extra: object) => ({
    id, type, x, y, width, height, angle: 0, strokeColor: DARK, backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1.5, strokeStyle: 'solid', roughness: 0, opacity: 100,
    groupIds: [group], frameId: null, roundness: null, seed: seed++, version: 1, versionNonce: seed, isDeleted: false, boundElements: [] as Array<{ id: string; type: string }>, updated: 1, link: null, locked: false, ...extra,
  });

  const elements = boxes.flatMap((box) => {
    const contained = box.fill !== 'transparent' && box.text !== '';
    const height = textHeight(box.text, box.size);
    const label = box.text ? element(`${box.id}-text`, 'text', box.group, box.x + 8, box.y + (box.h - height) / 2, box.w - 16, height, {
      strokeColor: box.color, text: box.text, originalText: box.text, fontSize: box.size, fontFamily: 2, textAlign: 'center', verticalAlign: 'middle', lineHeight: LINE_HEIGHT, containerId: contained ? box.id : null, autoResize: true,
    }) : undefined;
    if (box.fill === 'transparent') return label ? [label] : [];
    const shape = element(box.id, 'rectangle', box.group, box.x, box.y, box.w, box.h, { strokeColor: box.stroke, backgroundColor: box.fill, roundness: { type: 3 } });
    if (label) shape.boundElements.push({ id: label.id, type: 'text' });
    return label ? [shape, label] : [shape];
  });

  for (const edge of edges) {
    const [startX, startY] = edge.points[0];
    const points = edge.points.map(([x, y]) => [x - startX, y - startY]);
    const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
    elements.push(element(edge.id, 'arrow', edge.id, startX, startY, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), {
      strokeColor: edge.color, strokeWidth: 2, points, startArrowhead: null, endArrowhead: 'arrow',
      startBinding: { elementId: edge.from, focus: 0, gap: 1 }, endBinding: { elementId: edge.to, focus: 0, gap: 1 },
    }));
    for (const id of [edge.from, edge.to]) elements.find((item) => item.id === id)!.boundElements.push({ id: edge.id, type: 'arrow' });
  }

  return JSON.stringify({ type: 'excalidraw', version: 2, source: 'vedcraft', elements, appState: { viewBackgroundColor: '#ffffff' }, files: {} }, null, 2);
}

/** Rasterizes the on-screen diagram at 2x. An SVG loaded as an image sees no page CSS or web fonts, so both are inlined. */
export async function svgToPng(svg: SVGSVGElement): Promise<Blob> {
  const { width, height } = svg.viewBox.baseVal;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const font = await fetch('/fonts/inter-latin.woff2').then((response) => (response.ok ? response.blob() : null)).catch(() => null);
  if (font) {
    const url = await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as string); reader.readAsDataURL(font); });
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `@font-face{font-family:ExportInter;src:url(${url}) format('woff2');font-weight:100 900}`;
    clone.prepend(style);
  }
  clone.setAttribute('font-family', 'ExportInter, Arial, sans-serif');

  const css = getComputedStyle(svg);
  const markup = new XMLSerializer().serializeToString(clone).replace(/var\((--[\w-]+)\)/g, (_, name: string) => css.getPropertyValue(name).trim());
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await image.decode();

  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))), 'image/png'));
}
