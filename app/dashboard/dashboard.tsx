"use client";

import { useRef, useEffect, useState } from "react";
import * as d3 from "d3";
import { getTankStats } from "./useTankData";
import type { TankProps, TankStats } from "./useTankData";
import { getSessions } from "./useTankData";
import { Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue, } from "~/components/ui/select";

interface SegmentProps {
  segmentType: "water" | "energy" | "time";
  tankStats: TankStats;
}

interface ChartProps {
  segmentType: "water" | "energy" | "time";
  tankProps: TankProps;
}

const formatSeconds = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return (h > 0) ? `${h}h ${m}m ${sec}s` : `${m}m ${sec}s`;
}


function Segment({ segmentType, tankStats }: SegmentProps) {

  const dic = {
    water:  { label: "Water",  unit: "gal" },
    energy: { label: "Energy", unit: "kWh" },
    time:   { label: "Time",   unit: "minutes" },
  };
  const { label, unit } = dic[segmentType];

  const rawSavings = tankStats.totalSavings[segmentType];
  const savingStat = segmentType === "time" ? formatSeconds(rawSavings) : rawSavings.toLocaleString() + " " + unit;

  const rawTotals = tankStats.totalUsage[segmentType];
  const totalStat = segmentType === "time" ? formatSeconds(rawTotals) : rawTotals.toLocaleString() + " " + unit;

  const proportion = (100 * rawSavings / (rawSavings + rawTotals)).toFixed(2);

  const statText = {
    water: "used in total",
    energy: "used in total",
    time: "elapsed in total"
  }

  const reductionText = {
    water: "reduction in water usage",
    energy: "reduction in energy usage",
    time: "reduction in total cycle time"
  }

  return (
    <div>
      <i>{label} metrics</i>
      <h1>{savingStat} saved</h1>
      <p>{totalStat} {statText[segmentType]}</p>
      <p><span className="text-green-700">{proportion}%</span> {reductionText[segmentType]}</p>
    </div>
  );
}

function Chart({ segmentType, tankProps }: ChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredSegment, setHoveredSegment] = useState<{ tank: number; x: number; y: number } | null>(null);

  const data = tankProps.tanks.map((tank) => ({
    tank,
    value: getTankStats({ ...tankProps, tanks: [tank] }).totalSavings[segmentType],
  }));

  function avgSessions(segmentType: "water" | "energy" | "time", tank: number, metricType: "savings" | "total") {
    const s = getSessions({ ...tankProps, tanks: [tank] });
    if (s.length === 0) return 0;

    const key = (metricType === "savings") ? 
                { water: "savingsWater", energy: "savingsEnergy", time: "savingsTime" } as const :
                { water: "metricsWater", energy: "metricsEnergy", time: "metricsTime" } as const;

    const rawAvg = s.reduce((sum, session) => sum + session[key[segmentType]], 0) / s.length;
    switch (segmentType) {
      case "time":   return formatSeconds(rawAvg);
      case "water":  return Number(rawAvg.toFixed(2)).toLocaleString() + " gal";
      case "energy": return Number(rawAvg.toFixed(2)).toLocaleString() + " kWh";
    }
  }

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 300;
    const height = 300;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", width).attr("height", height);

    const g = svg.append("g").attr("transform", `translate(${width / 2}, ${height / 2})`);

    const pie = d3.pie<{ tank: number; value: number }>().value((d) => d.value).sort(null);
    const arc = d3.arc<d3.PieArcDatum<{ tank: number; value: number }>>()
      .innerRadius(radius * 0.5)
      .outerRadius(radius);

    g.selectAll("path")
      .data(pie(data))
      .enter()
      .append("path")
      .attr("d", arc)
      .attr("fill", (d) => d3.schemeTableau10[d.data.tank - 1])
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .on("mousemove", (event: MouseEvent, d) => {
        const rect = svgRef.current!.getBoundingClientRect();
        setHoveredSegment({ tank: d.data.tank, x: event.clientX - rect.left, y: event.clientY - rect.top });
      })
      .on("mouseleave", () => setHoveredSegment(null));

    g.selectAll("text")
      .data(pie(data))
      .enter()
      .append("text")
      .attr("transform", (d) => `translate(${arc.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", "12px")
      .attr("fill", "white")
      .text((d) => `Tank ${d.data.tank}`)
      .on("mousemove", (event: MouseEvent, d) => {
        const rect = svgRef.current!.getBoundingClientRect();
        setHoveredSegment({ tank: d.data.tank, x: event.clientX - rect.left, y: event.clientY - rect.top });
      })
      .on("mouseleave", () => setHoveredSegment(null));
  }, [data, segmentType]);

  return (
    <div className="relative w-full h-full overflow-visible flex items-center justify-center">
      <svg ref={svgRef} />
      {hoveredSegment && (
        <div
          className="absolute pointer-events-none bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm"
          style={{ left: hoveredSegment.x + 200, top: hoveredSegment.y + 170 }}
        >
          <p className="font-semibold">Tank {hoveredSegment.tank}: {getSessions({ ...tankProps, tanks: [hoveredSegment.tank]}).length} cycles</p>
          <p className="text-gray-500">Average {segmentType} saved per cycle: {avgSessions(segmentType, hoveredSegment.tank, "savings")}</p>
          <p className="text-gray-500">Average {segmentType} usage per cycle: {avgSessions(segmentType, hoveredSegment.tank, "total")}</p>
        </div>
      )}
    </div>
  );
}

export function Dashboard(props: TankProps) {
  const tankStats = getTankStats(props);
  const [segmentType, setSegmentType] = useState<"water" | "energy" | "time">("water");

  if (getSessions(props).length == 0) {
    return (
      <div className="w-full min-h-full flex flex-1 flex-row items-center justify-center">
        No data - please adjust filters.
      </div>
    )
  }

  return (
    <div id="segment-container" className="w-full min-h-full flex flex-1 flex-row gap-4">

        <div id="metrics-display" className="w-[30dvw] min-h-full flex flex-col gap-4 justify-between
                                            *:w-full *:flex *:flex-col *:flex-1 *:p-6 *:gap-2 *:shadow-default *:rounded-lg">
          <Segment segmentType="water" tankStats={tankStats} />
          <Segment segmentType="energy" tankStats={tankStats} />
          <Segment segmentType="time" tankStats={tankStats} />
        </div>
        <div id="chart-display" className="min-h-full flex flex-1 p-4 flex-col justify-center shadow-default rounded-lg">
          <div className="flex flex-row gap-4 items-center">
            <span>Displaying</span>
            <Select value={segmentType} onValueChange={(v) => setSegmentType(v as "water" | "energy" | "time")}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select metric..." />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="water">water</SelectItem>
                  <SelectItem value="energy">energy</SelectItem>
                  <SelectItem value="time">time</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <span>savings</span>
          </div>
          <div className="min-w-full flex flex-1 flex-col items-center justify-center">
            <Chart segmentType={segmentType} tankProps={props}/>
          </div>
        </div>
      </div>
  );
}
