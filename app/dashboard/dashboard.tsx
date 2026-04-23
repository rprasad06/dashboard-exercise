"use client";

import { useRef, useEffect, useState } from "react";
import * as d3 from "d3";
import { getTankStats } from "./useTankData";
import type { TankProps, TankStats } from "./useTankData";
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

  const data = tankProps.tanks.map((tank) => ({
    tank,
    value: getTankStats({ ...tankProps, tanks: [tank] }).totalSavings[segmentType],
  }));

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
      .attr("stroke-width", 2);

    g.selectAll("text")
      .data(pie(data))
      .enter()
      .append("text")
      .attr("transform", (d) => `translate(${arc.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", "12px")
      .attr("fill", "white")
      .text((d) => `Tank ${d.data.tank}`);
  }, [data, segmentType]);

  return <svg ref={svgRef} />;
}

export function Dashboard(props: TankProps) {
  const tankStats = getTankStats(props);
  const [segmentType, setSegmentType] = useState<"water" | "energy" | "time">("water");

  return (
    <div id="segment-container" className="w-full min-h-full flex flex-1 flex-row gap-4 p-4">

        <div id="metrics-display" className="w-[30dvw] min-h-full flex flex-col gap-4 justify-between
                                            *:w-full *:flex *:flex-col *:flex-1 *:p-6 *:gap-2 *:shadow-default *:rounded-lg">
          <Segment segmentType="water" tankStats={tankStats} />
          <Segment segmentType="energy" tankStats={tankStats} />
          <Segment segmentType="time" tankStats={tankStats} />
        </div>
        <div id="chart-display" className="min-h-full flex flex-1 p-4 flex-col justify-center shadow-default rounded-lg">
          <Select value={segmentType} onValueChange={(v) => setSegmentType(v as "water" | "energy" | "time")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select metric..." />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="water">Water</SelectItem>
                <SelectItem value="energy">Energy</SelectItem>
                <SelectItem value="time">Time</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <div className="flex flex-1 flex-col items-center justify-center">
            <Chart segmentType={segmentType} tankProps={props} />
          </div>
        </div>
      </div>
  );
}
