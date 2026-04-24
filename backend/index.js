const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ── Identity ──────────────────────────────────────────────────────────────────
const USER_ID = "geethikagattu_30012006";
const EMAIL_ID = "geethika_gattu@srmap.edu.in";
const COLLEGE_ROLL = "AP23110011122";

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Returns true if the entry is a valid "X->Y" edge (single uppercase letters, no self-loop) */
function isValidEdge(raw) {
  const s = raw.trim();
  // pattern: single uppercase letter, ->, single uppercase letter
  if (!/^[A-Z]->[A-Z]$/.test(s)) return false;
  const [parent, child] = s.split("->");
  if (parent === child) return false; // self-loop is invalid
  return true;
}

/**
 * Build hierarchies from a list of valid, non-duplicate edges.
 * Returns an array of hierarchy objects.
 */
function buildHierarchies(edges) {
  // Build adjacency list and in-degree map
  // Diamond rule: only the first-encountered parent edge for a child wins
  const children = {}; // parent -> [child, ...]
  const parentOf = {}; // child -> parent (first parent wins)

  for (const edge of edges) {
    const [p, c] = edge.split("->");
    if (parentOf[c] !== undefined) continue; // already has a parent, discard
    parentOf[c] = p;
    if (!children[p]) children[p] = [];
    children[p].push(c);
  }

  // Collect all nodes
  const allNodes = new Set();
  for (const edge of edges) {
    const [p, c] = edge.split("->");
    allNodes.add(p);
    allNodes.add(c);
  }

  // Roots = nodes that are never a child (in parentOf map)
  // But we must group nodes into connected components first,
  // then determine root per component.
  const childNodes = new Set(Object.keys(parentOf));
  const roots = [...allNodes].filter((n) => !childNodes.has(n)).sort();

  // Find connected components via union-find
  const uf = {};
  function find(x) {
    if (uf[x] === undefined) uf[x] = x;
    if (uf[x] !== x) uf[x] = find(uf[x]);
    return uf[x];
  }
  function union(a, b) {
    uf[find(a)] = find(b);
  }

  for (const edge of edges) {
    const [p, c] = edge.split("->");
    union(p, c);
  }

  // Group nodes by component
  const components = {};
  for (const n of allNodes) {
    const r = find(n);
    if (!components[r]) components[r] = new Set();
    components[r].add(n);
  }

  const hierarchies = [];

  for (const compNodes of Object.values(components)) {
    const nodesArr = [...compNodes].sort();

    // Determine root(s) in this component
    const compRoots = nodesArr.filter((n) => !childNodes.has(n));

    // Cycle detection: DFS looking for back-edges
    // We build local adjacency from children map restricted to compNodes
    function hasCycle(startNodes) {
      const visited = new Set();
      const stack = new Set();
      function dfs(node) {
        visited.add(node);
        stack.add(node);
        for (const ch of children[node] || []) {
          if (!visited.has(ch)) {
            if (dfs(ch)) return true;
          } else if (stack.has(ch)) {
            return true;
          }
        }
        stack.delete(node);
        return false;
      }
      for (const n of startNodes) {
        if (!visited.has(n) && dfs(n)) return true;
      }
      return false;
    }

    // Determine the actual starting node(s) for DFS
    // If no root exists (pure cycle), use lex smallest
    const startFrom = compRoots.length > 0 ? compRoots : [nodesArr[0]];
    const root = startFrom[0];

    if (hasCycle(startFrom)) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      // Build nested tree
      function buildTree(node) {
        const obj = {};
        for (const ch of (children[node] || []).sort()) {
          obj[ch] = buildTree(ch);
        }
        return obj;
      }

      function calcDepth(node) {
        const kids = children[node] || [];
        if (kids.length === 0) return 1;
        return 1 + Math.max(...kids.map(calcDepth));
      }

      const tree = { [root]: buildTree(root) };
      const depth = calcDepth(root);
      hierarchies.push({ root, tree, depth });
    }
  }

  // Sort hierarchies: non-cyclic by root label, then cyclic
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return hierarchies;
}

// ── Route ─────────────────────────────────────────────────────────────────────

app.post("/bfhl", (req, res) => {
  const data = req.body?.data;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "data must be an array of strings" });
  }

  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const validEdges = [];

  for (const raw of data) {
    if (typeof raw !== "string") {
      invalidEntries.push(String(raw));
      continue;
    }
    const trimmed = raw.trim();

    if (!isValidEdge(trimmed)) {
      invalidEntries.push(raw); // push original (or trimmed per rules)
      continue;
    }

    // Duplicate check
    if (seenEdges.has(trimmed)) {
      // Only push to duplicates once
      if (!duplicateEdges.includes(trimmed)) duplicateEdges.push(trimmed);
    } else {
      seenEdges.add(trimmed);
      validEdges.push(trimmed);
    }
  }

  const hierarchies = buildHierarchies(validEdges);

  // Summary
  const nonCyclic = hierarchies.filter((h) => !h.has_cycle);
  const cyclic = hierarchies.filter((h) => h.has_cycle);

  let largestRoot = "";
  if (nonCyclic.length > 0) {
    nonCyclic.sort((a, b) => {
      if (b.depth !== a.depth) return b.depth - a.depth;
      return a.root.localeCompare(b.root);
    });
    largestRoot = nonCyclic[0].root;
  }

  const summary = {
    total_trees: nonCyclic.length,
    total_cycles: cyclic.length,
    largest_tree_root: largestRoot,
  };

  return res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary,
  });
});

app.get("/", (_, res) => res.json({ status: "BFHL API running", route: "POST /bfhl" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
