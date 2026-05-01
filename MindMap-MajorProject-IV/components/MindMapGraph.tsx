import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { MindMapData, Node } from "../types";

interface Props {
  data: MindMapData;
  onNodeClick?: (node: Node) => void;
}

/* ---------- EXTENDED NODE TYPE (SAFE) ---------- */
type LayoutNode = Node & {
  x?: number;
  y?: number;
  _angle?: number;
  _color?: string;
};

const MindMapGraph: React.FC<Props> = ({ data, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data?.nodes?.length) return;

    const width = 900;
    const height = 650;

    /* ---------- CLEAN SVG ---------- */
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3
      .select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("background", "#ffffff");

    const g = svg.append("g");

    /* ---------- COLORS ---------- */
    const branchColors = [
      "#3b82f6",
      "#ec4899",
      "#a855f7",
      "#f97316",
      "#06b6d4",
      "#ef4444",
      "#10b981",
    ];

    /* ---------- CLONE DATA (IMMUTABLE) ---------- */
    const nodes: LayoutNode[] = data.nodes.map(n => ({ ...n }));
    const links = data.links.map(l => ({
      source: typeof l.source === "string" ? l.source : l.source.id,
      target: typeof l.target === "string" ? l.target : l.target.id,
      relationship: l.relationship || "",
    }));

    if (!nodes.length || !links.length) return;

    /* ---------- ROOT ---------- */
    const root = nodes.find(n => n.type === "root");
    if (!root) return;

    root.x = width / 2;
    root.y = height / 2;

    /* ---------- LAYOUT CONSTANTS ---------- */
    const LEVEL_1_RADIUS =260;
    const LEVEL_2_RADIUS = 200;

    /* ---------- LEVEL 1 ---------- */
    const level1Links = links.filter(l => l.source === root.id);
    const angleStep = (Math.PI * 2) / Math.max(level1Links.length, 1);

    level1Links.forEach((link, i) => {
      const child = nodes.find(n => n.id === link.target);
      if (!child) return;

      const angle = i * angleStep - Math.PI / 2;
      child.x = root.x! + Math.cos(angle) * LEVEL_1_RADIUS;
      child.y = root.y! + Math.sin(angle) * LEVEL_1_RADIUS;
      child._angle = angle;
      child._color = branchColors[i % branchColors.length];
    });

    /* ---------- LEVEL 2 ---------- */
    level1Links.forEach(link => {
      const parent = nodes.find(n => n.id === link.target);
      if (!parent || parent._angle == null) return;

      const children = links.filter(l => l.source === parent.id);
      const spread = Math.PI / 3;
      const step = spread / (children.length + 1);

      children.forEach((l, i) => {
        const child = nodes.find(n => n.id === l.target);
        if (!child) return;

        const offset = -spread / 2 + step * (i + 1);
const angle = parent._angle + offset;

// 🔑 radial staggering (this prevents stacking forever)
const radialOffset = i * 45;

child.x =
  parent.x! +
  Math.cos(angle) * (LEVEL_2_RADIUS + radialOffset);

child.y =
  parent.y! +
  Math.sin(angle) * (LEVEL_2_RADIUS + radialOffset);


        child._color = parent._color;
      });
    });

    /* ---------- CURVED LINK ---------- */
    const curve = (d: any) => {
      const s = nodes.find(n => n.id === d.source);
      const t = nodes.find(n => n.id === d.target);
      if (!s || !t || s.x == null || t.x == null) return "";

      const mx = (s.x + t.x) / 2;
      return `M${s.x},${s.y} C${mx},${s.y} ${mx},${t.y} ${t.x},${t.y}`;
    };

    /* ---------- LINKS ---------- */
    g.append("g")
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("d", curve)
      .attr("fill", "none")
      .attr("stroke", d => {
        const t = nodes.find(n => n.id === d.target);
        return t?._color || "#cbd5e1";
      })
      .attr("stroke-width", 4)
      .attr("stroke-opacity", 0.35);

    /* ---------- RELATION LABELS ---------- */
    const labelGroup = g.append("g")
      .selectAll("g")
      .data(links)
      .join("g")
      .attr("transform", d => {
        const s = nodes.find(n => n.id === d.source);
        const t = nodes.find(n => n.id === d.target);
        if (!s || !t) return "translate(0,0)";
        return `translate(${(s.x! + t.x!) / 2}, ${(s.y! + t.y!) / 2})`;
      });

    labelGroup.append("rect")
      .attr("rx", 6)
      .attr("ry", 6)
      .attr("fill", "#ffffff")
      .attr("stroke", "#e5e7eb")
      .attr("height", 18)
      .attr("y", -9);

    labelGroup.append("text")
      .text(d => d.relationship.toUpperCase())
      .attr("font-size", "9px")
      .attr("font-weight", "800")
      .attr("fill", "#64748b")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .each(function () {
        const box = (this as SVGTextElement).getBBox();
        d3.select(this.previousSibling as SVGRectElement)
          .attr("width", box.width + 12)
          .attr("x", -(box.width + 12) / 2);
      });

    /* ---------- NODES ---------- */
    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("transform", d =>
        d.x != null && d.y != null
          ? `translate(${d.x},${d.y})`
          : "translate(0,0)"
      )
      .style("cursor", "pointer")
      .on("click", (_, d) => onNodeClick?.(d));

    nodeGroup.each(function (d) {
      const gNode = d3.select(this);
      const isRoot = d.type === "root";
      const color = isRoot ? "#bef264" : d._color || "#6366f1";

      const text = gNode.append("text")
        .text(d.label)
        .attr("text-anchor", "middle")
        .attr("font-size", isRoot ? "22px" : "14px")
        .attr("font-weight", "900")
        .attr("fill", isRoot ? "#365314" : "#ffffff")
        .attr("dy", "0.35em");

      const box = (text.node() as SVGTextElement).getBBox();

      gNode.insert("rect", "text")
        .attr("x", -box.width / 2 - 26)
        .attr("y", -box.height / 2 - 14)
        .attr("width", box.width + 52)
        .attr("height", box.height + 28)
        .attr("rx", 14)
        .attr("fill", color)
        .style("filter", "drop-shadow(0 8px 18px rgba(0,0,0,0.12))");
    });

    /* ---------- ZOOM ---------- */
    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.6, 2.2])
        .on("zoom", e => g.attr("transform", e.transform))
    );

  }, [data, onNodeClick]);

  return (
    <div className="w-full h-[700px] rounded-3xl overflow-hidden shadow-2xl bg-white">
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
};

export default MindMapGraph;
