// Procedural branching nautical Sea-Chart generator (9 Fathoms ending in the Trench Boss).

import { RUN_DEFAULTS } from './config.js';

const ROW_COUNTS = [1, 3, 3, 4, 3, 4, 3, 3, 1];

export function generateSeaChart(rng) {
  const totalRows = RUN_DEFAULTS.totalFathoms;
  const rows = [];
  let nodeSerial = 1;

  for (let r = 0; r < totalRows; r += 1) {
    const count = ROW_COUNTS[r] ?? 3;
    const rowNodes = [];
    for (let c = 0; c < count; c += 1) {
      const id = `node_${r}_${c}_${nodeSerial++}`;
      const type = pickRoomType(r, c, count, rng);
      const jitterX = r === 0 || r === totalRows - 1 ? 0 : (rng.next() - 0.5) * 0.04;
      const jitterY = r === 0 || r === totalRows - 1 ? 0 : (rng.next() - 0.5) * 0.045;
      const laneFrac = count === 1 ? 0.5 : (c + 0.5) / count;
      rowNodes.push({
        id,
        row: r,
        col: c,
        fathom: r + 1,
        type,
        nx: (r + 0.5) / totalRows + jitterX,
        ny: 0.16 + laneFrac * 0.68 + jitterY,
        nextIds: [],
        visited: false,
      });
    }
    rows.push(rowNodes);
  }

  // Connect adjacent rows cleanly with no crossing edges and guaranteed incoming/outgoing paths
  for (let r = 0; r < totalRows - 1; r += 1) {
    const cur = rows[r];
    const nxt = rows[r + 1];
    const incoming = new Set();

    for (let i = 0; i < cur.length; i += 1) {
      const ratio = cur.length === 1 ? 0.5 : i / (cur.length - 1);
      const targetCenter = Math.round(ratio * (nxt.length - 1));
      const targets = new Set([targetCenter]);
      if (cur.length === 1) {
        for (let k = 0; k < nxt.length; k += 1) targets.add(k);
      } else if (nxt.length === 1) {
        targets.add(0);
      } else {
        const neighbor = rng.next() < 0.5 ? targetCenter - 1 : targetCenter + 1;
        if (neighbor >= 0 && neighbor < nxt.length && rng.next() < 0.7) {
          targets.add(neighbor);
        }
      }
      for (const idx of targets) {
        cur[i].nextIds.push(nxt[idx].id);
        incoming.add(idx);
      }
    }

    // Ensure every node in the next row has at least one incoming route
    for (let j = 0; j < nxt.length; j += 1) {
      if (!incoming.has(j)) {
        const ratio = nxt.length === 1 ? 0.5 : j / (nxt.length - 1);
        const srcIdx = Math.min(cur.length - 1, Math.round(ratio * (cur.length - 1)));
        if (!cur[srcIdx].nextIds.includes(nxt[j].id)) {
          cur[srcIdx].nextIds.push(nxt[j].id);
        }
      }
    }
  }

  const allNodes = rows.flat();
  const byId = Object.fromEntries(allNodes.map((n) => [n.id, n]));

  return {
    rows,
    nodes: allNodes,
    byId,
    currentNodeId: null,
    visitedIds: [],
  };
}

function pickRoomType(row, col, count, rng) {
  if (row === 0) return 'combat';
  if (row === RUN_DEFAULTS.totalFathoms - 1) return 'boss';
  if (row === RUN_DEFAULTS.totalFathoms - 2) {
    // Pre-boss fathom always offers a Haven Harbor and Chandler Shop
    if (col === 0) return 'harbor';
    if (col === count - 1) return 'shop';
    return 'harbor';
  }
  if (row === 3) {
    // Mid-voyage variety row with guaranteed Elite + Harbor + Event
    const presets = ['elite', 'harbor', 'event', 'combat'];
    return presets[col % presets.length];
  }
  if (row === 5) {
    const presets = ['combat', 'elite', 'shop', 'event'];
    return presets[col % presets.length];
  }
  const roll = rng.next();
  if (roll < 0.44) return 'combat';
  if (roll < 0.62) return 'event';
  if (roll < 0.78) return 'shop';
  if (roll < 0.90) return 'harbor';
  return row >= 2 ? 'elite' : 'combat';
}

export function getAvailableNodeIds(chart) {
  if (!chart.currentNodeId) {
    return chart.rows[0].map((n) => n.id);
  }
  const cur = chart.byId[chart.currentNodeId];
  return cur ? cur.nextIds.slice() : [];
}

export function advanceChartNode(chart, nodeId) {
  const allowed = getAvailableNodeIds(chart);
  if (!allowed.includes(nodeId)) return null;
  const node = chart.byId[nodeId];
  node.visited = true;
  chart.currentNodeId = nodeId;
  if (!chart.visitedIds.includes(nodeId)) {
    chart.visitedIds.push(nodeId);
  }
  return node;
}
