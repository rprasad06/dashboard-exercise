import { csvParse } from "d3-dsv";
import tankData from "./data.csv?raw";

export interface Session {
  id: number;
  tankName: string;
  startTime: Date;
  endTime: Date;
  savingsTime: number;
  savingsEnergy: number;
  savingsWater: number;
  metricsTime: number;
  metricsEnergy: number;
  metricsWater: number;
}

export interface TankProps { 
  tanks: number[]
  startDate?: Date;
  endDate?: Date;
}


export interface TankStats {
  totalUsage: {
    water: number;
    energy: number;
    time: number;
  };
  totalSavings: {
    water: number;
    energy: number;
    time: number;
  };
  sessionCount: number;
}

function parseNum(val: string | undefined): number {
  const n = parseFloat(val ?? "");
  return isNaN(n) ? 0 : n;
}

const sessions: Session[] = csvParse(tankData, (d) => ({
  id: parseNum(d.id),
  tankName: d.tank_name ?? "",
  startTime: new Date(d.start_time ?? ""),
  endTime: new Date(d.end_time ?? ""),
  savingsTime: parseNum(d.savings_time),
  savingsEnergy: parseNum(d.savings_energy),
  savingsWater: parseNum(d.savings_water),
  metricsTime: parseNum(d.metrics_time),
  metricsEnergy: parseNum(d.metrics_energy),
  metricsWater: parseNum(d.metrics_water),
}));

export const allTanks: number[] = [...new Set(sessions.map((s) => parseInt(s.tankName.replace("Tank ", ""))))]
  .filter((n) => !isNaN(n))
  .sort((a, b) => a - b);

  export const earliestDate: Date = sessions.reduce(
    (min, s) => (s.startTime < min ? s.startTime : min),
    sessions[0].startTime
  );

export const latestDate: Date = sessions.reduce(
  (max, s) => (s.startTime > max ? s.startTime : max),
  sessions[0].startTime
);

export function getSessions(
  {tanks, startDate, endDate}: TankProps
): Session[] {
  const tankNames = tanks.map((n) => `Tank ${n}`);
  return sessions.filter(
    (s) =>
      tankNames.includes(s.tankName) &&
      (startDate == null || s.startTime >= startDate) &&
      (endDate == null || s.startTime <= endDate)
  );
}

export function getTankStats(props: TankProps): TankStats {
  const filtered = getSessions(props);

  return {
    totalUsage: {
      water: filtered.reduce((sum, s) => sum + s.metricsWater, 0),
      energy: filtered.reduce((sum, s) => sum + s.metricsEnergy, 0),
      time: filtered.reduce((sum, s) => sum + s.metricsTime, 0),
    },
    totalSavings: {
      water: filtered.reduce((sum, s) => sum + s.savingsWater, 0),
      energy: filtered.reduce((sum, s) => sum + s.savingsEnergy, 0),
      time: filtered.reduce((sum, s) => sum + s.savingsTime, 0),
    },
    sessionCount: filtered.length,
  };
}
